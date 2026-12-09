import { useState } from 'react';
import { CalendarDays, Menu, UtensilsCrossed, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import useSite from '../../../hooks/useSite';

const NAV_LINKS = [
    { to: '/', label: 'Home' },
    { to: '/about', label: 'About' },
    { to: '/menu', label: 'Menu' },
    { to: '/reservations', label: 'Reservations' },
    { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const { siteData } = useSite();

    const settings = siteData?.settings;
    const websiteName = settings?.websiteName || 'FoodHub';

    return (
        <header className="sticky top-0 z-50 border-b border-neutral-800 bg-neutral-950/95 text-white backdrop-blur-md">

            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
                <Link to="/" className="flex items-center gap-3 text-xl font-extrabold tracking-tight text-white">
                    {settings?.logoUrl ? (
                        <img
                            src={settings.logoUrl}
                            alt={websiteName}
                            className="h-10 w-10 rounded-xl object-cover ring-2 ring-orange-500/60"
                        />
                    ) : (
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-white shadow-lg shadow-orange-500/30">
                            <UtensilsCrossed size={20} />
                        </span>
                    )}
                    <span>{websiteName}</span>
                </Link>

                <nav className="hidden items-center gap-7 text-sm font-medium text-neutral-300 md:flex">
                    {NAV_LINKS.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.to === '/'}
                            className={({ isActive }) =>
                                isActive
                                    ? 'font-semibold text-orange-400'
                                    : 'transition-colors hover:text-orange-400'
                            }
                        >
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="hidden items-center gap-3 md:flex">
                    <Link
                        to="/reservations"
                        className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition hover:-translate-y-0.5 hover:bg-orange-600"
                    >
                        <CalendarDays size={16} />
                        <span>Book a Table</span>
                    </Link>
                </div>

                <div className="flex items-center gap-2 md:hidden">
                    <button
                        type="button"
                        aria-label="Toggle Menu"
                        onClick={() => setMobileOpen((prev) => !prev)}
                        className="rounded-lg border border-neutral-700 p-2 text-neutral-100"
                    >
                        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
            </div>

            {mobileOpen && (
                <div className="border-t border-neutral-800 bg-neutral-950 px-4 py-4 md:hidden">
                    <nav className="flex flex-col gap-2 text-sm font-medium text-neutral-200">
                        {NAV_LINKS.map((item) => (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                end={item.to === '/'}
                                onClick={() => setMobileOpen(false)}
                                className={({ isActive }) =>
                                    `rounded-lg px-3 py-2.5 ${isActive
                                        ? 'bg-orange-500/15 font-semibold text-orange-400'
                                        : 'hover:bg-neutral-900'
                                    }`
                                }
                            >
                                {item.label}
                            </NavLink>
                        ))}
                        <Link
                            to="/reservations"
                            onClick={() => setMobileOpen(false)}
                            className="mt-2 rounded-xl bg-orange-500 py-2.5 text-center text-sm font-bold text-white"
                        >
                            Book a Table
                        </Link>
                    </nav>
                </div>
            )}
        </header>
    );
}
