import { isAxiosError } from "axios";
import client from "./client";

export interface AuthResponse {
    accessToken: string;
    refreshToken: string;
    userId: number;
    email: string;
    fullName: string;
}

export const login = (email: string, password: string) => {
    return client.post<AuthResponse>('/api/auth/login', { email, password }).then(res => res.data)
}

export const register = (fullName: string, email: string, password: string) => {
    return client.post<AuthResponse>('/api/auth/register', { fullName, email, password }).then(res => res.data)
}

export function loginErrorMessage(err: unknown): string {
    if (!isAxiosError(err)) return 'Something went wrong. Please try again.';

    // No response: server down, network problem, CORS block or timeout
    if (!err.response) {
        return 'Cannot reach the server. Check your connection or try again later.';
    }

    const { status, data } = err.response;
    if (status === 401) return 'Invalid email or password';
    if (status === 429) return 'Too many attempts. Please wait and try again.';
    // Includes 502/503/504 from a gateway or dev proxy when a service is down
    if (status >= 500) return 'The server is unavailable. Please try again later.';

    return data?.message ?? 'Login failed. Please try again.';
}