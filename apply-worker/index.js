import pg from 'pg';
import {chromium} from 'playwright';
import fs from 'node:fs/promises';

const pool = new pg.Pool({connectionString:process.env.DATABASE_URL});

async function claim() {
    const c=await pool.connect();
    try { 
        await c.query('begin');
        const r = await c.query("select aj.*,ja.url,ja.answer_packet,ja.resume_document_id from apply_jobs aj join job_applications ja on ja.id=aj.application_id where aj.status='QUEUED' order by aj.created_at for update skip locked limit 1");
        
        if (!r.rows[0]) {
            await c.query('commit');
            return null;
        }
        await c.query("update apply_jobs set status='RUNNING',attempts=attempts+1,updated_at=now() where id=$1",[r.rows[0].id]);await c.query('commit');

        return r.rows[0]
        }

        catch(e) {
            await c.query('rollback');
            throw e;
        } finally {
            c.release()
        }
    }
async function run(job){
    const browser = await chromium.launch({
                                headless:true,
                                ...( process.env.PLAYWRIGHT_CHANNEL ? 
                                    { channel: process.env.PLAYWRIGHT_CHANNEL } : {})
                            });
    try { 
        const page = await browser.newPage();
        await page.goto(job.url,{waitUntil:'domcontentloaded',timeout:60000});

        if (job.url.includes('lever.co') && !job.url.endsWith('/apply')) {
            await page.goto(`${job.url.replace(/\/$/, '')}/apply`, {
                waitUntil: 'domcontentloaded',
                timeout: 60000
            });
        }

        const a = typeof job.answer_packet==='string' ? 
                    JSON.parse(job.answer_packet||'{}') : job.answer_packet||{};

        const fill=async(sel,val) => {
            if (val&&await page.locator(sel).count()) {
                await page.locator(sel).first().fill(String(val))
            }       
        };
        await fill('input[name="name"]',a.fullName);
        await fill('input[name="email"]',a.email);
        await fill('input[name="phone"]',a.phone);

        const resume = await pool.query(
            'select original_name, content_type, file_bytes from resume_document where id=$1',
            [job.resume_document_id]
            );
            if (resume.rows[0] && await page.locator('input[type="file"]').count()) {
            const r = resume.rows[0];
            await page.locator('input[type="file"]').first().setInputFiles({
                name: r.original_name || 'resume.docx',
                mimeType: r.content_type || 'application/octet-stream',
                buffer: r.file_bytes
            });
        }

        await fs.mkdir('screenshots',{recursive:true});

        const path=`screenshots/${job.id}.png`;
        await page.screenshot({path,fullPage:true});
        await pool.query("update apply_jobs set status='NEEDS_USER',screenshot_path=$2,updated_at=now() where id=$1",[job.id,path]);
        await pool.query("update job_applications set status='NEEDS_USER' where id=$1",[job.application_id]);
        }
        catch(e) {
            await pool.query("update apply_jobs set status='FAILED',error=$2,updated_at=now() where id=$1",[job.id,String(e.message||e).slice(0,500)])
        } finally {
            await browser.close();
        }
        }

        while(true) { 
            const job = await claim();
            if(job)
                await run(job);
            else 
                await new Promise(r=>setTimeout(r,5000));
        }
