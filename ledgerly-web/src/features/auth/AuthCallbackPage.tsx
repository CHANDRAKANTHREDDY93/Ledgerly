import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function AuthCallbackPage() {
  const navigate = useNavigate();
  useEffect(() => {
    const p = new URLSearchParams(window.location.hash.slice(1));
    const accessToken = p.get('accessToken');
    const refreshToken = p.get('refreshToken');
    if (!accessToken) { navigate('/login?error=sso'); return; }
    localStorage.setItem('accessToken', accessToken);
    if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
    window.history.replaceState(null, '', '/auth/callback'); 
    navigate('/dashboard');
  }, [navigate]);
  return <p>Signing you in…</p>;
}