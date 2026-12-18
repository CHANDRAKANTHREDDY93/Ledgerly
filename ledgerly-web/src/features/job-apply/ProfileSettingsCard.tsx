import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../../api/client';
import WorkAuthorizationSelect from './WorkAuthorizationSelect';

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

  const input = 'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100';
  return (
    <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Job preferences</h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="text-xs text-slate-500">Minimum salary
          <input type="number" value={minSalary} onChange={e => setMinSalary(e.target.value)} className={input} placeholder="150000" />
        </label>
        <label className="text-xs text-slate-500">Match threshold %
          <input type="number" min={0} max={100} value={threshold} onChange={e => setThreshold(e.target.value)} className={input} />
        </label>
        <label className="text-xs text-slate-500 sm:col-span-2">Blocked companies (comma separated)
          <input value={blocked} onChange={e => setBlocked(e.target.value)} className={input} placeholder="Company A, Company B" />
        </label>
        <WorkAuthorizationSelect value={usStatus} onChange={setUsStatus} />
        <label className="flex items-center gap-2 pt-5 text-sm text-slate-700 dark:text-slate-200">
          <input type="checkbox" checked={autoApply} onChange={e => setAutoApply(e.target.checked)} />
          Auto-approve passing jobs
        </label>
      </div>
      <button onClick={() => save.mutate()} disabled={save.isPending}
        className="mt-3 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
        {save.isPending ? 'Saving…' : 'Save preferences'}
      </button>
      {save.isSuccess && <p className="mt-2 text-sm text-emerald-600">Saved.</p>}
      {save.isError && <p className="mt-2 text-sm text-red-600">Save failed. Check profile endpoint/DTO fields.</p>}
    </div>
  );
}
