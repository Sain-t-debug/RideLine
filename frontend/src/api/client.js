/**
 * Axios API Client Configuration
 * Sets credentials for httpOnly cookies and attaches Authorization Bearer header
 * as dual fallback for cross-site browser cookie restrictions.
 */

import axios from 'axios';

const getBaseURL = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (!envUrl) return '/api';

  // Strip trailing slashes and ensure /api path is present
  const cleaned = envUrl.trim().replace(/\/+$/, '');
  return cleaned.endsWith('/api') ? cleaned : `${cleaned}/api`;
};

const api = axios.create({
  baseURL: getBaseURL(),
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest'
  }
});

// Request interceptor: attach per-tab Bearer token from sessionStorage
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      config.headers['X-Auth-Tab'] = 'active';
    } else {
      delete config.headers.Authorization;
      config.headers['X-Auth-Tab'] = 'none';
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor to automatically handle token refreshing on 401 responses
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Avoid infinite loops on auth endpoints
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/register') &&
      !originalRequest.url?.includes('/auth/refresh')
    ) {
      const hasStoredToken =
        !!sessionStorage.getItem('accessToken') || !!sessionStorage.getItem('refreshToken');

      // If /auth/me fails on initial load with no token, user is simply a visitor
      if (originalRequest.url?.includes('/auth/me') && !hasStoredToken) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (token) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              originalRequest.headers['X-Auth-Tab'] = 'active';
            }
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const storedRefreshToken = sessionStorage.getItem('refreshToken');
        const refreshRes = await api.post('/auth/refresh', {
          refreshToken: storedRefreshToken || undefined
        });

        const newAccessToken = refreshRes.data?.accessToken;
        if (newAccessToken) {
          sessionStorage.setItem('accessToken', newAccessToken);
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          originalRequest.headers['X-Auth-Tab'] = 'active';
        }

        processQueue(null, newAccessToken);
        return api(originalRequest);
      } catch (refreshErr) {
        processQueue(refreshErr, null);

        // Clear invalid tokens from this tab's session storage
        sessionStorage.removeItem('accessToken');
        sessionStorage.removeItem('refreshToken');
        sessionStorage.removeItem('user');

        // Provide a friendly user-facing error message instead of raw server message
        if (refreshErr.response?.data) {
          refreshErr.response.data.message = 'Your session has expired. Please sign in again.';
        }

        // Notify AuthContext and route components
        window.dispatchEvent(new CustomEvent('auth:session-expired'));

        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
