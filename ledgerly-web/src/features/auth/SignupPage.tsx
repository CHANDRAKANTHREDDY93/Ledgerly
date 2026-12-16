import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { EyeOff, Eye } from 'lucide-react';
import { register } from '../../api/auth';

export default function SignupPage() {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [show, setShow] = useState(false);
    const [confirm, setConfirm] = useState('');
    const [terms, setTerms] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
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
        if (password.length < 8) setError('Password must be atleast 8 characters.');
        if (password !== confirm) setError('Password do not match');
        setLoading(true);
        setError('');
        try {
            setAuth(await register(fullName, email, password));
            navigate('/dashboard');
        } catch (error: any) {
            setError(error?.response?.status === 409 ? 
                'An account with email id already exists. Sign in instead' :
                'Something went wrong. Please try again'
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <form className="auth-card" onSubmit={handleSubmit}>
            <h2>Create your account</h2>
            <p className="muted">Start tracking in under a minute</p>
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
                Full name
                <input type="text" required value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Enter your Full Name" />
            </label>
            <label>
                Email
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your email" />
            </label>
            <label>
                Password
                <div className="password-wrap">
                    <input type={show ? "text" : "password"} required value={password} placeholder="Enter your password" onChange={e => setPassword(e.target.value)} />
                    <button type="button" onClick={() => setShow(!show)}>
                        {show ? <EyeOff size={18} /> : <Eye size="18" />}
                    </button>
                </div>
            </label>
             <label>
                Confirm Password
                <input type={show ? "text" : "password"} required value={confirm} placeholder="Reenter your password" onChange={e => setConfirm(e.target.value)} />
            </label>
             <label className="check">
                 <input type="checkbox" checked={terms} onChange={e => setTerms(e.target.checked)} />
                        I agree to the Terms of Service and Privacy Policy
             </label>
             <button className="btn-primary" type="submit" disabled={!terms || loading}>{loading ? 'Creating ...' : 'Create account'}</button>
             <p className="muted center">Already member of our team? <Link to="/login"> Sign in </Link></p>
        </form>
    );
}