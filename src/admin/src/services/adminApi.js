import axios from 'axios';

const FALLBACK_PROD_API = 'https://foodhub-server-8m8i.onrender.com';

const resolveApiOrigin = () => {
    const isBrowserLocal =
        typeof window === 'undefined' ||
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1';

    const envUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '');
    if (envUrl && (isBrowserLocal || !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(envUrl))) {
        return envUrl;
    }

    return isBrowserLocal ? 'http://localhost:5000' : FALLBACK_PROD_API;
};

export const API_ORIGIN = resolveApiOrigin();

const adminApi = axios.create({
    baseURL: `${API_ORIGIN}/api/admin`,
});

adminApi.interceptors.request.use((config) => {
    const token = localStorage.getItem('foodhub_admin_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const getErrorMessage = (err, fallback = 'Request failed. Please check backend.') =>
    err?.response?.data?.message || err?.message || fallback;

export default adminApi;

