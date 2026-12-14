import axios from "axios";
import { useAuthStore } from "../store/authStore";

const client = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8080', // Gateway
    headers: { 'Content-Type': 'application/json' }
})

//Interceptors
client.interceptors.request.use((config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

//Refresh
let refreshing: Promise<string | null> = null;

client.interceptors.response.use(
    (response) => response,
    async (error) => {
        const original = error.config;
        if (error.response?.status !== 401 || original._retry) {
            throw error;
        }
        original._retry = true;

        try {
            refreshing ??= axios.post(
                `${client.defaults.baseURL}/api/auth/refresh`, {
                    refreshToken: localStorage.getItem('refreshToken')
                }
            ).then(resp => {
                localStorage.setItem('accessToken', resp.data.accessToken);
                localStorage.setItem('refreshToken', resp.data.refreshToken);

                return resp.data.accessToken as string;
            }).finally(() => refreshing = null);
            const newToken = await refreshing;
            original.headers.Authorization = `Bearer ${newToken}`;
            return client(original);
        } catch {
            localStorage.clear();
            window.location.href = '/login';
            throw error;
        }
    }
);

export default client;