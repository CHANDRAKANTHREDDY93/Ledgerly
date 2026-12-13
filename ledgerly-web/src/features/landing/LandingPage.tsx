import { ArrowLeft, Bot, Briefcase, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Head } from 'vite-react-ssg';
import Logo from '../../components/ui/Logo';

export default function LandingPage() {

    const features = [
        { icon: Zap, title: 'Real-time balances', desc: 'Live updates via SSE the second money moves.'},
        { icon: ArrowLeft, title: 'Instant transfers', desc: 'Idempotent, audited, double-entry ledger.'},
        { icon: Bot, title: 'AI assistant', desc: 'Ask questions, get answers from your records.'},
        { icon: Briefcase, title: 'Job Auto-apply', desc: 'Daily applications with your gates, tracked.'}
    ];

    return (
        <>
            <Head>
                <title>Ledgerly - Your money, one clear ledger</title>
                <meta name="description" content="Trace every account, move money instantly, and ask AI where it went." />
                <meta property="og:title" content="Ledgerly" />
                <meta property="og:description" content="Enterprise-grade personal finance." />
            </Head>
            <header className="sticky top-0 z-10 flex items-center justify-between
                px-6 lg:px-20 py-4 bg-[var(--card)] border-b border-[var(--border)]">
                <Logo />
                <nav className="flex items-center gap-7">
                    <a href="#features" className="hidden sm:block font-semibold text-[var(text-[color:var(--muted)])] hover:text-[var(text-[color:var(--text)])]">Features</a>
                    <Link to="/login" className="font-semibold text-[var(text-[color:var(--muted)])]">Sign in</Link>
                    <Link to="/signup" className="rounded-xl bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700">Get started</Link>
                </nav>
            </header>

            <section className="px-6 py-24 text-center bg-gradient-to-b from-[var(--card)] to-[var(--bg)]">
            <h1 className="mx-auto max-w-3xl text-4xl lg:text-[56px] font-bold leading-tight text-[var(text-[color:var(--text)])]">
                Your money, one clear ledger.</h1>
            <p className="mx-auto mt-5 max-w-xl text-lg text-[var(text-[color:var(--muted)])]">
                Track every account, move money instantly, and ask AI where it went.</p>
            <div className="mt-9 flex justify-center gap-3">
                <Link to="/signup" className="rounded-xl bg-blue-600 px-7 py-3.5 font-semibold text-white hover:bg-blue-700">Create free account</Link>
                <Link to="/login" className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-7 py-3.5 font-semibold text-[var(text-[color:var(--text)])]">View live demo</Link>
            </div>
            </section>

            <section id="features" className="mx-auto grid max-w-[1440px] gap-6 px-6 lg:px-20 pb-24 sm:grid-cols-2 xl:grid-cols-4">
                {features.map(f => (
                    <div key={f.title} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-7 transition hover:-translate-y-1">
                        <f.icon className="h-11 w-11 rounded-xl bg-blue-600/10 p-2.5 text-blue-600" />
                        <h3 className="mt-4 text-lg font-bold text-[var(text-[color:var(--text)])]">{f.title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-[var(text-[color:var(--muted)])]">{f.desc}</p>
                    </div>
                ))}
            </section>
        </>
    );
}