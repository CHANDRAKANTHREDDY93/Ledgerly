import { EyeOff, Eye } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { login, loginErrorMessage } from '../../api/auth';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [show, setShow] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const setAuth = useAuthStore(s => s.setAuth);
    const SOCIAL_BTN = `flex h-11 w-full items-center
            justify-center gap-2.5 rounded-lg border
            border-slate-200 bg-white text-sm
            font-semibold text-slate-900
            transition-colors hover:bg-slate-50
            focus-visible:outline-none focus-visible:ring-[3px]
            focus-visible:ring-blue-500/30 dark:border-slate-700
            dark:bg-slate-800 dark:text-slate-100
            dark:hover:bg-slate-700`;

    async function handleSubmit(event: React.FormEvent) {
        event.preventDefault();
        setError('');
        setLoading(true);
        try {
            setAuth(await login(email, password));
            navigate('/dashboard');
        } catch (err) {
            setError(loginErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }

    return (
        <form className="auth-card" onSubmit={handleSubmit}>
            <h2>Welcome back</h2>
            <p className="muted">Sign in to your Ledgerly account.</p>
            {error && <div className="alert-error">{error}</div>}
            <div className="flex flex-col gap-3">
                <a href={`${import.meta.env.VITE_API_URL}/api/auth/oauth2/authorization/google`} className={SOCIAL_BTN}>
                    <img src="/google.svg" alt="" className="h-5 w-5" />
                    Continue with Google
                </a>
                <a href={`${import.meta.env.VITE_API_URL}/api/auth/oauth2/authorization/linkedin`} className={SOCIAL_BTN}>
                    <img src="/linkedin.svg" alt="" className="h-5 w-5" />
                    Continue with LinkedIn
                </a>
                </div>

                <div className="my-4 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
                or
                <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
            </div>
            <label>
                Email
                <input type="email" required value={email} placeholder="you@example.com" onChange={e => setEmail(e.target.value)} />
            </label>
            <label>
                Password
                <div className="password-wrap">
                    <input type={show ? "text" : "password"} required value={password} placeholder='Your password' onChange={e => setPassword(e.target.value)} />
                    <button type="button" onClick={() => setShow(!show)}>
                        {show ? <EyeOff size={18} /> : <Eye size="18" />}
                    </button>
                </div>
            </label>
            <div className="row-between">
                <label className="check">
                    <input type="checkbox" />
                        Remember me
                </label>
                <a href="#">Forgot password</a>
            </div>
            <button className="btn-primary" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign in'}
            </button>
            <p className="muted center">New to Ledgerly? 
                <Link to="/signup"> Create account </Link>
            </p>
        </form>
    );
}