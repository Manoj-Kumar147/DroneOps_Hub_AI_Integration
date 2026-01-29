import axios from "axios";
import { getAccessToken, getRefreshToken, setSession, clearSession } from "../auth/authStorage";

const baseURL = import.meta.env.VITE_API_BASE_URL;

export const http = axios.create({
  baseURL,
  timeout: 20000
});

// attach access token
http.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let isRefreshing = false;
let pendingQueue = [];

function resolveQueue(error, token = null) {
  pendingQueue.forEach((p) => {
    if (error) p.reject(error);
    else p.resolve(token);
  });
  pendingQueue = [];
}

// refresh on 401 once
http.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    const status = err.response?.status;

    if (status !== 401 || original._retry) {
      return Promise.reject(err);
    }

    // no refresh token -> force logout
    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      clearSession();
      return Promise.reject(err);
    }

    // prevent infinite retry
    original._retry = true;

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingQueue.push({ resolve, reject });
      }).then((newToken) => {
        original.headers.Authorization = `Bearer ${newToken}`;
        return http(original);
      });
    }

    isRefreshing = true;

    try {
      const r = await axios.post(`${baseURL}/api/auth/refresh`, { refreshToken });
      const newAccessToken = r.data.accessToken;

      setSession({ accessToken: newAccessToken });
      resolveQueue(null, newAccessToken);

      original.headers.Authorization = `Bearer ${newAccessToken}`;
      return http(original);
    } catch (refreshErr) {
      resolveQueue(refreshErr, null);
      clearSession();
      return Promise.reject(refreshErr);
    } finally {
      isRefreshing = false;
    }
  }
);
