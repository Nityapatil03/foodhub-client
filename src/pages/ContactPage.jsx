import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import useSite from '../hooks/useSite';

export default function ContactPage() {
    const { siteData } = useSite();
    const settings = siteData?.settings;

    return (
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
            <div className="text-center">
                <span className="text-xs font-extrabold uppercase tracking-[0.25em] text-orange-600">
                    GET IN TOUCH
                </span>
                <h1 className="mt-2 text-3xl font-extrabold text-neutral-900 sm:text-4xl">
                    Contact {settings?.websiteName || 'FoodHub'}
                </h1>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2">
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
                    <MapPin className="text-orange-500" size={22} />
                    <h2 className="mt-3 font-bold text-neutral-900">Address</h2>
                    <p className="mt-1 text-sm text-neutral-600">
                        {settings?.address || '42 MG Road, Camp, Pune 411001'}
                    </p>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
                    <Phone className="text-orange-500" size={22} />
                    <h2 className="mt-3 font-bold text-neutral-900">Phone</h2>
                    <p className="mt-1 text-sm text-neutral-600">
                        {settings?.contactPhone || '+91 98765 43210'}
                    </p>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
                    <Mail className="text-orange-500" size={22} />
                    <h2 className="mt-3 font-bold text-neutral-900">Email</h2>
                    <p className="mt-1 text-sm text-neutral-600">
                        {settings?.contactEmail || 'reservations@foodhub.com'}
                    </p>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
                    <Clock className="text-orange-500" size={22} />
                    <h2 className="mt-3 font-bold text-neutral-900">Business Timings</h2>
                    <p className="mt-1 text-sm text-neutral-600">
                        {settings?.businessTimings || 'Mon - Sun: 11:00 AM - 11:30 PM'}
                    </p>
                </div>
            </div>

            <div className="mt-10 text-center">
                <Link
                    to="/reservations"
                    className="inline-block rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white hover:bg-orange-600"
                >
                    Book a Table Online
                </Link>
            </div>
        </div>
    );
}

