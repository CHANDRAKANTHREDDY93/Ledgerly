import { useQuery } from '@tanstack/react-query'
import { Wallet, ArrowDownLeft, ArrowUpRight, Repeat } from 'lucide-react'
import api from '../../api/client';
import { useAuthStore } from '../../store/authStore'
import KpiCard from './KpiCard';

interface Account { id: number; name: string; type: string; balance: number }
interface Summary { totalIn: number; totalOut: number; count: number }
interface Record_ { id: number; memo: string; amount: number; status: string; createdAt: string }

const money = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })

export default function DashboardPage() {
  const user = useAuthStore(s => s.user)
  const month = new Date().toISOString().slice(0, 7)

  const accounts = useQuery({
    queryKey: ['accounts'],
    queryFn: async () => (await api.get<Account[]>('/api/accounts')).data,
  })
  const summary = useQuery({
    queryKey: ['summary', month],
    queryFn: async () =>
      (await api.get<Summary>(`/api/transactions/summary?month=${month}`)).data,
  })
  const recent = useQuery({
    queryKey: ['records', 'recent'],
    queryFn: async () =>
      (await api.get('/api/transactions?page=0&size=5')).data.content as Record_[],
  })

  const total = accounts.data?.reduce((s, a) => s + Number(a.balance), 0) ?? 0

  return (
    <div>
      <h1 className="text-[28px] font-bold text-[color:var(--text)]">
        Welcome back, {user?.fullName?.split(' ')[0]}</h1>
      <p className="mt-1 text-[color:var(--muted)]">Here's what's happening with your money.</p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard icon={Wallet} label="Total Balance" value={money(total)} />
        <KpiCard icon={ArrowDownLeft} label="Money In (month)"
          value={money(summary.data?.totalIn ?? 0)} />
        <KpiCard icon={ArrowUpRight} label="Money Out (month)"
          value={money(summary.data?.totalOut ?? 0)} />
        <KpiCard icon={Repeat} label="Transfers (month)"
          value={String(summary.data?.count ?? 0)} />
      </div>

      <section className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
        <h2 className="text-lg font-bold text-[color:var(--text)]">Recent transactions</h2>
        {recent.isLoading && <p className="mt-4 text-[color:var(--muted)]">Loading…</p>}
        {recent.data?.length === 0 &&
          <p className="mt-4 text-[color:var(--muted)]">No transactions yet — make your first transfer.</p>}
        <ul className="mt-4 divide-y divide-[var(--border)]">
          {recent.data?.map(r => (
            <li key={r.id} className="flex items-center justify-between py-3">
              <span className="text-[color:var(--text)]">{r.memo || 'Transfer'}</span>
              <span className="flex items-center gap-4">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold
                  ${r.status === 'COMPLETED'
                    ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {r.status}</span>
                <span className="font-semibold text-[color:var(--text)]">{money(r.amount)}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}