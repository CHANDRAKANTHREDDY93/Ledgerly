import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../../api/client';
import WorkAuthorizationSelect from './WorkAuthorizationSelect';
import { useThemeStore } from '../../store/themeStore';

interface CandidateProfile {
  minSalary?: number | null;
  blockedCompanies?: string | null;
  matchThreshold?: number | null;
  autoApply?: boolean;
  usStatus?: string | null;
  [key: string]: unknown;
}

export default function ProfileSettingsCard() {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['candidate-profile'],
    queryFn: async () => (await api.get<CandidateProfile>('/api/jobs/profile')).data,
    staleTime: 5 * 60 * 1000,
  });
  const [minSalary, setMinSalary] = useState('');
  const [blocked, setBlocked] = useState('');
  const [threshold, setThreshold] = useState('60');
  const [autoApply, setAutoApply] = useState(false);
  const [usStatus, setUsStatus] = useState('');
  const isDark = useThemeStore((s) => s.theme === 'dark');

  const INPUT =
  'mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-[3px] focus:ring-blue-500/30 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:[color-scheme:dark]';

  const LABEL = 'block text-xs font-medium text-slate-600 dark:text-slate-400';
  

  useEffect(() => {
    if (!data) return;
    setMinSalary(data.minSalary != null ? String(data.minSalary) : '');
    setBlocked(data.blockedCompanies ?? '');
    setThreshold(data.matchThreshold != null ? String(data.matchThreshold) : '60');
    setAutoApply(!!data.autoApply);
    setUsStatus(data.usStatus ?? '');
  }, [data]);

  const save = useMutation({
    mutationFn: async () =>
      (await api.put('/api/jobs/profile', {
        ...data,
        minSalary: minSalary ? Number(minSalary) : null,
        blockedCompanies: blocked,
        matchThreshold: Number(threshold),
        autoApply,
        usStatus: usStatus || null,
      })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['candidate-profile'] }),
  });
  return (
    <div className={isDark ? 'dark' : ''}>
      <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Job preferences</h3>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className={LABEL}>
            Minimum salary
            <input type="number" inputMode="numeric" value={minSalary}
              onChange={(e) => setMinSalary(e.target.value)} className={INPUT} placeholder="150000" />
          </label>
          <label className={LABEL}>
            Match threshold %
            <input type="number" inputMode="numeric" min={0} max={100} value={threshold}
              onChange={(e) => setThreshold(e.target.value)} className={INPUT} />
          </label>
          <label className={`${LABEL} sm:col-span-2`}>
            Blocked companies (comma separated)
            <input value={blocked} onChange={(e) => setBlocked(e.target.value)}
              className={INPUT} placeholder="Company A, Company B" />
          </label>

          <WorkAuthorizationSelect value={usStatus} onChange={setUsStatus} />

          <label className="flex min-h-11 items-center gap-2 text-sm text-slate-700 sm:self-end dark:text-slate-200">
            <input type="checkbox" checked={autoApply}
              onChange={(e) => setAutoApply(e.target.checked)}
              className="h-4 w-4 accent-emerald-600" />
            Auto-approve passing jobs
          </label>
        </div>

        <button
          type="button"
          onClick={() => save.mutate()}
          disabled={save.isPending}
          className="mt-4 h-11 w-full rounded-lg bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50 sm:w-auto"
        >
          {save.isPending ? 'Saving…' : 'Save preferences'}
        </button>

        {save.isSuccess && <p role="status" className="mt-2 text-sm text-emerald-600 dark:text-emerald-400">Saved.</p>}
        {save.isError && (
          <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">
            Save failed. Check profile endpoint/DTO fields.
          </p>
        )}
      </div>
    </div>
  );
}
