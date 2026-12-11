import { useEffect, useState } from 'react';
import {
    FiCalendar,
    FiChevronsLeft,
    FiChevronsRight,
    FiExternalLink,
    FiGrid,
    FiHome,
    FiImage,
    FiLayers,
    FiLogOut,
    FiMenu,
    FiMoon,
    FiSettings,
    FiStar,
    FiSun,
    FiUsers,
    FiX,
} from 'react-icons/fi';
import { MdRestaurantMenu } from 'react-icons/md';
import { NavLink, Outlet } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useTheme from '../hooks/useTheme';
import adminApi from '../services/adminApi';

const buildNavItems = (basePath = '') => [
    { to: basePath || '/', label: 'Overview', icon: FiHome, end: true },
    { to: `${basePath}/reservations`, label: 'Reservations', icon: FiCalendar },
    { to: `${basePath}/menu`, label: 'Menu', icon: MdRestaurantMenu },
    { to: `${basePath}/seats`, label: 'Seats & Tables', icon: FiGrid },
    { to: `${basePath}/customers`, label: 'Customers', icon: FiUsers },
    { to: `${basePath}/website`, label: 'Website Content', icon: FiSettings },
    { to: `${basePath}/services`, label: 'Services', icon: FiLayers },
    { to: `${basePath}/gallery`, label: 'Gallery', icon: FiImage },
    { to: `${basePath}/reviews`, label: 'Reviews', icon: FiStar },
];

const normalizeWebsiteUrl = (url, fallback = 'http://localhost:5173') => {
    const trimmed = typeof url === 'string' ? url.trim() : '';
    if (!trimmed) return fallback;
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `http://${trimmed}`;
};

