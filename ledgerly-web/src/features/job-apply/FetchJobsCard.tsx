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

type Source = 'lever' | 'greenhouse' | 'adzuna';

export default function FetchJobsCard() {
  const queryClient = useQueryClient();
  const [source, setSource] = useState<Source>('adzuna');
  const [board, setBoard] = useState('turvo');
  const [query, setQuery] = useState('software engineer');
  const [location, setLocation] = useState('Texas');
  const [result, setResult] = useState<FetchResult | null>(null);
  const isDark = useThemeStore((s) => s.theme === 'dark');

  const fetchJobs = useMutation({
    mutationFn: async (): Promise<FetchResult> => {
      if (source === 'adzuna') {
        const { data } = await api.get('/api/jobs/search', {
          params: { query: query.trim(), location: location.trim(), country: 'us', page: 1 },
        });
        const results = data?.results ?? data?.jobs ?? [];
        return {
          fetched: data?.fetched ?? data?.count ?? results.length,
          saved: data?.saved ?? 0,
          skippedDuplicate: data?.skippedDuplicate ?? 0,
          gateFailed: data?.gateFailed ?? 0,
        };
      }
      return (await api.post<FetchResult>(`/api/jobs/fetch/${source}`, [board.trim()])).data;
    },
    onSuccess: (data) => {
      setResult(data);
      queryClient.invalidateQueries({ queryKey: ['job-applications'] });
    },
  });

  const disabled =
    fetchJobs.isPending || (source === 'adzuna' ? !query.trim() : !board.trim());

  return (
    <div className={isDark ? 'dark' : ''}>
      <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Fetch jobs</h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Search Adzuna or pull a public company board, score match, run your gates.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <select
            aria-label="Job source"
            value={source}
            onChange={(e) => setSource(e.target.value as Source)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="adzuna">Adzuna search</option>
            <option value="lever">Lever</option>
            <option value="greenhouse">Greenhouse</option>
          </select>

          {source === 'adzuna' ? (
            <>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Job title, e.g. software engineer"
                className="min-w-52 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              />
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location, e.g. Texas"
                className="min-w-36 rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              />
            </>
          ) : (
            <input
              value={board}
              onChange={(e) => setBoard(e.target.value)}
              placeholder="Company board token, e.g. turvo"
              className="min-w-52 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
            />
          )}

          <button
            onClick={() => fetchJobs.mutate()}
            disabled={disabled}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {fetchJobs.isPending ? 'Searching…' : source === 'adzuna' ? 'Search' : 'Fetch'}
          </button>
        </div>

        {result && (
          <p className="mt-3 text-sm text-slate-700 dark:text-slate-200">
            Fetched {result.fetched} · Saved {result.saved} · Duplicates{' '}
            {result.skippedDuplicate} · Gate failed {result.gateFailed}
          </p>
        )}
        {fetchJobs.isError && (
          <p className="mt-3 text-sm text-red-600">
            Search failed. Check backend logs and Adzuna keys in .env.
          </p>
        )}
      </div>
    </div>
  );
}