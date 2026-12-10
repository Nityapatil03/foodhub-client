import {
    Armchair,
    ArrowRight,
    CalendarDays,
    CheckCircle2,
    Clock,
    Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import useSite from '../../../hooks/useSite';
import useScrollReveal from '../../../utils/useScrollReveal';

const FALLBACK_DINING_IMAGE =
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000';

export default function ReservationSection() {
    const { siteData } = useSite();
    const [ref, visible] = useScrollReveal();
    const settings = siteData?.settings;
    const totalSeats = siteData?.availableSeatsCount ?? settings?.totalSeatingCapacity ?? 50;
    const timeSlotCount = siteData?.timeSlots?.length || 0;
    const timings = settings?.businessTimings || 'Mon - Sun: 11:00 AM - 11:30 PM';
    const bannerImage = settings?.bannerImages?.[0]?.url || FALLBACK_DINING_IMAGE;

    return (
        <section
            ref={ref}
            className={`reveal-section mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 ${visible ? 'reveal-visible' : ''}`}
        >
            <div className="overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-xl shadow-neutral-900/5">
                <div className="grid items-stretch lg:grid-cols-12">
                    {/* Left Content Column */}
                    <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-6 lg:p-12">
                        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-orange-700">
                            <Users size={14} className="text-orange-500" />
                            <span>{totalSeats} Seats Ready • Instant Booking</span>
                        </span>

                        <h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-neutral-950 sm:text-4xl">
                            Your Table Is Waiting.{' '}
                            <span className="block text-orange-500">Reserve in Seconds.</span>
                        </h2>

                        <p className="mt-4 text-sm leading-relaxed text-neutral-600 sm:text-base">
                            Browse our interactive restaurant floor plan, choose your preferred Indoor,
                            Window, Outdoor, or VIP table, and get confirmed in under 30 seconds — no
                            login required.
                        </p>

                        <div className="mt-6 grid gap-3 rounded-2xl border border-neutral-100 bg-[#faf6f0] p-4 sm:grid-cols-2">
                            <div className="flex items-center gap-2.5 text-xs font-semibold text-neutral-800 sm:text-sm">
                                <CheckCircle2 size={17} className="shrink-0 text-orange-500" />
                                <span>Live table floor plan</span>
                            </div>
                            <div className="flex items-center gap-2.5 text-xs font-semibold text-neutral-800 sm:text-sm">
                                <Clock size={17} className="shrink-0 text-orange-500" />
                                <span>{timings}</span>
                            </div>
                        </div>

                        <div className="mt-8 flex flex-wrap items-center gap-3.5">
                            <Link
                                to="/reservations"
                                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition hover:-translate-y-0.5 hover:bg-orange-600"
                            >
                                <CalendarDays size={17} />
                                <span>Reserve Your Table</span>
                                <ArrowRight size={17} />
                            </Link>
                            <Link
                                to="/reservations?tab=track"
                                className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 bg-white px-5 py-3.5 text-sm font-bold text-neutral-900 transition hover:border-orange-500 hover:text-orange-600"
                            >
                                Track Booking Status
                            </Link>
                        </div>
                    </div>

                    {/* Right Restaurant Photo Column */}
                    <div className="relative min-h-[300px] overflow-hidden bg-neutral-100 lg:col-span-6 lg:min-h-[440px]">
                        <img
                            src={bannerImage}
                            alt="FoodHub restaurant dining tables"
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-700 hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-neutral-950/60 via-neutral-950/10 to-transparent" />

                        <div className="absolute right-5 bottom-5 left-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/20 bg-white/95 p-4 text-neutral-950 shadow-lg backdrop-blur-md">
                            <div className="flex items-center gap-3">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-500 text-white">
                                    <Armchair size={20} />
                                </span>
                                <div>
                                    <p className="text-sm font-extrabold text-neutral-950">
                                        {totalSeats} Seats • Indoor, Window &amp; VIP
                                    </p>
                                    <p className="text-xs text-neutral-600">
                                        {timeSlotCount > 0
                                            ? `${timeSlotCount} daily time slots available`
                                            : 'Pick your exact table before you arrive'}
                                    </p>
                                </div>
                            </div>
                            <Link
                                to="/reservations"
                                className="inline-flex items-center gap-1 rounded-lg bg-neutral-950 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-orange-500"
                            >
                                <span>Select Table</span>
                                <ArrowRight size={13} />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
