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