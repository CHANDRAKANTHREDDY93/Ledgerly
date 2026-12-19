import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Briefcase, Send, CalendarCheck, XCircle, Plus, Check } from 'lucide-react'
import api from '../../api/client'
import KpiCard from '../dashboard/KpiCard';
import ResumeUploadCard from './ResumeUploadCard';
import ApplicationCalendar from './ApplicationCalendar';
import MatchCard from '../match/MatchCard';
import client from '../../api/client';
import FetchJobsCard from './FetchJobsCard';
import GateBadge from './GateBadge';
import ProfileSettingsCard from './ProfileSettingsCard';

interface JobApp {
  id: number;
  company: string;
  title: string
  resumeVersion?: string;
  resumeName?: string;
  resumeDocumentId?: number;
  url?: string;
  source?: string;
  status: string;
  appliedAt?: string
  gateStatus?: string;
  gateReason?: string;
  matchScore?: number;
}

const statusColor: Record<string, string> = {
  SAVED: 'bg-slate-100 text-slate-600',
  APPLIED: 'bg-blue-100 text-blue-700',
  INTERVIEW: 'bg-amber-100 text-amber-700',
  REJECTED: 'bg-red-100 text-red-700',
  OFFER: 'bg-green-100 text-green-700',
}

export default function JobApplyPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [company, setCompany] = useState('');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [showCalendar, setShowCalendar] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [showMatchCard, setShowMatchCard] = useState(false);

  const apps = useQuery({
    queryKey: ['job-applications'],
    queryFn: async () =>
      (await api.get<JobApp[]>('/api/jobs/applications')).data,
  });

  const create = useMutation({
    mutationFn: () => api.post('/api/jobs/applications',
      { company, title, url, source: 'manual', status: 'APPLIED' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job-applications'] })
      setShowForm(false); setCompany(''); setTitle(''); setUrl('')
    },
  });

  const setStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      api.patch(`/api/jobs/applications/${id}/status`, { status }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['job-applications'] }),
  });

  async function downloadResume(id: number, name: string) {
      const res = await client.get(`/api/jobs/profile/resume/${id}/download`, {
        responseType: 'blob',
      });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      URL.revokeObjectURL(url);
  }

    const approve = useMutation({
      mutationFn: (id: number) => client.post(`/api/jobs/applications/${id}/approve`),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['job-applications'] }),
    });

    const reject = useMutation({
      mutationFn: (id: number) => client.post(`/api/jobs/applications/${id}/reject`),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['job-applications'] }),
    });

    const applyMutaion = useMutation({
      mutationFn: (id: number) => client.post(`/api/jobs/applications/${id}/apply`),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['job-applications'] }),
    });

  const count = (s: string) => apps.data?.filter(a => a.status === s).length ?? 0;
  const input = `w-full rounded-xl border border-[var(--border)] bg-[var(--card)]
    px-4 py-3 text-[color:var(--text)] outline-none focus:border-blue-600`;
  const scoreColor = (s?: number) =>
                      s == null || s === 0 ? 'bg-slate-100 text-slate-500'
                      : s >= 80 ? 'bg-green-100 text-green-700'
                      : s >= 60 ? 'bg-amber-100 text-amber-700'
                      : 'bg-red-100 text-red-700';

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[28px] font-bold text-[color:var(--text)]">Job Auto-Apply</h1>
          <p className="mt-1 text-[color:var(--muted)]">
            Track applications. Auto-apply engine coming soon.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3
            font-semibold text-white hover:bg-blue-700">
          <Plus size={18} />Add application</button>
      </div>
      <ResumeUploadCard />
       <button onClick={() => setShowPreferences(!showPreferences)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium mb-4" >
        {showPreferences ? 'Hide Preferences' : 'Show Preferences'}
      </button>
      {showPreferences && <ProfileSettingsCard  />}
      <FetchJobsCard />
       <div className='flex justify-between'>
            <button onClick={() => setShowMatchCard(!showMatchCard)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium mb-4" >
              {showMatchCard ? 'Hide Job Desription' : 'Show Job Description'}
            </button>
            <button onClick={() => setShowCalendar(!showCalendar)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium mb-4" >
            {showCalendar ? 'Hide calendar' : 'Show calendar'}
          </button>
       </div>
      {showMatchCard && <MatchCard />}
     
      {showCalendar && <ApplicationCalendar />}

      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard icon={Briefcase} label="Saved" value={String(count('SAVED'))} />
        <KpiCard icon={Send} label="Applied" value={String(count('APPLIED'))} />
        <KpiCard icon={CalendarCheck} label="Interviews" value={String(count('INTERVIEW'))} />
        <KpiCard icon={XCircle} label="Rejected" value={String(count('REJECTED'))} />
      </div>

      {showForm && (
        <form onSubmit={e => { e.preventDefault(); create.mutate() }}
          className="mt-6 grid gap-4 rounded-2xl border border-[var(--border)]
            bg-[var(--card)] p-6 sm:grid-cols-4">
          <input className={input} placeholder="Company" value={company}
            onChange={e => setCompany(e.target.value)} required />
          <input className={input} placeholder="Job title" value={title}
            onChange={e => setTitle(e.target.value)} required />
          <input className={input} placeholder="Posting URL" value={url}
            onChange={e => setUrl(e.target.value)} />
          <button className="rounded-xl bg-blue-600 font-semibold text-white
            hover:bg-blue-700">Save</button>
        </form>
      )}

      <div className="grid gap-3 p-3 lg:hidden">
        {apps.data?.map(a => 
            <article key={a.id} className="rounded-xl border border-[var(--border)] p-4">
              <div className="font-semibold">{a.company}</div>
              <div className="text-sm text-[color:var(--muted)]">{a.title}</div>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span>Score {a.matchScore ?? '—'}</span>
                <span>{a.gateStatus ?? ''}</span>
                <span>{a.status}</span>
                <span>{a.appliedAt ? new Date(a.appliedAt).toLocaleDateString() : '—'}</span>
              </div>
          </article>
        )}
        </div>
        <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead><tr className="border-b border-[var(--border)] text-[color:var(--muted)]">
                <th className="px-6 py-4 font-semibold">Company</th>
                <th className="px-6 py-4 font-semibold">Title</th>
                <th className="px-6 py-4 font-semibold">Resume</th>
                <th className="px-6 py-4 font-semibold">Score</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Application Status</th>
                <th className="px-6 py-4 font-semibold">Applied</th>
                <th className="px-6 py-4 font-semibold">Action</th>
              </tr></thead>
              <tbody>
                {apps.data?.map(a => (
                  <tr key={a.id} className="border-b border-[var(--border)] last:border-0">
                    <td className="px-6 py-4 font-medium text-[color:var(--text)]">
                      {a.url
                        ? <a href={a.url} target="_blank" rel="noreferrer"
                            className="hover:text-blue-600">{a.company}</a>
                        : a.company}</td>
                    <td className="px-6 py-4 text-[color:var(--muted)]">{a.title}</td>
                    {a.resumeVersion ? (
                      <td className="px-6 py-4">
                        <button
                          type="button"
                          onClick={() => downloadResume(a.resumeDocumentId!, a.resumeName ?? 'resume')}
                          className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                          title="Download the exact resume sent"
                        >
                          Resume v{a.resumeVersion} ↓
                        </button>
                      </td>
                    ) : (
                      <td className="px-6 py-4">
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500 dark:bg-slate-800">
                          Resume not recorded
                        </span>
                      </td>
                    )}
                    <td className="px-3 py-2">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${scoreColor(a.matchScore)}`}>
                          {a.matchScore ? `${a.matchScore}%` : '—'}
                        </span>
                    </td>
                    <td className="px-3 py-2">
                      <GateBadge status={a.gateStatus} reason={a.gateReason} />
                    </td>
                    <td className="px-6 py-4">
                        <select value={a.status}
                          onChange={e => setStatus.mutate({ id: a.id, status: e.target.value })}
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold
                            ${statusColor[a.status] ?? statusColor.SAVED}`}>
                          {Object.keys(statusColor).map(s =>
                            <option key={s}>{s}</option>)}
                        </select>
                      </td>
                    <td className="px-6 py-4 text-[color:var(--muted)]">
                      {a.appliedAt ? new Date(a.appliedAt).toLocaleDateString() : '—'}
                    </td>
                          
                    <td className="px-3 py-2">
                      {a.status === 'PENDING_APPROVAL' && (
                        <div className="flex gap-2">
                          <button onClick={() => approve.mutate(a.id)} className="rounded bg-green-600 px-2 py-1 text-xs text-white">Approve</button>
                          <button onClick={() => reject.mutate(a.id)} className="rounded bg-red-600 px-2 py-1 text-xs text-white">Reject</button>
                        </div>
                      )}
                      {a.status === 'APPROVED' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => applyMutaion.mutate(a.id)}
                            className="rounded bg-green-400 px-2 py-1 text-xs text-white cursor-pointer"
                            disabled={applyMutaion.isPending}>
                              Apply
                          </button>
                        </div>
                      )}
                      {a.status === 'REJECTED_BY_USER' && (
                        <div className="flex gap-2">
                          <button className="rounded bg-red-400 px-2 py-1 text-xs text-white cursor-pointer" disabled>Rejected</button>
                        </div>
                      )}
                      {a.status === 'APPLY_QUEUED' && (
                        <div className="flex gap-2">
                          <button className="rounded bg-grey-400 px-2 py-1 text-xs text-white cursor-pointer" disabled>Queued</button>
                        </div>
                      )}
                       {a.status === 'APPLED' && (
                        <div className="flex gap-2">
                          <button className="rounded bg-green-400 px-2 py-1 text-xs text-white cursor-pointer" disabled>
                            <Check /> Applied
                            </button>
                        </div>
                      )}
                    </td>

                  </tr>
                ))}
                {apps.data?.length === 0 && (
                  <tr><td colSpan={4} className="px-6 py-10 text-center
                    text-[color:var(--muted)]">No applications yet.</td></tr>
                )}
              </tbody>
            </table>
        </div>
      </div>
  );
}