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