import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Landmark, CreditCard, PiggyBank, Plus } from 'lucide-react'
import api from '../../api/client'

interface Account {
  id: number; name: string; type: string
  balance: number; last4?: string
}
const icons: Record<string, any> = {
  CHECKING: Landmark, SAVINGS: PiggyBank, CREDIT: CreditCard,
}
const money = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })

export default function AccountsPage() {
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [type, setType] = useState('CHECKING')
  const [balance, setBalance] = useState('')

  const accounts = useQuery({
    queryKey: ['accounts'],
    queryFn: async () => (await api.get<Account[]>('/api/accounts')).data,
  })

  const create = useMutation({
    mutationFn: () => api.post('/api/accounts', {
      name, type, balance: Number(balance) || 0,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
      setShowForm(false); setName(''); setBalance('')
    },
  })

  const total = accounts.data?.reduce((s, a) => s + Number(a.balance), 0) ?? 0
  const input = `w-full rounded-xl border border-[var(--border)] bg-[var(--card)]
    px-4 py-3 text-[color:var(--text)] outline-none focus:border-blue-600`

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[28px] font-bold text-[color:var(--text)]">Accounts</h1>
          <p className="mt-1 text-[color:var(--muted)]">
            Total balance {money(total)} across {accounts.data?.length ?? 0} accounts</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3
            font-semibold text-white hover:bg-blue-700">
          <Plus size={18} />New account</button>
      </div>

      {showForm && (
        <form onSubmit={e => { e.preventDefault(); create.mutate() }}
          className="mt-6 grid gap-4 rounded-2xl border border-[var(--border)]
            bg-[var(--card)] p-6 sm:grid-cols-4">
          <input className={input} placeholder="Account name" value={name}
            onChange={e => setName(e.target.value)} required />
          <select className={input} value={type} onChange={e => setType(e.target.value)}>
            <option>CHECKING</option><option>SAVINGS</option><option>CREDIT</option>
          </select>
          <input className={input} placeholder="Opening balance" type="number"
            min="0" step="0.01" value={balance}
            onChange={e => setBalance(e.target.value)} />
          <button disabled={create.isPending}
            className="rounded-xl bg-blue-600 font-semibold text-white hover:bg-blue-700">
            {create.isPending ? 'Creating…' : 'Create'}</button>
        </form>
      )}

      {accounts.isLoading && <p className="mt-8 text-[color:var(--muted)]">Loading…</p>}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {accounts.data?.map(a => {
          const Icon = icons[a.type] ?? Landmark
          return (
            <div key={a.id} className="rounded-2xl border border-[var(--border)]
              bg-[var(--card)] p-6">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center
                  rounded-xl bg-blue-600/10">
                  <Icon size={22} className="text-blue-600" /></span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs
                  font-semibold text-slate-600">{a.type}</span>
              </div>
              <p className="mt-5 font-semibold text-[color:var(--text)]">{a.name}</p>
              {a.last4 && <p className="text-sm text-[color:var(--muted)]">•• {a.last4}</p>}
              <p className="mt-3 text-[26px] font-bold text-[color:var(--text)]">
                {money(Number(a.balance))}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}