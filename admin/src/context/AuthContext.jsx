import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import adminApi, { API_ORIGIN } from '../services/adminApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [admin, setAdmin] = useState(null);
    const [checking, setChecking] = useState(Boolean(localStorage.getItem('foodhub_admin_token')));
    const [socket, setSocket] = useState(null);

    const logout = useCallback(async () => {
        try {
            if (localStorage.getItem('foodhub_admin_token')) {
                await adminApi.post('/auth/logout').catch(() => {});
            }
        } finally {
            localStorage.removeItem('foodhub_admin_token');
            setAdmin(null);
        }
    }, []);

    useEffect(() => {
        const token = localStorage.getItem('foodhub_admin_token');
        if (!token) return;

        let active = true;
        adminApi
            .get('/auth/me')
            .then(({ data }) => {
                if (active) setAdmin(data);
            })
            .catch(() => {
                localStorage.removeItem('foodhub_admin_token');
                if (active) setAdmin(null);
            })
            .finally(() => {
                if (active) setChecking(false);
            });

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!admin) return;
        const client = io(API_ORIGIN, {
            transports: ['polling', 'websocket'],
            reconnectionAttempts: 5,
            reconnectionDelay: 3000,
        });
        setSocket(client);
        return () => {
            client.disconnect();
            setSocket(null);
        };
    }, [admin]);

    const login = async (email, password) => {
        const { data } = await adminApi.post('/auth/login', { email, password });
        localStorage.setItem('foodhub_admin_token', data.token);
        setAdmin({ _id: data._id, name: data.name, email: data.email, role: data.role });
        return data;
    };

    return (
        <AuthContext.Provider value={{ admin, checking, login, logout, socket }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuthContext() {
    return useContext(AuthContext);
}

