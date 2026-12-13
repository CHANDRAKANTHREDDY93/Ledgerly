import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import api from '../../api/client'

interface Record_ {
  id: number; memo: string; amount: number
  status: string; category?: string; createdAt: string
}
const money = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })

export default function TransactionsPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(0)

  const records = useQuery({
    queryKey: ['records', search, status, page],
    queryFn: async () => (await api.get('/api/transactions', {
      params: { page, size: 10, search: search || undefined,
                status: status || undefined },
    })).data,
  })
  const rows: Record_[] = records.data?.content ?? []
  const totalPages = records.data?.totalPages ?? 1
  const input = `rounded-xl border border-[var(--border)] bg-[var(--card)]
    px-4 py-2.5 text-[color:var(--text)] outline-none focus:border-blue-600`

  return (
    <div>
      <h1 className="text-[28px] font-bold text-[color:var(--text)]">Transactions</h1>
      <p className="mt-1 text-[color:var(--muted)]">Every transfer, recorded.</p>

      <div className="mt-7 flex flex-wrap gap-3">
        <div className="relative">
          <Search size={17} className="absolute left-3.5 top-3 text-[color:var(--muted)]" />
          <input className={`${input} pl-10`} placeholder="Search memo…"
            value={search} onChange={e => { setSearch(e.target.value); setPage(0) }} />
        </div>
        <select className={input} value={status}
          onChange={e => { setStatus(e.target.value); setPage(0) }}>
          <option value="">All statuses</option>
          <option>COMPLETED</option><option>FAILED</option>
        </select>
      </div>

      <section className="mt-6 overflow-hidden rounded-2xl border
        border-[var(--border)] bg-[var(--card)]">
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b border-[var(--border)]
            text-[color:var(--muted)]">
            <th className="px-6 py-4 font-semibold">Memo</th>
            <th className="px-6 py-4 font-semibold">Date</th>
            <th className="px-6 py-4 font-semibold">Status</th>
            <th className="px-6 py-4 text-right font-semibold">Amount</th>
          </tr></thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id} className="border-b border-[var(--border)] last:border-0">
                <td className="px-6 py-4 font-medium text-[color:var(--text)]">
                  {r.memo || 'Transfer'}</td>
                <td className="px-6 py-4 text-[color:var(--muted)]">
                  {new Date(r.createdAt).toLocaleDateString()}</td>
                <td className="px-6 py-4">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold
                    ${r.status === 'COMPLETED'
                      ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {r.status}</span></td>
                <td className="px-6 py-4 text-right font-semibold
                  text-[color:var(--text)]">{money(Number(r.amount))}</td>
              </tr>
            ))}
            {rows.length === 0 && !records.isLoading && (
              <tr><td colSpan={4} className="px-6 py-10 text-center
                text-[color:var(--muted)]">No transactions found.</td></tr>
            )}
          </tbody>
        </table>
      </section>

      <div className="mt-5 flex items-center justify-between">
        <button disabled={page === 0} onClick={() => setPage(page - 1)}
          className="rounded-xl border border-[var(--border)] bg-[var(--card)]
            px-4 py-2 font-medium text-[color:var(--text)] disabled:opacity-40">
          Previous</button>
        <span className="text-sm text-[color:var(--muted)]">
          Page {page + 1} of {totalPages}</span>
        <button disabled={page + 1 >= totalPages} onClick={() => setPage(page + 1)}
          className="rounded-xl border border-[var(--border)] bg-[var(--card)]
            px-4 py-2 font-medium text-[color:var(--text)] disabled:opacity-40">
          Next</button>
      </div>
    </div>
  )
}