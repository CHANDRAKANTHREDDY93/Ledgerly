import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useThemeStore } from "../../store/themeStore";
import { Moon, Sun } from "lucide-react";

const nav = [["Problem","#problem"],["How it works","#how"],["Pricing","#pricing"],["FAQ","#faq"]] as const;

const problems = [
  ["Repeated questions", "Name, address, education and experience — again on every portal."],
  ["Resume duplication", "Upload a resume, then manually type the exact same information."],
  ["30–50 questions", "Screening forms that take longer than the job description."],
  ["A new account everywhere", "Another password for every company you apply to."],
  ["20–40 minutes per application", "Evenings gone, with few applications actually finished."],
  ["Immigration questions, every time", "Sponsorship and work authorization re-answered from scratch."],
  ["No transparency", "Salary, sponsorship and timelines hidden until you invest an hour."],
  ["No feedback", "Apply, silence, repeat — no proof of what was sent or when."],
  ["Duplicate portals", "Start on LinkedIn, get redirected, start over."],
];

const steps = [
  ["1. One profile", "Upload your resume once. Ledgerly extracts experience, education and skills. Add work authorization, notice period, salary floor, locations and preferences once — edit anytime."],
  ["2. Jobs matched and gated", "Roles are checked against your profile: country, stack fit, salary floor, blocked companies and sponsorship wording."],
  ["3. AI answers, you review", "The assistant fills repetitive questions only from your profile and saved answers. Anything unsupported is flagged for you — never guessed."],
  ["4. Proof, not silence", "Every application is tracked with status and the resume version used, so you know exactly what went out."],
];

const features = [
  "Structured resume parsing",
  "Match score with readable gate reasons",
  "Approval queue — nothing submits without your OK",
  "AI form answers from your facts",
  "Country gate: US profiles are not pushed India roles",
  "Work-authorization options by country",
  "Application tracker with resume-version proof",
  "Per-job tailored resume for Premium (beta)",
  "Saved answers and EEO preferences (coming)",
  "Personal finance ledger also included",
];

