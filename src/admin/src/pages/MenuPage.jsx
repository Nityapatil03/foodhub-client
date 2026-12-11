import { useCallback, useEffect, useState } from 'react';
import { LoadingSkeleton, StatCard, Toast } from '../components/AdminUI';
import MenuCategoriesTab from '../components/MenuCategoriesTab';
import MenuItemsTab from '../components/MenuItemsTab';
import { categoryApi, getErrorMessage, menuApi } from '../services/adminApi';

const INITIAL_STATS = {
    totalDishes: 0,
    availableDishes: 0,
    unavailableDishes: 0,
    totalCategories: 0,
    featuredDishes: 0,
};

export default function MenuPage() {
    const [activeSection, setActiveSection] = useState('items');
    const [stats, setStats] = useState(INITIAL_STATS);
    const [categories, setCategories] = useState([]);
    const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('All');
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);

    const loadDashboardMeta = useCallback(async () => {
        try {
            const [catRes, menuRes] = await Promise.all([
                categoryApi.get('/', { params: { includeInactive: true } }),
                menuApi.get('/admin', { params: { page: 1, limit: 1 } }),
            ]);
            setCategories(Array.isArray(catRes.data) ? catRes.data : []);
            setStats(menuRes.data?.stats || INITIAL_STATS);
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadDashboardMeta();
    }, [loadDashboardMeta]);

    const handleViewCategoryItems = (categoryName) => {
        setSelectedCategoryFilter(categoryName);
        setActiveSection('items');
    };

    if (loading) return <LoadingSkeleton rows={6} />;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold">Menu Management</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Manage dishes, food images, categories, prices, and live availability on the{' '}
                        <code>/menu</code> page.
                    </p>
                </div>

                <div
                    role="tablist"
                    aria-label="Menu sections"
                    className="inline-flex gap-1.5 rounded-xl border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeSection === 'items'}
                        onClick={() => setActiveSection('items')}
                        className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                            activeSection === 'items'
                                ? 'bg-[#F97316] text-white shadow-sm'
                                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                    >
                        Menu Items
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeSection === 'categories'}
                        onClick={() => setActiveSection('categories')}
                        className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                            activeSection === 'categories'
                                ? 'bg-[#F97316] text-white shadow-sm'
                                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                    >
                        Categories ({categories.length})
                    </button>
                </div>
            </div>

            {/* Menu Dashboard Statistics from MongoDB */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <StatCard label="Total Dishes" value={stats.totalDishes} accent="slate" />
                <StatCard label="Available Dishes" value={stats.availableDishes} accent="emerald" />
                <StatCard label="Unavailable Dishes" value={stats.unavailableDishes} accent="rose" />
                <StatCard label="Total Categories" value={stats.totalCategories} accent="amber" />
                <StatCard label="Featured Dishes" value={stats.featuredDishes} accent="blue" />
            </div>

            {activeSection === 'items' ? (
                <MenuItemsTab
                    categories={categories}
                    initialCategoryFilter={selectedCategoryFilter}
                    onDataChanged={loadDashboardMeta}
                    onToast={setToast}
                />
            ) : (
                <MenuCategoriesTab
                    categories={categories}
                    onRefresh={loadDashboardMeta}
                    onViewCategoryItems={handleViewCategoryItems}
                    onToast={setToast}
                />
            )}

            <Toast toast={toast} onClose={() => setToast(null)} />
        </div>
    );
}

