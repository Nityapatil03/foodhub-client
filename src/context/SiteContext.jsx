import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { io } from 'socket.io-client';
import api, { API_ORIGIN } from '../services/api';
import SiteContext from './siteContextInstance';

function readInitialFavs() {
    try {
        const raw = localStorage.getItem('foodhub_favs');
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

export function SiteProvider({ children }) {
    const [siteData, setSiteData] = useState(null);
    const [foods, setFoods] = useState([]);
    const [favourites, setFavourites] = useState(readInitialFavs);
    const [loading, setLoading] = useState(true);
    const [socket, setSocket] = useState(null);

    useEffect(() => {
        localStorage.setItem('foodhub_favs', JSON.stringify(favourites));
    }, [favourites]);

    const toggleFavourite = useCallback((id, name) => {
        setFavourites((prev) => {
            const exists = prev.includes(id);
            if (exists) {
                toast(`${name || 'Dish'} removed from favourites`);
                return prev.filter((fid) => fid !== id);
            }
            toast.success(`${name || 'Dish'} saved to favourites`);
            return [...prev, id];
        });
    }, []);

    const refreshData = useCallback(async () => {
        const fetchWithRetry = async (retryCount = 0) => {
            try {
                const [siteRes, foodRes] = await Promise.allSettled([
                    api.get('/public/site'),
                    api.get('/food'),
                ]);
                if (siteRes.status === 'fulfilled') {
                    setSiteData(siteRes.value.data);
                } else if (retryCount < 2) {
                    setTimeout(() => {
                        fetchWithRetry(retryCount + 1);
                    }, 3000);
                }
                if (foodRes.status === 'fulfilled' && Array.isArray(foodRes.value.data)) {
                    setFoods(foodRes.value.data);
                }
            } finally {
                setLoading(false);
            }
        };
        await fetchWithRetry(0);
    }, []);

    useEffect(() => {
        refreshData();
        const client = io(API_ORIGIN, {
            transports: ['polling', 'websocket'],
            reconnectionAttempts: 5,
            reconnectionDelay: 3000,
        });
        setSocket(client);

        const handleCustomerMessage = (payload) => {
            refreshData();
            if (payload?.message) {
                const label = payload.name ? `${payload.name}: ` : '';
                toast.success(`${label}${payload.message}`, { duration: 6000 });
            }
        };

        client.on('siteUpdated', refreshData);
        client.on('foodAdded', refreshData);
        client.on('menuUpdated', refreshData);
        client.on('foodDeleted', refreshData);
        client.on('customerTableMessage', handleCustomerMessage);

        return () => client.disconnect();
    }, [refreshData]);

    return (
        <SiteContext.Provider
            value={{ siteData, foods, favourites, toggleFavourite, loading, refreshData, socket }}
        >
            {children}
        </SiteContext.Provider>
    );
}

