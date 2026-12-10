import {
    Armchair,
    ArrowRight,
    CalendarDays,
    CheckCircle2,
    Clock,
    Sparkles,
    Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import useSite from '../../../hooks/useSite';
import useScrollReveal from '../../../utils/useScrollReveal';

export default function ReservationSection() {
    const { siteData } = useSite();
    const [ref, visible] = useScrollReveal();
    const settings = siteData?.settings;
    const totalSeats = siteData?.availableSeatsCount ?? settings?.totalSeatingCapacity ?? 50;
    const timeSlots = siteData?.timeSlots || [];
    const seatingCategories = siteData?.seatingCategories || [];
    const timings = settings?.businessTimings || '11:00 AM - 11:30 PM';

    const previewZones =
        seatingCategories.length > 0
            ? seatingCategories.slice(0, 4)
            : [
                  { category: 'Window', capacity: 8 },
                  { category: 'Indoor', capacity: 14 },
                  { category: 'Outdoor', capacity: 10 },
                  { category: 'VIP', capacity: 8 },
              ];

    return (
        <section
            ref={ref}
            className={`reveal-section mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 ${visible ? 'reveal-visible' : ''}`}
        >
            <div className="relative overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-950 p-7 text-white shadow-2xl sm:p-10 lg:p-12">
                {/* Ambient orange accents */}
                <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-orange-500/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-orange-500/10 blur-3xl" />

                <div className="relative grid items-center gap-10 lg:grid-cols-12">
                    {/* Left Content */}
                    <div className="text-left lg:col-span-7">
                        <span className="inline-flex items-center gap-2 rounded-full border border-orange-500/40 bg-orange-500/15 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-widest text-orange-300">
                            <span className="h-2 w-2 animate-pulse rounded-full bg-orange-400" />
                            <span>Live Table Selection • {totalSeats} Luxury Seats</span>
                        </span>

                        <h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                            Your Table Is Waiting.{' '}
                            <span className="block text-orange-400 sm:mt-1">Reserve in Seconds.</span>
                        </h2>

                        <p className="mt-4 max-w-xl text-sm leading-relaxed text-neutral-300 sm:text-base">
                            Explore our interactive floor plan, pick your favourite Indoor, Window,
                            Outdoor, or VIP table, and get instant booking confirmation — no login
                            required.
                        </p>

                        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-neutral-300 sm:text-sm">
                            <span className="inline-flex items-center gap-2">
                                <CheckCircle2 size={16} className="text-orange-400" />
                                Real-time table availability
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <Clock size={16} className="text-orange-400" />
                                {timings}
                            </span>
                        </div>

                        <div className="mt-8 flex flex-wrap items-center gap-3.5">
                            <Link
                                to="/reservations"
                                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/30 transition hover:-translate-y-0.5 hover:bg-orange-600"
                            >
                                <CalendarDays size={17} />
                                <span>Reserve Your Table</span>
                                <ArrowRight size={17} />
                            </Link>
                            <Link
                                to="/reservations?tab=track"
                                className="inline-flex items-center gap-2 rounded-xl border border-neutral-700 bg-white/5 px-5 py-3.5 text-sm font-semibold text-neutral-100 transition hover:border-orange-400/60 hover:bg-white/10"
                            >
                                Track or Modify Booking
                            </Link>
                        </div>
                    </div>

                    {/* Right Live Seating Preview Card */}
                    <div className="lg:col-span-5">
                        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/90 p-6 backdrop-blur-md">
                            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
                                <div className="flex items-center gap-3">
                                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/20 text-orange-400">
                                        <Armchair size={20} />
                                    </span>
                                    <div>
                                        <p className="text-sm font-bold text-white">Dining Zones</p>
                                        <p className="text-xs text-neutral-400">
                                            {timeSlots.length > 0
                                                ? `${timeSlots.length} active dining slots today`
                                                : 'BookMyShow-style live floor plan'}
                                        </p>
                                    </div>
                                </div>
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-400">
                                    <Sparkles size={12} /> Open
                                </span>
                            </div>

                            <div className="mt-4 grid grid-cols-2 gap-3">
                                {previewZones.map((zone) => (
                                    <div
                                        key={zone.category}
                                        className="rounded-xl border border-neutral-800 bg-neutral-950/70 px-3.5 py-3 transition hover:border-orange-500/40"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-white">
                                                {zone.category}
                                            </span>
                                            <Users size={13} className="text-orange-400" />
                                        </div>
                                        <p className="mt-1 text-xs font-medium text-neutral-400">
                                            {zone.capacity} Seats
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-800/80 bg-neutral-950/60 px-3.5 py-2.5 text-[11px] text-neutral-300">
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="h-2 w-2 rounded-full bg-emerald-400" /> Available
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="h-2 w-2 rounded-full bg-orange-400" /> Selected
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="h-2 w-2 rounded-full bg-rose-500" /> Booked
                                </span>
                            </div>

                            <Link
                                to="/reservations"
                                className="mt-4 flex items-center justify-center gap-1.5 text-xs font-bold text-orange-400 transition hover:text-orange-300"
                            >
                                <span>Choose Your Exact Table on Floor Plan</span>
                                <ArrowRight size={14} />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
