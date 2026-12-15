import { useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, ReactNode } from 'react';
import { useThemeStore } from '../../store/themeStore';
import { parseLines, useProfileStore } from '../../store/profileStore';
import type { ListKey, PersonalKey, TabKey } from '../../store/profileStore';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'personal', label: 'Personal' },
  { key: 'education', label: 'Education' },
  { key: 'experience', label: 'Experience' },
  { key: 'skills', label: 'Skills' },
];

const US_STATUS = ['US Citizen', 'Green Card', 'H-1B', 'H-4 EAD', 'OPT / STEM OPT', 'TN', 'Other'];

const LIST_HELP: Record<ListKey, { title: string; example: string }> = {
  education: {
    title: 'One JSON object per line.',
    example:
      '{"school":"State University","degree":"MS Computer Science","start":"2016-01","end":"2017-12"}',
  },
  experience: {
    title: 'One JSON object per line.',
    example:
      '{"company":"Acme Corp","title":"Full Stack Developer","start":"2020-03","end":"Present","summary":"React and Java services"}',
  },
  skills: { title: 'One JSON value per line. Plain strings work too.', example: '"React"' },
};

const CARD =
  'rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900';

const INPUT =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none [color-scheme:light] focus:border-blue-500 focus:ring-[3px] focus:ring-blue-500/30 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:[color-scheme:dark]';

const PERSONAL: { key: PersonalKey; label: string }[] = [
  { key: 'fullName', label: 'Full name' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'linkedinUrl', label: 'LinkedIn URL' },
  { key: 'city', label: 'City' },
  { key: 'state', label: 'State' },
  { key: 'zip', label: 'ZIP' },
  { key: 'usStatus', label: 'US work status' },
];

const SECONDARY_BTN =
  'rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 enabled:cursor-pointer enabled:hover:bg-slate-100 disabled:opacity-60 dark:border-slate-600 dark:text-slate-200 dark:enabled:hover:bg-slate-800';

/* ---------- data helpers ---------- */
type Entry = { title: string; subtitle: string; start: string; end: string; summary: string };

const DATE = String.raw`(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+)?\d{4}`;
const RANGE = new RegExp(`(${DATE})\\s*[-–—]\\s*(${DATE}|Present)`, 'i');
const DEGREE = /^(bachelor|master|associate|doctor|ph\.?d|b\.?tech|m\.?tech|mba)/i;
const LINK = /^(linkedin|github)\s*:/i;

const text = (v: unknown) => (v == null ? '' : String(v));

const formatDate = (v: string) => {
  const m = /^(\d{4})-(\d{2})$/.exec(v);
  if (!m) return v;
  return new Date(Number(m[1]), Number(m[2]) - 1).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
};

const fromObject = (o: Record<string, unknown>): Entry => ({
  title: text(o.degree ?? o.title ?? o.role),
  subtitle: text(o.school ?? o.company),
  start: formatDate(text(o.start)),
  end: formatDate(text(o.end)),
  summary: text(o.summary),
});

// Handles JSON objects, and the plain-text lines the resume parser currently produces.
function toEducation(items: unknown[]): Entry[] {
  const out: Entry[] = [];
  for (const item of items) {
    if (typeof item === 'object' && item !== null) {
      out.push(fromObject(item as Record<string, unknown>));
      continue;
    }
    const line = String(item).trim();
    if (!line || LINK.test(line)) continue;
    const range = RANGE.exec(line);
    const last = out[out.length - 1];
    if (!range && DEGREE.test(line) && last && !last.title) {
      last.title = line;
      continue;
    }
    const school = range ? line.slice(0, range.index).trim() : DEGREE.test(line) ? '' : line;
    const degree = range ? line.slice(range.index + range[0].length).trim() : school ? '' : line;
    out.push({
      title: degree,
      subtitle: school,
      start: range?.[1] ?? '',
      end: range?.[2] ?? '',
      summary: '',
    });
  }
  return out;
}

