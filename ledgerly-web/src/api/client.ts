import axios from "axios";

const client = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8080', // Gateway
    headers: { 'Content-Type': 'application/json' }
});

//Interceptors
client.interceptors.request.use((config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

let refreshing: Promise<string> | null = null
let loggingOut = false

const forceLogout = () => {
  if (loggingOut) return // run once
  loggingOut = true
  localStorage.clear()
  window.location.replace('/?reason=expired')
}

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    // Backend down / connection refused: no response, so don't log out
    if (!error.response) 
        throw error;

    if (
      error.response.status !== 401 ||
      original._retry ||
      original.url?.includes('/auth/login')
    ) {
      forceLogout();
      throw error;
    }
    original._retry = true;

    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      forceLogout();
      throw error;
    }

    let newToken: string;
    try {
      refreshing ??= axios
        .post(`${client.defaults.baseURL}/api/auth/refresh`, { refreshToken })
        .then((resp) => {
          localStorage.setItem('accessToken', resp.data.accessToken);
          localStorage.setItem('refreshToken', resp.data.refreshToken);
          return resp.data.accessToken as string;
        })
        .finally(() => {
          refreshing = null;
        })
      newToken = await refreshing;
    } catch (e) {
      // Log out only if the server rejected the refresh token.
      // Network failure here should not end the session.
      if (axios.isAxiosError(e) && e.response) {
        forceLogout();
      }
        
      throw e
    }

    original.headers.Authorization = `Bearer ${newToken}`;
    return client(original)
  }
)

export default client;