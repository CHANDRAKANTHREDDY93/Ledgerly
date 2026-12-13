import type { LucideIcon } from 'lucide-react'

interface Props {
  icon: LucideIcon
  label: string
  value: string
  delta?: string
  positive?: boolean
}

export default function KpiCard({ icon: Icon, label, value, delta, positive = true }: Props) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-[color:var(--muted)]">{label}</span>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/10">
          <Icon size={20} className="text-blue-600" />
        </span>
      </div>
      <p className="mt-3 text-[28px] font-bold leading-none text-[color:var(--text)]">{value}</p>
      {delta && (
        <p className={`mt-2 text-sm font-medium ${positive ? 'text-green-600' : 'text-red-600'}`}>
          {delta}</p>
      )}
    </div>
  )
}