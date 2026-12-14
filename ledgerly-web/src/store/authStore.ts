import { create } from 'zustand';
import type { AuthResponse } from '../api/auth';

interface AuthUser {
    id: number;
    email: string;
    fullName: string;
}

interface AuthState { 
    user: AuthUser | null;
    accessToken: string | null;
    setAuth: (auth: AuthResponse) => void;
    logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
    user: JSON.parse(localStorage.getItem('user') || 'null'),
    accessToken: localStorage.getItem('accessToken'),
    setAuth: (auth) => {
        const user = { id: auth.userId, email: auth.email, fullName: auth.fullName };
        localStorage.setItem('accessToken', auth.accessToken);
        localStorage.setItem('refreshToken', auth.refreshToken);
        localStorage.setItem('user', JSON.stringify(user));
        set({ user: user, accessToken: auth.accessToken })
    },
    logout: () => { 
        localStorage.clear();
        set({user: null, accessToken: null})
    }
}));