export default function AdminLayout({ basePath = '' }) {
    const { admin, logout } = useAuth();
    const { dark, toggleTheme } = useTheme();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(() =>
        typeof window !== 'undefined' ? window.innerWidth >= 768 && window.innerWidth < 1024 : false
    );
    const defaultPublicUrl = basePath ? '/' : 'http://localhost:5173';
    const [publicUrl, setPublicUrl] = useState(() =>
        basePath
            ? '/'
            : normalizeWebsiteUrl(import.meta.env.VITE_PUBLIC_SITE_URL, defaultPublicUrl)
    );
    const navItems = buildNavItems(basePath);

    useEffect(() => {
        let active = true;
        adminApi
            .get('/settings')
            .then(({ data }) => {
                if (active && data?.publicWebsiteUrl) {
                    const url = data.publicWebsiteUrl.trim();
                    if (basePath && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/i.test(url)) {
                        return;
                    }
                    setPublicUrl(normalizeWebsiteUrl(url, defaultPublicUrl));
                }
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, [basePath, defaultPublicUrl]);

    const adminInitial = admin?.name ? admin.name.charAt(0).toUpperCase() : 'A';

    return (
        <div className="flex min-h-screen w-full overflow-x-clip bg-slate-50 text-slate-900 dark:bg-[#0F172A] dark:text-white md:h-screen md:overflow-hidden">
            {/* Mobile drawer backdrop */}
            {sidebarOpen && (
                <div
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-30 bg-black/60 backdrop-blur-[1px] md:hidden"
                />
            )}

            {/* Fixed-width Sidebar: 250px expanded, 75px collapsed on tablet/desktop; slide-in drawer on mobile */}
            <aside
                aria-label="Admin Navigation"
                className={`fixed inset-y-0 left-0 z-40 flex h-screen shrink-0 flex-col overflow-hidden border-r border-[#273449] bg-[#111827] text-white transition-[width,transform] duration-200 md:static md:h-full md:translate-x-0 ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                } ${collapsed ? 'w-[250px] md:w-[75px]' : 'w-[250px]'}`}
            >
                {/* TOP: Logo + Subtitle + Collapse/Expand */}
                <div
                    className={`flex h-16 shrink-0 items-center border-b border-[#273449] ${
                        collapsed ? 'justify-between px-4 md:justify-center md:px-2' : 'justify-between px-4'
                    }`}
                >
                    <div className={`flex min-w-0 items-center gap-3 ${collapsed ? 'md:hidden' : ''}`}>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F97316] text-sm font-extrabold text-white shadow-md shadow-orange-500/25">
                            FH
                        </span>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-extrabold tracking-tight text-white">
                                FoodHub Admin
                            </p>
                            <p className="truncate text-[11px] font-medium text-[#94A3B8]">
                                Restaurant Management
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                        onClick={() => setCollapsed((c) => !c)}
                        className="hidden shrink-0 items-center justify-center rounded-lg border border-[#273449] bg-[#0F172A]/60 p-1.5 text-[#94A3B8] transition hover:border-[#F97316] hover:text-white md:inline-flex"
                    >
                        {collapsed ? <FiChevronsRight size={16} /> : <FiChevronsLeft size={16} />}
                    </button>

                    <button
                        type="button"
                        aria-label="Close navigation menu"
                        onClick={() => setSidebarOpen(false)}
                        className="rounded-lg border border-[#273449] p-1.5 text-[#94A3B8] hover:text-white md:hidden"
                    >
                        <FiX size={18} />
                    </button>
                </div>

                {/* NAVIGATION */}
                <nav className="flex-1 space-y-1.5 overflow-y-auto overflow-x-hidden px-3 py-4">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                end={item.end}
                                title={collapsed ? item.label : undefined}
                                onClick={() => setSidebarOpen(false)}
                                className={({ isActive }) =>
                                    `flex min-h-[46px] w-full items-center rounded-xl text-sm font-medium transition-all duration-150 ${
                                        collapsed ? 'gap-3 px-3.5 md:justify-center md:px-0' : 'gap-3 px-3.5'
                                    } ${
                                        isActive
                                            ? 'bg-[#F97316] font-semibold text-white shadow-md shadow-orange-500/25'
                                            : 'text-[#94A3B8] hover:bg-[#1E293B] hover:text-white'
                                    }`
                                }
                            >
                                <Icon size={18} className="shrink-0" />
                                <span className={`truncate whitespace-nowrap ${collapsed ? 'md:hidden' : ''}`}>
                                    {item.label}
                                </span>
                            </NavLink>
                        );
                    })}
                </nav>

                {/* BOTTOM: Preview Website + Admin Profile / Logout */}
                <div className="shrink-0 space-y-2.5 border-t border-[#273449] p-3">
                    <a
                        href={publicUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={collapsed ? 'Preview Website' : undefined}
                        className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#F97316] text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 ${
                            collapsed ? 'px-3 md:px-0' : 'px-3'
                        }`}
                    >
                        <FiExternalLink size={16} className="shrink-0" />
                        <span className={`truncate whitespace-nowrap ${collapsed ? 'md:hidden' : ''}`}>
                            Preview Website
                        </span>
                    </a>

                    <div
                        className={`flex items-center rounded-xl border border-[#273449] bg-[#0F172A]/70 p-2 ${
                            collapsed ? 'justify-between md:flex-col md:gap-2' : 'justify-between gap-2'
                        }`}
                    >
                        <div className="flex min-w-0 items-center gap-2.5">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1E293B] text-xs font-bold text-[#F97316]">
                                {adminInitial}
                            </span>
                            <div className={`min-w-0 ${collapsed ? 'md:hidden' : ''}`}>
                                <p className="truncate text-xs font-semibold text-white">
                                    {admin?.name || 'Admin'}
                                </p>
                                <p className="truncate text-[10px] uppercase tracking-wider text-[#94A3B8]">
                                    {admin?.role || 'Administrator'}
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={logout}
                            title="Logout"
                            aria-label="Logout"
                            className="shrink-0 rounded-lg p-1.5 text-[#94A3B8] transition hover:bg-rose-500/15 hover:text-rose-400"
                        >
                            <FiLogOut size={15} />
                        </button>
                    </div>
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <div className="flex min-w-0 flex-1 flex-col md:h-full md:overflow-y-auto">
                <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur dark:border-[#273449] dark:bg-[#111827]/95 sm:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            aria-label="Open navigation menu"
                            onClick={() => setSidebarOpen(true)}
                            className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 dark:border-[#273449] dark:text-slate-200 dark:hover:bg-[#1E293B] md:hidden"
                        >
                            <FiMenu size={18} />
                        </button>
                        <span className="truncate text-sm font-medium text-slate-600 dark:text-[#94A3B8]">
                            Signed in as{' '}
                            <strong className="text-slate-900 dark:text-white">{admin?.name}</strong>
                        </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                        <a
                            href={publicUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hidden items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:border-[#273449] dark:text-slate-200 dark:hover:bg-[#1E293B] sm:inline-flex"
                        >
                            <FiExternalLink size={14} /> Preview Website
                        </a>
                        <button
                            type="button"
                            aria-label="Toggle Theme"
                            onClick={toggleTheme}
                            className="rounded-lg border border-slate-300 p-2 hover:bg-slate-100 dark:border-[#273449] dark:text-slate-200 dark:hover:bg-[#1E293B]"
                        >
                            {dark ? <FiSun size={16} /> : <FiMoon size={16} />}
                        </button>
                        <button
                            type="button"
                            onClick={logout}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
                        >
                            <FiLogOut size={14} /> Logout
                        </button>
                    </div>
                </header>

                <main className="min-w-0 flex-1 p-4 sm:p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
