import axios from 'axios';

export const API_ORIGIN = import.meta.env.VITE_API_URL || 'http://localhost:5000';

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

