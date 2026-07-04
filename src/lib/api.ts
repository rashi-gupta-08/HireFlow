import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — attach access token
api.interceptors.request.use((config: any) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor — handle 401
api.interceptors.response.use(
  (response: any) => response,
  async (error: any) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const res = await api.post('/api/v1/auth/refresh');
        setToken(res.data.access_token);
        return api(original);
      } catch {
        clearToken();
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);
// In-memory token store
let _token: string | null = null;
export const getToken = () => _token;
export const setToken = (t: string) => { _token = t; };
export const clearToken = () => { _token = null; };

export default api;