import { Outlet, useLocation } from 'react-router-dom'
import { Check } from 'lucide-react'
import ThemeToggle from '../ui/ThemeToggle'

const points = [
  ['Atomic transfers', 'Idempotent, compensated, auditable'],
  ['Tenant isolation', 'Your data, only yours'],
  ['Real-time balances', 'Live updates across devices'],
]

export default function AuthLayout() {
  const isSignup = useLocation().pathname === '/signup';
  
  return (
    <div className="grid min-h-screen lg:grid-cols-[560px_1fr]">
      <aside className="hidden flex-col bg-[#0f172a] px-14 py-14 lg:flex">
        <div className="flex items-center gap-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-[11px]
            bg-[#2563eb] text-2xl font-bold text-white">L</span>
          <span>
            <span className="block text-[26px] font-bold leading-none text-white">Ledgerly</span>
            <span className="mt-1 block text-[11px] font-semibold tracking-wider text-[#94a3b8]">
              ENTERPRISE FINANCE</span>
          </span>
        </div>

        <h2 className="mt-44 text-[38px] font-bold leading-tight text-white">
          {isSignup ? 'Start building with' : 'Welcome back to'}<br />Ledgerly</h2>
        <p className="mt-5 text-[17px] leading-relaxed text-[#94a3b8]">
          Accounts, transfers, records and AI assistance —<br />
          one secure workspace for your money.
        </p>

        <ul className="mt-14 space-y-8">
          {points.map(([title, desc]) => 
            <li key={title} className="flex gap-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center
                rounded-[10px] bg-[#1c294a]">
                <Check size={18} className="text-[#16a34a]" strokeWidth={3} /></span>
              <span>
                <span className="block font-semibold text-white">{title}</span>
                <span className="mt-1 block text-[13px] text-[#94a3b8]">{desc}</span>
              </span>
            </li>
          )}
        </ul>

        <p className="mt-auto text-[13px] text-[#64748b]">
          © {new Date().getFullYear()} Ledgerly · Secure JWT authentication</p>
      </aside>

      <main className="relative flex items-center justify-center bg-[var(--bg)] px-6 py-12">
        <div className="absolute right-6 top-6"><ThemeToggle /></div>
        <div className="w-full max-w-[420px]"><Outlet /></div>
      </main>
    </div>
  )
}