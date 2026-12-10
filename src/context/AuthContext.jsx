import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import AuthContext from './authContextInstance';

const USER_STORAGE_KEY = 'foodhub_customer_user';
const TOKEN_STORAGE_KEY = 'foodhub_customer_token';

function readStoredUser() {
    try {
        const raw = localStorage.getItem(USER_STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

function readStoredToken() {
    try {
        return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
    } catch {
        return '';
    }
}

function persistSession(userData, token) {
    try {
        if (userData && token) {
            localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
            localStorage.setItem(TOKEN_STORAGE_KEY, token);
        } else {
            localStorage.removeItem(USER_STORAGE_KEY);
            localStorage.removeItem(TOKEN_STORAGE_KEY);
        }
    } catch {
        // Ignore storage write failures in restricted browsing contexts
    }
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(readStoredUser);
    const [token, setToken] = useState(readStoredToken);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!token) return;
        let cancelled = false;

        api.get('/auth/profile', {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((res) => {
                if (cancelled || !res?.data) return;
                const nextUser = {
                    _id: res.data._id,
                    name: res.data.name,
                    email: res.data.email,
                    role: res.data.role,
                    address: res.data.address || '',
                };
                setUser(nextUser);
                persistSession(nextUser, token);
            })
            .catch((err) => {
                if (cancelled) return;
                if (err?.response?.status === 401) {
                    setUser(null);
                    setToken('');
                    persistSession(null, '');
                }
            });

        return () => {
            cancelled = true;
        };
    }, [token]);

    const login = useCallback(async ({ email, password }) => {
        setSubmitting(true);
        try {
            const { data } = await api.post('/auth/login', { email, password });
            const nextUser = {
                _id: data._id,
                name: data.name,
                email: data.email,
                role: data.role,
                address: data.address || '',
            };
            setUser(nextUser);
            setToken(data.token);
            persistSession(nextUser, data.token);
            if (nextUser.role === 'admin') {
                try {
                    localStorage.setItem('foodhub_admin_token', data.token);
                } catch {
                    // Ignore storage errors
                }
            }
            toast.success(`Welcome back, ${nextUser.name}!`);
            return { ok: true, user: nextUser, token: data.token };
        } catch (err) {
            const message = getErrorMessage(err, 'Invalid email or password.');
            toast.error(message);
            return { ok: false, message };
        } finally {
            setSubmitting(false);
        }
    }, []);

    const register = useCallback(async ({ name, email, password, address }) => {
        setSubmitting(true);
        try {
            const { data } = await api.post('/auth/register', {
                name,
                email,
                password,
                address,
            });
            const nextUser = {
                _id: data._id,
                name: data.name,
                email: data.email,
                role: data.role,
                address: data.address || '',
            };
            setUser(nextUser);
            setToken(data.token);
            persistSession(nextUser, data.token);
            toast.success(`Account created! Welcome, ${nextUser.name}.`);
            return { ok: true, user: nextUser };
        } catch (err) {
            const message = getErrorMessage(err, 'Unable to create account.');
            toast.error(message);
            return { ok: false, message };
        } finally {
            setSubmitting(false);
        }
    }, []);

    const logout = useCallback(() => {
        setUser(null);
        setToken('');
        persistSession(null, '');
        try {
            localStorage.removeItem('foodhub_admin_token');
        } catch {
            // Ignore storage errors
        }
        toast.success('Signed out successfully');
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                isAuthenticated: Boolean(user && token),
                submitting,
                login,
                register,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

