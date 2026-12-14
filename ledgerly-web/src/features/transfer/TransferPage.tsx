import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import api from '../../api/client'

interface Account { id: number; name: string; balance: number }
const money = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })

export default function TransferPage() {
  const queryClient = useQueryClient()
  const [fromId, setFromId] = useState('')
  const [toId, setToId] = useState('')
  const [amount, setAmount] = useState('')
  const [memo, setMemo] = useState('')
  const [done, setDone] = useState(false)

  const accounts = useQuery({
    queryKey: ['accounts'],
    queryFn: async () => (await api.get<Account[]>('/api/accounts')).data,
  });

  const transfer = useMutation({
    mutationFn: () => api.post('/api/transactions/transfer',
      { fromAccountId: Number(fromId), toAccountId: Number(toId),
        amount: Number(amount), memo },
      { headers: { 'Idempotency-Key': crypto.randomUUID() } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      queryClient.invalidateQueries({ queryKey: ['records'] });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      setDone(true); setAmount(''); setMemo('')
    },
  });

  const input = `w-full rounded-xl border border-[var(--border)] bg-[var(--card)]
    px-4 py-3 text-[color:var(--text)] outline-none focus:border-blue-600`
  const label = 'mb-2 block text-sm font-semibold text-[color:var(--text)]'
  const options = accounts.data?.map(a => (
    <option key={a.id} value={a.id}>{a.name} — {money(Number(a.balance))}</option>));

  return (
    <div className="mx-auto max-w-[640px]">
      <h1 className="text-[28px] font-bold text-[color:var(--text)]">Transfer money</h1>
      <p className="mt-1 text-[color:var(--muted)]">Instant, idempotent, audited.</p>

      {done && (
        <div className="mt-6 flex items-center gap-3 rounded-2xl border
          border-green-200 bg-green-50 p-4 font-medium text-green-700">
          <CheckCircle2 size={20} />Transfer completed.</div>
      )}
      {transfer.isError && (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4
          font-medium text-red-700">Transfer failed — check balance and accounts.</div>
      )}

      <form onSubmit={e => { e.preventDefault(); setDone(false); transfer.mutate() }}
        className="mt-8 space-y-5 rounded-2xl border border-[var(--border)]
          bg-[var(--card)] p-7">
        <div><label className={label}>From</label>
          <select className={input} value={fromId} required
            onChange={e => setFromId(e.target.value)}>
            <option value="">Select account</option>{options}</select></div>
        <div className="flex justify-center text-[color:var(--muted)]">
          <ArrowRight className="rotate-90" size={20} /></div>
        <div><label className={label}>To</label>
          <select className={input} value={toId} required
            onChange={e => setToId(e.target.value)}>
            <option value="">Select account</option>{options}</select></div>
        <div><label className={label}>Amount</label>
          <input className={input} type="number" min="0.01" step="0.01"
            placeholder="0.00" value={amount} required
            onChange={e => setAmount(e.target.value)} /></div>
        <div><label className={label}>Memo</label>
          <input className={input} placeholder="What's it for?" value={memo}
            onChange={e => setMemo(e.target.value)} /></div>
        <button disabled={transfer.isPending || fromId === toId}
          className="w-full rounded-xl bg-blue-600 py-3.5 font-semibold text-white
            hover:bg-blue-700 disabled:opacity-50">
          {transfer.isPending ? 'Transferring…' : 'Transfer'}</button>
        {fromId && fromId === toId &&
          <p className="text-sm text-red-600">From and To must differ.</p>}
      </form>
    </div>
  );
}