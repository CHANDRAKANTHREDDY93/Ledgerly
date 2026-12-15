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