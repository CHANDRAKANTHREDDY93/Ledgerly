// components/layout/AppLayout.tsx
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Wallet, ArrowLeftRight, Send, Briefcase, LogOut, BookOpen, Person } from 'lucide-react'
import Logo from '../ui/Logo'
import ThemeToggle from '../ui/ThemeToggle'
import { useAuthStore } from '../../store/authStore'
import { useIdleLogout } from '../../hooks/useIdleLogout'
import MobileNav from '../ui/MobileNav'

const nav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/accounts', label: 'Accounts', icon: Wallet },
  { to: '/statements', label: 'Statements', icon: BookOpen },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/transfers', label: 'Transfer', icon: Send },
  { to: '/profile', label: 'Profile', icon: Person },
  { to: '/job-apply', label: 'Job Auto-Apply', icon: Briefcase },
];

export default function AppLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  useIdleLogout(15);

  return (
    <>
      <MobileNav links={nav} onLogout={logout} />
      <div className="grid grid-cols-1 min-h-screen lg:grid-cols-[260px_1fr]">
          <aside className="hidden flex-col bg-[#0f172a] px-5 py-7 lg:flex">
            <div className="px-2"><Logo light /></div>
            <nav className="mt-10 space-y-1">
              {nav.map(item => (
                <NavLink key={item.to} to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-medium
                    ${isActive ? 'bg-[#2563eb] text-white'
                                : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
                  <item.icon size={19} />{item.label}
                </NavLink>
              ))}
            </nav>
            <button onClick={() => { logout(); navigate('/landing') }}
              className="mt-auto flex items-center gap-3 rounded-xl px-4 py-3
                text-[15px] font-medium text-slate-400 hover:bg-white/5 hover:text-white">
              <LogOut size={19} />Sign out
            </button>
          </aside>

          <div className="flex min-w-0 flex-col bg-[var(--bg)]">
            <header className="flex items-center justify-end gap-4 border-b
              border-[var(--border)] bg-[var(--card)] px-8 py-4">
              <ThemeToggle />
              <span className="flex h-9 w-9 items-center justify-center rounded-full
                bg-[#2563eb] text-sm font-bold text-white">
                {user?.fullName?.[0] ?? 'U'}</span>
              <span className="text-sm font-semibold text-[color:var(--text)]">{user?.fullName}</span>
            </header>
            <main className="flex-1 p-8"><Outlet /></main>
          </div>
      </div>
    </>
  );
}