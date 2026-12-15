import { useEffect, useState } from 'react';
import client from '../../api/client'; // adjust ../ count to your folder
import { useThemeStore } from '../../store/themeStore'; // same store as ProfilePage

const US_STATUSES = [
  { value: 'CITIZEN', label: 'US Citizen' },
  { value: 'GREEN_CARD', label: 'Green Card' },
  { value: 'H1B', label: 'H-1B' },
  { value: 'H4_EAD', label: 'H-4 EAD' },
  { value: 'F1_OPT', label: 'F-1 OPT' },
  { value: 'STEM_OPT', label: 'STEM OPT' },
  { value: 'DAY1_CPT', label: 'Day 1 CPT' },
  { value: 'TN', label: 'TN' },
  { value: 'OTHER', label: 'Other' },
];

type Profile = {
  usStatus?: string;
  resumeVersion?: number;
  resumeName?: string;
};

export default function ResumeUploadCard() {
  const isDark = useThemeStore((s) => s.theme === 'dark');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileKey, setFileKey] = useState(0);
  const [usStatus, setUsStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  // Existing resume? 404 = none yet, label stays "Upload Resume".
  useEffect(() => {
    client
      .get('/api/jobs/profile')
      .then(({ data }) => {
        setProfile(data);
        if (data.usStatus) setUsStatus(data.usStatus);
      })
      .catch(() => setProfile(null));
  }, []);

  async function upload() {
    setErr('');
    setMsg('');
    if (!file) {
      setErr('Choose your resume first (PDF or DOCX).');
      return;
    }
    if (!usStatus) {
      setErr('Select your current status in the US.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErr('Resume must be under 5 MB.');
      return;
    }

    const fd = new FormData();
    fd.append('file', file);
    fd.append('usStatus', usStatus);
    setBusy(true);
    try {
      const { data } = await client.post('/api/jobs/profile/resume', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProfile(data);
      setFile(null);
      setFileKey((k) => k + 1); // clears the file input
      setMsg(`Uploaded. Current resume: v${data.resumeVersion ?? ''}`.trim());
    } catch (e: any) {
      setErr(e?.response?.data?.message ?? 'Upload failed. Check job-apply-service is running.');
    } finally {
      setBusy(false);
    }
  }

  const hasResume = !!profile?.resumeVersion;

  return (
    <div className={isDark ? 'dark' : ''}>
      <section className="mb-4 rounded-xl border border-slate-200 bg-white p-4 text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Your resume</h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {hasResume
            ? `Current: ${profile?.resumeName ?? 'resume'} (v${profile?.resumeVersion})`
            : 'Resume (PDF or DOCX, max 5 MB)'}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <input
            key={fileKey}
            type="file"
            accept=".pdf,.docx"
            className="text-sm text-slate-700 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-slate-700 dark:text-slate-300 dark:file:bg-slate-800 dark:file:text-slate-100"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />

          <label className="text-sm text-slate-700 dark:text-slate-300">
            What is your current status in the US?
            <select
              value={usStatus}
              onChange={(e) => setUsStatus(e.target.value)}
              className="ml-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 [color-scheme:light] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:[color-scheme:dark]"
            >
              <option value="">Select…</option>
              {US_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={upload}
            disabled={busy}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {busy ? 'Uploading…' : hasResume ? 'Update Resume' : 'Upload Resume'}
          </button>
        </div>

        {msg && <p className="mt-2 text-sm text-green-600 dark:text-green-400">{msg}</p>}
        {err && (
          <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">
            {err}
          </p>
        )}
      </section>
    </div>
  );
}
