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
    const [menuCategories, setMenuCategories] = useState([]);
    const [menuError, setMenuError] = useState('');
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
                const [siteRes, menuRes, catRes] = await Promise.allSettled([
                    api.get('/public/site'),
                    api.get('/menu'),
                    api.get('/categories'),
                ]);
                if (siteRes.status === 'fulfilled') {
                    setSiteData(siteRes.value.data);
                } else if (retryCount < 2) {
                    setTimeout(() => {
                        fetchWithRetry(retryCount + 1);
                    }, 3000);
                }
                if (menuRes.status === 'fulfilled' && Array.isArray(menuRes.value.data)) {
                    setFoods(menuRes.value.data);
                    setMenuError('');
                } else if (menuRes.status === 'rejected') {
                    setMenuError(
                        menuRes.reason?.response?.data?.message ||
                            'Unable to load menu items right now. Please try again.'
                    );
                }
                if (catRes.status === 'fulfilled' && Array.isArray(catRes.value.data)) {
                    setMenuCategories(catRes.value.data);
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
        client.on('menuChanged', refreshData);
        client.on('categoryUpdated', refreshData);
        client.on('customerTableMessage', handleCustomerMessage);

        return () => client.disconnect();
    }, [refreshData]);

    return (
        <SiteContext.Provider
            value={{
                siteData,
                foods,
                menuCategories,
                menuError,
                favourites,
                toggleFavourite,
                loading,
                refreshData,
                socket,
            }}
        >
            {children}
        </SiteContext.Provider>
    );
}