const faqs = [
  ["Does Ledgerly apply without asking me?", "No. The approval queue is on by default. You review answers and authorize submission."],
  ["What if the AI does not know an answer?", "It flags the question for you instead of guessing. Your answer can be saved and reused."],
  ["Will it hide that I need sponsorship?", "Never. Sponsorship answers are truthful, and roles refusing sponsorship are flagged before you apply."],
  ["Which sites does it work with?", "Company portals such as Lever/Greenhouse-style forms first. LinkedIn stays under your control — we prepare, you click."],
  ["Which resume was sent?", "Every application stores its resume version in your tracker."],
  ["I am outside the US. Does it work?", "Work authorization and job search scale by country, including UK, India and Canada in beta."],
];

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const isDark = useThemeStore((s) => s.theme === 'dark');
  const setTheme = useThemeStore((s) => s.toggle);
  const navigate = useNavigate();

  const handleLogin = () => {
    navigate('/login');
  }

  const handleSignUp = () => {
    navigate('/signup');
  }


  return (
    <main className={`${isDark ? "dark " : ""}min-h-screen w-full overflow-x-hidden bg-white text-slate-900 antialiased dark:bg-slate-950 dark:text-white`}>
      <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <a href="#" aria-label="Ledgerly home" className="flex shrink-0 items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-950 text-base font-extrabold text-white dark:bg-white dark:text-slate-950">L</span>
            <span className="text-lg font-bold tracking-tight">Ledgerly</span>
          </a>
          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300 lg:flex" aria-label="Primary">
            {nav.map(([label, href]) => <a key={href} className="hover:text-slate-950 dark:hover:text-white" href={href}>{label}</a>)}
          </nav>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setTheme()}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
              {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            </button>
            <button onClick={handleLogin} className="hidden rounded-full px-3 py-2 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 sm:block sm:px-4">Log in</button>
            <button onClick={handleSignUp} className="rounded-full bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 sm:px-4">Get started</button>
            <button onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu" aria-expanded={menuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-lg hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800 lg:hidden">
              {menuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="border-t border-slate-200 px-4 py-3 dark:border-slate-800 lg:hidden" aria-label="Mobile">
            <div className="mx-auto flex max-w-7xl flex-col">
              {nav.map(([label, href]) => (
                <a key={href} href={href} onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-3 font-medium hover:bg-slate-100 dark:hover:bg-slate-800">{label}</a>
              ))}
              <button onClick={() => { setMenuOpen(false); handleLogin() }} className="rounded-lg px-3 py-3 text-left font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 sm:hidden">Log in</button>
            </div>
          </nav>
        )}
      </header>

      <section className="mx-auto w-full max-w-7xl px-4 pb-14 pt-10 text-center sm:px-6 sm:pt-16 lg:px-8 lg:pb-20">
        <p className="mx-auto w-fit max-w-full rounded-full border border-slate-200 bg-slate-50 px-3 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">Founding beta — job seekers welcome</p>
        <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl lg:text-7xl">One profile. Every application.</h1>
        <p className="mx-auto mt-6 max-w-3xl text-base leading-7 text-slate-600 dark:text-slate-300 sm:text-lg sm:leading-8">
          Upload your resume once. Ledgerly builds your candidate profile — experience, education, skills,
          work authorization and preferences — then our AI assistant fills repetitive questions on each
          employer form. You review every answer and authorize submission.
        </p>
        <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <button onClick={handleSignUp} className="w-full rounded-full bg-slate-950 px-6 py-3 font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200 sm:w-auto">Create my profile — free</button>
          <a href="#how" className="w-full rounded-full border border-slate-300 px-6 py-3 text-center font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800 sm:w-auto">See how it works</a>
        </div>
        <p className="mx-auto mt-4 max-w-2xl text-sm text-slate-500">You stay in control of sensitive answers and final submission. Sponsorship answers are always truthful. Goal: 30 minutes → 3–5 minutes where the employer system allows.</p>
      </section>

      <section id="problem" className="bg-slate-50 dark:bg-slate-900">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Sound familiar?</h2>
          <p className="mt-3 max-w-3xl text-slate-600 dark:text-slate-300">Candidates spend too much time proving the same information repeatedly to different employers. Ledgerly proves it once.</p>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {problems.map(([title, body]) => (
              <article key={title} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-950 shadow-sm">
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300 dark:text-slate-300">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">How Ledgerly works</h2>
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {steps.map(([title, body]) => (
            <article key={title} className="min-w-0 rounded-2xl border border-slate-200 p-5 dark:border-slate-700">
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300 dark:text-slate-300">{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-slate-950 text-white">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-8 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="min-w-0">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Built for sponsorship honesty</h2>
            <p className="mt-4 leading-7 text-slate-300">Work-authorization options for your country, selected once and answered consistently. Postings that explicitly refuse sponsorship are flagged up front.</p>
          </div>
          <ul className="min-w-0 space-y-3 text-slate-200">
            <li>✓ Truthful status on every form — never misrepresented</li>
            <li>✓ Country gate for US, UK, India, Canada and more</li>
            <li>✓ Salary floor, notice period and locations reused</li>
            <li>✓ Unknown answers flagged, never guessed</li>
          </ul>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Features</h2>
        <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => <li key={f} className="min-w-0 rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-900 text-sm font-medium">✓ {f}</li>)}
        </ul>
      </section>

      <section id="pricing" className="bg-slate-50 dark:bg-slate-900">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">Simple pricing</h2>
          <div className="mx-auto mt-8 grid max-w-4xl grid-cols-1 gap-4 md:grid-cols-2">
            <article className="min-w-0 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-950">
              <h3 className="text-xl font-bold">Free</h3>
              <p className="mt-2 text-4xl font-extrabold">$0</p>
              <ul className="mt-5 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <li>✓ Profile and resume parsing</li><li>✓ Job matching and gates</li>
                <li>✓ 5 applications/day</li><li>✓ Generic resume</li>
              </ul>
              <button onClick={handleSignUp} className="mt-6 w-full rounded-full border border-slate-300 px-5 py-3 font-semibold hover:bg-slate-50">Start free</button>
            </article>
            <article className="min-w-0 rounded-3xl border-2 border-slate-950 bg-white p-6 dark:border-white dark:bg-slate-950 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Founding beta</p>
              <h3 className="mt-1 text-xl font-bold">Premium</h3>
              <p className="mt-2 text-4xl font-extrabold">$9.99<span className="text-base font-semibold text-slate-500">/mo locked</span></p>
              <p className="mt-1 text-sm text-slate-500">Regular $14.99/mo · Annual $99/yr</p>
              <ul className="mt-5 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <li>✓ 50 applications/day</li><li>✓ Per-job tailored resume</li>
                <li>✓ Priority queue and scheduled sweep</li><li>✓ Custom-question help and interview prep</li>
              </ul>
              <button onClick={handleSignUp} className="mt-6 w-full rounded-full bg-slate-950 px-5 py-3 font-semibold text-white hover:bg-slate-800">Join founding beta</button>
            </article>
          </div>
          <p className="mt-4 text-center text-sm text-slate-500">Only confirmed submissions count against your limit. Failed or blocked attempts are free.</p>
        </div>
      </section>

      <section id="faq" className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">FAQ</h2>
        <div className="mt-8 space-y-3">
          {faqs.map(([q, a]) => (
            <details key={q} className="min-w-0 rounded-2xl border border-slate-200 p-5 dark:border-slate-700">
              <summary className="cursor-pointer font-semibold">{q}</summary>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300 dark:text-slate-300">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-slate-950 px-5 py-12 text-center text-white sm:px-8">
          <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">Your next application should take minutes.</h2>
          <button onClick={handleSignUp} className="mt-7 w-full rounded-full bg-white px-6 py-3 font-semibold text-slate-950 hover:bg-slate-100 sm:w-auto">Create my free profile</button>
        </div>
      </section>

      <footer className="border-t border-slate-200 dark:border-slate-800">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span className="font-semibold text-slate-900 dark:text-white">Ledgerly</span>
          <span>One profile. Every application.</span>
        </div>
      </footer>
    </main>
  );
}
