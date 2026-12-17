import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import client from "../../api/client";
import { useAuthStore } from "../../store/authStore";

export default function AuthCallbackPage() {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const setAuth = useAuthStore((s) => s.setAuth);
    const sent = useRef(false); // the code works only once, even in StrictMode

    useEffect(() => {
      if (sent.current) return;
      sent.current = true;
      client
        .post('/api/auth/oauth/exchange', null, { params: { code: params.get('code') } })
        .then(({ data }) => {
          setAuth(data);
          navigate('/dashboard', { replace: true });
        })
        .catch(() => navigate('/login?error=sso', { replace: true }));
    }, [params, navigate, setAuth]);

    return <p className="p-6 text-sm text-slate-700 dark:text-slate-300">Signing you in…</p>;
}