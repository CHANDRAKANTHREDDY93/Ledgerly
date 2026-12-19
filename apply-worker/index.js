// Ledgerly apply-worker index.js (Dec 18, 2026)
// Complete corrected file based on user-pasted code Dec 18 8:25 PM.
// Env: DATABASE_URL (required), PLAYWRIGHT_CHANNEL=chrome (local macOS),
// JOB_APPLY_URL (default http://localhost:8087/api/jobs local;
// prod compose e.g. http://job-apply-service:8087/api/jobs).
// Safety: submit only when required-empty=0 AND gate PASS AND
// job_country = profile country. APPLIED only with confirmation evidence.
// Submitted-but-unconfirmed -> NEEDS_USER, never blind retry.
import pg from 'pg';
import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const JOB_APPLY_URL = process.env.JOB_APPLY_URL || 'http://localhost:8087/api/jobs';

async function claim() {
  const c = await pool.connect();
  try {
    await c.query('begin');
    const r = await c.query(
      "select aj.*, ja.url, ja.answer_packet, ja.resume_document_id " +
      "from apply_jobs aj join job_applications ja on ja.id = aj.application_id " +
      "where aj.status = 'QUEUED' order by aj.created_at " +
      "for update skip locked limit 1"
    );
    if (!r.rows[0]) {
      await c.query('commit');
      return null;
    }
    await c.query(
      "update apply_jobs set status='RUNNING', attempts=attempts+1, updated_at=now() where id=$1",
      [r.rows[0].id]
    );
    await c.query('commit');
    return r.rows[0];
  } catch (e) {
    await c.query('rollback');
    throw e;
  } finally {
    c.release();
  }
}

