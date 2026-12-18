import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import Logo from './Logo';

export type MobileNavLink = { to: string; label: string; icon: LucideIcon };
type Props = { links: MobileNavLink[]; onLogout: () => void };

export default function MobileNav({ links, onLogout }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <header className="relative bg-[#0f172a] px-4 py-3 text-white lg:hidden ">
      <div className="flex items-center justify-between">
        <Logo light />
        <button aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)} className="min-h-11 rounded-lg border border-white/20 px-3">☰</button>
      </div>
      {open && (
        <nav className="mt-3 space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-medium ${isActive ? 'bg-[#2563eb] text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}>
              <Icon size={19} />{label}
            </NavLink>
          ))}
          <button onClick={onLogout} className="flex min-h-11 w-full items-center rounded-xl px-4 py-3 text-left text-[15px] font-medium text-slate-300 hover:bg-white/5 hover:text-white">Logout</button>
        </nav>
      )}
    </header>
  );
}
