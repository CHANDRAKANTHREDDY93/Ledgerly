import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/client';
import { useThemeStore } from '../../store/themeStore';

interface FetchResult {
  fetched: number;
  saved: number;
  skippedDuplicate: number;
  gateFailed: number;
}

export default function FetchJobsCard() {
  const queryClient = useQueryClient();
  const [source, setSource] = useState<'lever' | 'greenhouse'>('lever');
  const [board, setBoard] = useState('netflix');
  const [result, setResult] = useState<FetchResult | null>(null);
  const isDark = useThemeStore((s) => s.theme === 'dark');

  const fetchJobs = useMutation({
    mutationFn: async () =>
      (await api.post<FetchResult>(`/api/jobs/fetch/${source}`, [board.trim()])).data,
    onSuccess: (data) => {
      setResult(data);
      queryClient.invalidateQueries({ queryKey: ['job-applications'] });
    },
  });

  return (
    <div className={isDark ? 'dark' : ''}>
      <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Fetch jobs</h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Pulls a public company board, scores match, runs your gates.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <select
            aria-label="Job board source"
            value={source}
            onChange={(e) => setSource(e.target.value as 'lever' | 'greenhouse')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:[color-scheme:dark]"
          >
            <option value="lever">Lever</option>
            <option value="greenhouse">Greenhouse</option>
          </select>
          <input
            aria-label="Company board token"
            value={board}
            onChange={(e) => setBoard(e.target.value)}
            placeholder="Company board token, e.g. netflix"
            className="min-w-52 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          <button
            type="button"
            onClick={() => fetchJobs.mutate()}
            disabled={!board.trim() || fetchJobs.isPending}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {fetchJobs.isPending ? 'Fetching…' : 'Fetch'}
          </button>
        </div>
        {result && (
          <p className="mt-3 text-sm text-slate-700 dark:text-slate-300">
            Fetched {result.fetched} · Saved {result.saved} · Duplicates{' '}
            {result.skippedDuplicate} · Gate failed {result.gateFailed}
          </p>
        )}
        {fetchJobs.isError && (
          <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">
            Fetch failed. Check board token and try again.
          </p>
        )}
      </div>
    </div>
  );
}