async function run(job) {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.PLAYWRIGHT_CHANNEL
      ? { channel: process.env.PLAYWRIGHT_CHANNEL }
      : {}),
  });
  try {
    const page = await browser.newPage();
    await page.goto(job.url, { waitUntil: 'domcontentloaded', timeout: 60000 });

    if (job.url.includes('lever.co') && !job.url.endsWith('/apply')) {
      await page.goto(`${job.url.replace(/\/$/, '')}/apply`, {
        waitUntil: 'domcontentloaded',
        timeout: 60000,
      });
    }

    const a = typeof job.answer_packet === 'string'
      ? JSON.parse(job.answer_packet || '{}')
      : job.answer_packet || {};

    const fill = async (sel, val) => {
      if (val && await page.locator(sel).count()) {
        await page.locator(sel).first().fill(String(val));
      }
    };
    await fill('input[name="name"]', a.fullName);
    await fill('input[name="email"]', a.email);
    await fill('input[name="phone"]', a.phone);
    await fill('input[name="location"]',
      [a.city, a.state].filter(Boolean).join(', '));
    await fill('input[name="urls[LinkedIn]"]', a.linkedinUrl);

    // Resume upload from resume_document (verified Dec 18 local).
    // Before extraction; file input is excluded from required-empty count.
    if (job.resume_document_id) {
      const resume = await pool.query(
        'select original_name, content_type, file_bytes from resume_document where id=$1',
        [job.resume_document_id]
      );
      if (resume.rows[0] && await page.locator('input[type="file"]').count()) {
        const r = resume.rows[0];
        await page.locator('input[type="file"]').first().setInputFiles({
          name: r.original_name || 'resume.docx',
          mimeType: r.content_type || 'application/octet-stream',
          buffer: r.file_bytes,
        });
      }
    }

    // ---- 1. Extract ALL required fields (textarea/select/input/checkbox/radio)
    // File inputs excluded: resume handled above, value is not readable.
    const questions = await page.evaluate(() => {
      const els = [...document.querySelectorAll(
        'textarea[required], select[required], input[required]:not([type="file"])')];
      const labelOf = e => (
        e.labels?.[0]?.innerText ||
        e.getAttribute('aria-label') ||
        document.getElementById(e.getAttribute('aria-labelledby'))?.innerText ||
        e.parentElement?.previousElementSibling?.innerText ||
        e.parentElement?.parentElement?.previousElementSibling?.innerText ||
        e.closest('li')?.innerText || ''
      ).trim().replace(/\s+/g, ' ');
      return els.map((e, i) => ({
        index: i,
        name: e.name || null,
        type: e.tagName.toLowerCase() === 'input'
          ? (e.type || 'text') : e.tagName.toLowerCase(),
        label: labelOf(e),
        options: e.tagName.toLowerCase() === 'select'
          ? [...e.options].map(o => o.text.trim()).filter(Boolean)
          : (e.type === 'checkbox' || e.type === 'radio')
            ? [labelOf(e)] : [],
        empty: e.type === 'checkbox' || e.type === 'radio'
          ? !e.checked : !String(e.value || '').trim(),
      }));
    });
    console.log('custom questions', JSON.stringify(questions, null, 2));

    // ---- 2. Ask backend LLM form agent (only for empty required fields)
    // Backend expects a JSON array body: [{index,type,label,options}, ...]
    const unanswered = questions.filter(q => q.empty);
    let answers = [];
    if (unanswered.length) {
      const res = await fetch(
        `${JOB_APPLY_URL}/applications/${job.application_id}/form-answers`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-User-Id': String(job.user_id),
          },
          body: JSON.stringify(unanswered),
        }
      );
      if (!res.ok) throw new Error(`form-answers ${res.status}`);
      answers = await res.json(); // [{index, answer, source, confidence}]
      if (!Array.isArray(answers)) answers = [];
    }

    // ---- 3. Fill only supported, confident answers. Never guess.
    const fields = page.locator(
      'textarea[required], select[required], input[required]:not([type="file"])');
    for (const ans of answers) {
      if (!ans.answer || ans.confidence < 0.8 || ans.source === 'NONE') continue;
      const q = questions.find(x => x.index === ans.index);
      if (!q) continue;
      const el = fields.nth(ans.index);
      try {
        if (q.type === 'select') await el.selectOption({ label: ans.answer });
        else if (q.type === 'checkbox' || q.type === 'radio') {
          if (/^(yes|true)$/i.test(ans.answer)) await el.check();
        } else await el.fill(String(ans.answer));
      } catch (e) { console.log('fill failed', ans.index, e.message); }
    }

    // ---- 4. Re-count. Submit ONLY when nothing required is empty.
    const missing = await page.evaluate(() =>
      [...document.querySelectorAll(
        'textarea[required], select[required], input[required]:not([type="file"])')]
        .filter(e => (e.type === 'checkbox' || e.type === 'radio')
          ? !e.checked : !String(e.value || '').trim()).length);
    console.log('required empty fields', missing);

    // Screenshot BEFORE any submit.
    await fs.mkdir('screenshots', { recursive: true });
    await page.screenshot({ path: `screenshots/${job.id}.png` });

    if (missing > 0) {
      await pool.query(
        `update apply_jobs set status='NEEDS_USER', error=$2, updated_at=now()
         where id=$1`,
        [job.id, JSON.stringify({ questions, answers }).slice(0, 4000)]
      );
      await pool.query(
        `update job_applications set status='NEEDS_USER' where id=$1`,
        [job.application_id]
      );
      return;
    }

    // ---- 5. Guard: gate PASS + job_country = profile country, before submit.
    const guard = await pool.query(
      `select ja.gate_status, ja.job_country, cp.country
       from job_applications ja
       join candidate_profile cp on cp.user_id = ja.user_id
       where ja.id = $1`, [job.application_id]);
    const g = guard.rows[0];
    if (!g || g.gate_status !== 'PASS' || !g.job_country
        || g.job_country !== g.country) {
      await pool.query(
        `update apply_jobs set status='NEEDS_USER',
         error='guard: gate/country', updated_at=now() where id=$1`, [job.id]);
      await pool.query(
        `update job_applications set status='NEEDS_USER' where id=$1`,
        [job.application_id]);
      return;
    }

    // ---- 6. Submit + confirmation. APPLIED only with confirmation evidence.
    const submitBtn = page.locator(
      'button[type="submit"], input[type="submit"], ' +
      'button:has-text("Submit application"), button:has-text("Submit")'
    ).first();
    await submitBtn.click();
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 })
      .catch(() => {});
    await page.waitForTimeout(2000);

    const bodyText = (await page.locator('body').innerText()).slice(0, 4000);
    const confirmed = /thank you|application (received|submitted)|successfully/i
      .test(bodyText);
    await page.screenshot({ path: `screenshots/${job.id}-confirmation.png` });

    if (confirmed) {
      await pool.query(
        `update apply_jobs set status='APPLIED', confirmation_text=$2,
         updated_at=now() where id=$1`, [job.id, bodyText.slice(0, 1000)]);
      await pool.query(
        `update job_applications set status='APPLIED', applied_at=now()
         where id=$1`, [job.application_id]);
    } else {
      // Clicked submit, no confirmation seen: NEVER mark APPLIED, NEVER retry
      // blindly (duplicate application risk). Human checks screenshot/email.
      await pool.query(
        `update apply_jobs set status='NEEDS_USER',
         error='submitted-no-confirmation', confirmation_text=$2,
         updated_at=now() where id=$1`, [job.id, bodyText.slice(0, 1000)]);
      await pool.query(
        `update job_applications set status='NEEDS_USER' where id=$1`,
        [job.application_id]);
    }
  } catch (e) {
    await pool.query(
      "update apply_jobs set status='FAILED', error=$2, updated_at=now() where id=$1",
      [job.id, String(e.message || e).slice(0, 500)]
    );
  } finally {
    await browser.close();
  }
}

while (true) {
  const job = await claim();
  if (job) await run(job);
  else await new Promise(r => setTimeout(r, 5000));
}
