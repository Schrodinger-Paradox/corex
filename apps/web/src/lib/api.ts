/**
 * Axios instance with automatic access-token injection and silent refresh.
 * The access token is kept in memory — never in localStorage or a cookie.
 */
import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';

let _accessToken: string | null = null;
let _refreshing: Promise<string | null> | null = null;

export function setAccessToken(token: string | null) {
  _accessToken = token;
}

export function getAccessToken() {
  return _accessToken;
}

export const api = axios.create({
  baseURL:         '/api/v1',
  withCredentials: true, // send refresh-token cookie
});

// Attach access token to every request
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (_accessToken) {
    config.headers.Authorization = `Bearer ${_accessToken}`;
  }
  return config;
});

// On 401, try one silent refresh
api.interceptors.response.use(
  r => r,
  async (error) => {
    const original = error.config as AxiosRequestConfig & { _retry?: boolean };
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        if (!_refreshing) {
          _refreshing = axios
            .post<{ data: { accessToken: string } }>('/api/v1/auth/refresh', {}, { withCredentials: true })
            .then(r => {
              const token = r.data.data.accessToken;
              setAccessToken(token);
              return token;
            })
            .finally(() => { _refreshing = null; });
        }
        await _refreshing;
        return api(original);
      } catch {
        setAccessToken(null);
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);
