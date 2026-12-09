import { Clock, Mail, MapPin, Phone, UtensilsCrossed } from 'lucide-react';
import { Link } from 'react-router-dom';
import useSite from '../../../hooks/useSite';

export default function Footer() {
    const { siteData } = useSite();
    const settings = siteData?.settings;
    const websiteName = settings?.websiteName || 'FoodHub';

    return (
        <footer className="bg-neutral-950 text-neutral-300 border-t border-neutral-800">
            <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
                <div>
                    <Link to="/" className="flex items-center gap-2.5 text-xl font-extrabold text-white">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500 text-white">
                            <UtensilsCrossed size={18} />
                        </span>
                        <span>{websiteName}</span>
                    </Link>
                    <p className="mt-4 text-sm leading-relaxed text-neutral-400">
                        {settings?.heroSubtitle ||
                            'Crafting memorable dining experiences with fresh ingredients, signature flavours, and seamless table reservations.'}
                    </p>
                </div>

                <div>
                    <h4 className="text-sm font-bold uppercase tracking-wider text-white">Explore</h4>
                    <ul className="mt-4 space-y-2.5 text-sm">
                        <li><Link to="/" className="hover:text-orange-400 transition">Home</Link></li>
                        <li><Link to="/menu" className="hover:text-orange-400 transition">Our Menu</Link></li>
                        <li><Link to="/reservations" className="hover:text-orange-400 transition">Table Reservations</Link></li>
                        <li><Link to="/about" className="hover:text-orange-400 transition">About Us</Link></li>
                        <li><Link to="/contact" className="hover:text-orange-400 transition">Contact Us</Link></li>
                    </ul>
                </div>

                <div>
                    <h4 className="text-sm font-bold uppercase tracking-wider text-white">Opening Hours</h4>
                    <div className="mt-4 space-y-2.5 text-sm text-neutral-400">
                        <p className="flex items-start gap-2.5">
                            <Clock size={16} className="mt-0.5 shrink-0 text-orange-400" />
                            <span>{settings?.businessTimings || 'Mon - Sun: 11:00 AM - 11:30 PM'}</span>
                        </p>
                        <p className="text-xs text-neutral-500">
                            Lunch: 12:00 PM – 3:30 PM
                            <br />
                            Dinner: 6:30 PM – 11:30 PM
                        </p>
                    </div>
                </div>

                <div>
                    <h4 className="text-sm font-bold uppercase tracking-wider text-white">Contact Info</h4>
                    <div className="mt-4 space-y-3 text-sm text-neutral-400">
                        <p className="flex items-start gap-2.5">
                            <MapPin size={16} className="mt-0.5 shrink-0 text-orange-400" />
                            <span>{settings?.address || '42 MG Road, Camp, Pune 411001'}</span>
                        </p>
                        <p className="flex items-center gap-2.5">
                            <Phone size={16} className="shrink-0 text-orange-400" />
                            <span>{settings?.contactPhone || '+91 98765 43210'}</span>
                        </p>
                        <p className="flex items-center gap-2.5">
                            <Mail size={16} className="shrink-0 text-orange-400" />
                            <span>{settings?.contactEmail || 'reservations@foodhub.com'}</span>
                        </p>
                    </div>
                </div>
            </div>

            <div className="border-t border-neutral-800/80 py-5 text-center text-xs text-neutral-500">
                © 2026 {websiteName}. Crafted for Fine Dining & Effortless Reservations.
            </div>
        </footer>
    );
}