const toExperience = (items: unknown[]): Entry[] =>
  items.map((item) =>
    typeof item === 'object' && item !== null
      ? fromObject(item as Record<string, unknown>)
      : { title: '', subtitle: '', start: '', end: '', summary: String(item) },
  );

// Plain strings go under "Skills"; {"name":"Java","category":"Languages"} is grouped.
function groupSkills(items: unknown[]) {
  const groups = new Map<string, string[]>();
  for (const item of items) {
    const o = typeof item === 'object' && item !== null ? (item as Record<string, unknown>) : null;
    const group = text(o?.category) || 'Skills';
    const name = o ? text(o.name) : String(item);
    if (name) groups.set(group, [...(groups.get(group) ?? []), name]);
  }
  return [...groups];
}

/* ---------- small components ---------- */
function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
      </label>
      {children}
    </div>
  );
}

const Empty = () => <p className="text-sm text-slate-600 dark:text-slate-400">Nothing here yet.</p>;

function EntryList({ entries }: { entries: Entry[] }) {
  if (entries.length === 0) return <Empty />;
  return (
    <ul className="flex flex-col gap-3">
      {entries.map((e, i) => (
        <li key={i} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
          {e.title && (
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{e.title}</h3>
          )}
          {e.subtitle && (
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{e.subtitle}</p>
          )}
          {(e.start || e.end) && (
            <span className="mt-2 inline-block rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {[e.start, e.end].filter(Boolean).join(' – ')}
            </span>
          )}
          {e.summary && (
            <p className="mt-2 break-words text-sm text-slate-600 dark:text-slate-400">
              {e.summary}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

function SkillList({ items }: { items: unknown[] }) {
  const groups = groupSkills(items);
  if (groups.length === 0) return <Empty />;
  return (
    <div className="flex flex-col gap-4">
      {groups.map(([group, names]) => (
        <div key={group}>
          <h3 className="mb-2 text-sm font-bold text-slate-900 dark:text-slate-100">{group}</h3>
          <div className="flex flex-wrap gap-2">
            {names.map((name, i) => (
              <span
                key={i}
                className="rounded-full bg-blue-50 px-3.5 py-1.5 text-sm text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ProfileCard({ name, links }: { name: string; links: { label: string; url: string }[] }) {
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState('');

  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo);
    },
    [photo],
  );

  const pickPhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setPhotoError('Choose a JPG or PNG up to 5 MB.');
      return;
    }
    setPhotoError('');
    setPhoto(URL.createObjectURL(file));
    // TODO: upload `file` to your backend. Until then this is a preview only.
  };

  return (
    <aside className={`${CARD} flex flex-col items-center gap-3 text-center`}>
      <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-4xl font-bold text-blue-800 dark:bg-blue-500/20 dark:text-blue-200">
        {photo ? (
          <img src={photo} alt="Profile" className="h-full w-full object-cover" />
        ) : (
          name.charAt(0).toUpperCase() || '?'
        )}
      </div>
      <p className="break-words text-lg font-bold text-slate-900 dark:text-slate-100">{name}</p>
      <label className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white focus-within:ring-[3px] focus-within:ring-blue-500/30 hover:bg-blue-700">
        Upload photo
        <input type="file" accept="image/jpeg,image/png" onChange={pickPhoto} className="sr-only" />
      </label>
      <p className="text-xs text-slate-600 dark:text-slate-400">JPG or PNG, up to 5 MB</p>
      {photoError && (
        <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
          {photoError}
        </p>
      )}
      {links.length > 0 && (
        <div className="flex w-full justify-center gap-6 border-t border-slate-200 pt-3 text-sm font-semibold dark:border-slate-700">
          {links.map((l) => (
            <a
              key={l.label}
              href={l.url}
              target="_blank"
              rel="noreferrer"
              className="text-blue-700 hover:underline dark:text-blue-300"
            >
              {l.label}
            </a>
          ))}
        </div>
      )}
    </aside>
  );
}

/* ---------- page ---------- */
export default function ProfilePage() {
  // Adjust this selector to match your store, e.g. (s) => s.isDark or (s) => s.mode === 'dark'.
  const isDark = useThemeStore((s) => s.theme === 'dark');

  const form = useProfileStore((s) => s.form);
  const lines = useProfileStore((s) => s.lines);
  const tab = useProfileStore((s) => s.tab);
  const loading = useProfileStore((s) => s.loading);
  const saving = useProfileStore((s) => s.saving);
  const error = useProfileStore((s) => s.error);
  const notice = useProfileStore((s) => s.notice);

  const load = useProfileStore((s) => s.load);
  const setField = useProfileStore((s) => s.setField);
  const setLines = useProfileStore((s) => s.setLines);
  const setTab = useProfileStore((s) => s.setTab);
  const save = useProfileStore((s) => s.save);

  // Holds the values from before editing, so Cancel can restore them.
  const [snapshot, setSnapshot] = useState<{ form: typeof form; lines: typeof lines } | null>(null);
  const editing = snapshot !== null;

  const startEdit = () => setSnapshot({ form: { ...form }, lines: { ...lines } });

  const cancelEdit = () => {
    if (!snapshot) return;
    PERSONAL.forEach(({ key }) => setField(key, snapshot.form[key]));
    (['education', 'experience', 'skills'] as const).forEach((k) => setLines(k, snapshot.lines[k]));
    setSnapshot(null);
  };

  const handleSave = async () => {
    await save();
    // Stay in edit mode if the save failed.
    if (!useProfileStore.getState().error) setSnapshot(null);
  };

  useEffect(() => {
    void load();
  }, [load]);

  const parsed = useMemo(
    () => ({
      education: parseLines(lines.education),
      experience: parseLines(lines.experience),
      skills: parseLines(lines.skills),
    }),
    [lines],
  );

  const bind = (key: PersonalKey) => ({
    id: key,
    value: form[key],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setField(key, e.target.value),
    className: INPUT,
  });

  // Applies the store's theme to the dark: variants below.
  const wrap = `mx-auto max-w-5xl p-6 ${isDark ? 'dark' : ''}`;

  // LinkedIn comes from its field; GitHub is read from the resume lines.
  const github = Object.values(lines)
    .join('\n')
    .match(/https:\/\/(?:www\.)?github\.com\/[^\s"',}]+/)?.[0];
  const links = [
    { label: 'LinkedIn', url: /^https?:\/\//.test(form.linkedinUrl) ? form.linkedinUrl : '' },
    { label: 'GitHub', url: github ?? '' },
  ].filter((l) => l.url);

  if (loading) {
    return (
      <div className={wrap}>
        <div className={CARD}>
          <div className="mb-4 h-5 w-32 rounded bg-slate-200 dark:bg-slate-700" />
          <div className="h-40 rounded bg-slate-100 dark:bg-slate-800" />
        </div>
      </div>
    );
  }

  return (
    <div className={wrap}>
      <h1 className="mb-4 text-2xl font-semibold text-slate-900 dark:text-slate-100">Profile</h1>

      {!form.profileConfirmed && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-500/10 dark:text-amber-200"
        >
          Fetched from resume — check, then click Edit and Save.
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-[280px_minmax(0,1fr)] md:items-start">
        <ProfileCard name={form.fullName} links={links} />

        <div className="min-w-0">
          <div
            role="tablist"
            aria-label="Profile sections"
            className="mb-4 flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800"
          >
            {TABS.map(({ key, label }) => {
              const active = tab === key;
              return (
                <button
                  key={key}
                  role="tab"
                  type="button"
                  id={`tab-${key}`}
                  aria-selected={active}
                  aria-controls={`panel-${key}`}
                  onClick={() => setTab(key)}
                  className={`flex-1 cursor-pointer whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <section
            role="tabpanel"
            id={`panel-${tab}`}
            aria-labelledby={`tab-${tab}`}
            className={CARD}
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {TABS.find((x) => x.key === tab)?.label}
              </h2>
              <div className="flex gap-2">
                {editing ? (
                  <>
                    <button
                      type="button"
                      onClick={() => void handleSave()}
                      disabled={saving}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white enabled:cursor-pointer enabled:hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {saving ? 'Saving…' : 'Save'}
                    </button>
                    <button
                      type="button"
                      onClick={cancelEdit}
                      disabled={saving}
                      className={SECONDARY_BTN}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={startEdit} className={SECONDARY_BTN}>
                    Edit
                  </button>
                )}
              </div>
            </div>

            {tab === 'personal' && !editing && (
              <dl className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
                {PERSONAL.map(({ key, label }) => (
                  <div key={key}>
                    <dt className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      {label}
                    </dt>
                    <dd className="mt-1 break-words text-sm text-slate-900 dark:text-slate-100">
                      {form[key] || '—'}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            {tab === 'personal' && editing && (
              <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
                <Field label="Full name" htmlFor="fullName">
                  <input {...bind('fullName')} autoComplete="name" />
                </Field>
                <Field label="Email" htmlFor="email">
                  <input type="email" {...bind('email')} autoComplete="email" />
                </Field>
                <Field label="Phone" htmlFor="phone">
                  <input type="tel" {...bind('phone')} autoComplete="tel" />
                </Field>
                <Field label="LinkedIn URL" htmlFor="linkedinUrl">
                  <input
                    type="url"
                    {...bind('linkedinUrl')}
                    placeholder="https://www.linkedin.com/in/..."
                  />
                </Field>
                <Field label="City" htmlFor="city">
                  <input {...bind('city')} autoComplete="address-level2" />
                </Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="State" htmlFor="state">
                    <input {...bind('state')} autoComplete="address-level1" />
                  </Field>
                  <Field label="ZIP" htmlFor="zip">
                    <input {...bind('zip')} inputMode="numeric" autoComplete="postal-code" />
                  </Field>
                </div>
                <div className="col-span-full">
                  <Field label="US work status" htmlFor="usStatus">
                    <select {...bind('usStatus')}>
                      <option value="">Select status</option>
                      {US_STATUS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
              </div>
            )}

            {tab !== 'personal' && (
              <div className="flex flex-col gap-4">
                {!editing && tab === 'education' && (
                  <EntryList entries={toEducation(parsed.education.items)} />
                )}
                {!editing && tab === 'experience' && (
                  <EntryList entries={toExperience(parsed.experience.items)} />
                )}
                {!editing && tab === 'skills' && <SkillList items={parsed.skills.items} />}
                {editing && (
                  <>
                    <Field label={`Edit ${tab} (JSON lines)`} htmlFor={`${tab}-lines`}>
                      <textarea
                        id={`${tab}-lines`}
                        rows={8}
                        spellCheck={false}
                        value={lines[tab]}
                        onChange={(e) => setLines(tab, e.target.value)}
                        placeholder={LIST_HELP[tab].example}
                        aria-describedby={`${tab}-help`}
                        className={`${INPUT} resize-y font-mono !text-xs leading-relaxed`}
                      />
                    </Field>
                    <p id={`${tab}-help`} className="text-xs text-slate-600 dark:text-slate-400">
                      {LIST_HELP[tab].title}
                    </p>
                    {parsed[tab].badLines.length > 0 && (
                      <p
                        role="alert"
                        className="text-xs font-medium text-red-600 dark:text-red-400"
                      >
                        Invalid JSON on line {parsed[tab].badLines.join(', ')}. These lines are
                        skipped in the preview and block saving.
                      </p>
                    )}
                  </>
                )}
              </div>
            )}
          </section>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        {notice && (
          <span role="status" className="text-sm text-green-700 dark:text-green-400">
            {notice}
          </span>
        )}
        {error && (
          <span role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </span>
        )}
      </div>
    </div>
  );
}
