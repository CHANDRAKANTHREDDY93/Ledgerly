const PROVIDERS = [
  { id: 'google', label: 'Google' },
  { id: 'linkedin', label: 'LinkedIn' },
];

const SOCIAL_BTN =
  'flex h-11 w-full items-center justify-center gap-2.5 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700';

// Use on both the Login and Signup pages. Logos go in public/<id>.svg
export default function SocialButtons() {
  return (
    <div className="flex flex-col gap-3">
      {PROVIDERS.map((p) => (
        <a
          key={p.id}
          href={`${import.meta.env.VITE_API_URL}/api/auth/oauth2/authorization/${p.id}`}
          className={SOCIAL_BTN}
        >
          <img src={`/${p.id}.svg`} alt="" className="h-5 w-5" />
          Continue with {p.label}
        </a>
      ))}
    </div>
  );
}
