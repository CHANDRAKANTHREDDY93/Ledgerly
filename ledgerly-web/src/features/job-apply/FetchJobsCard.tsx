import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/client';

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

  const fetchJobs = useMutation({
    mutationFn: async () =>
      (await api.post<FetchResult>(`/api/jobs/fetch/${source}`, [board.trim()])).data,
    onSuccess: (data) => {
      setResult(data);
      queryClient.invalidateQueries({ queryKey: ['job-applications'] });
    },
  });

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm mb-4">
      <h3 className="text-sm font-semibold text-slate-800">Fetch jobs</h3>
      <p className="mt-1 text-xs text-slate-500">
        Pulls a public company board, scores match, runs your gates.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <select
          value={source}
          onChange={(e) => setSource(e.target.value as 'lever' | 'greenhouse')}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="lever">Lever</option>
          <option value="greenhouse">Greenhouse</option>
        </select>
        <input
          value={board}
          onChange={(e) => setBoard(e.target.value)}
          placeholder="Company board token, e.g. netflix"
          className="min-w-52 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <button
          onClick={() => fetchJobs.mutate()}
          disabled={!board.trim() || fetchJobs.isPending}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {fetchJobs.isPending ? 'Fetching…' : 'Fetch'}
        </button>
      </div>
      {result && (
        <p className="mt-3 text-sm text-slate-700">
          Fetched {result.fetched} · Saved {result.saved} · Duplicates{' '}
          {result.skippedDuplicate} · Gate failed {result.gateFailed}
        </p>
      )}
      {fetchJobs.isError && (
        <p className="mt-3 text-sm text-red-600">Fetch failed. Check board token and try again.</p>
      )}
    </div>
  );
}