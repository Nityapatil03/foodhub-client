import { ArrowRight, CalendarDays, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import useSite from '../../../hooks/useSite';
import useScrollReveal from '../../../utils/useScrollReveal';

export default function ReservationSection() {
    const { siteData } = useSite();
    const [ref, visible] = useScrollReveal();
    const settings = siteData?.settings;
    const totalSeats = siteData?.availableSeatsCount ?? settings?.totalSeatingCapacity ?? 50;

    return (
        <section
            ref={ref}
            className={`reveal-section mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 ${visible ? 'reveal-visible' : ''}`}
        >
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-neutral-950 via-neutral-900 to-orange-950 px-6 py-16 text-center text-white shadow-2xl sm:px-12">
                <div className="mx-auto max-w-2xl">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-500/20 text-orange-400">
                        <CalendarDays size={32} />
                    </div>

                    <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-orange-500/40 bg-orange-500/15 px-4 py-1 text-xs font-bold uppercase tracking-widest text-orange-300">
                        <Users size={14} /> {totalSeats} Luxury Seats Across Indoor, Window & VIP Zones
                    </span>

                    <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                        Your Table Is Waiting For You.
                    </h2>

                    <p className="mt-4 text-sm leading-relaxed text-neutral-300 sm:text-base">
                        Check real-time seat availability for your preferred time slot and submit your
                        reservation request in under 30 seconds — no login required.
                    </p>

                    <div className="mt-8 flex flex-wrap justify-center gap-4">
                        <Link
                            to="/reservations"
                            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/30 transition hover:-translate-y-0.5 hover:bg-orange-600"
                        >
                            Reserve Your Table <ArrowRight size={18} />
                        </Link>
                        <Link
                            to="/reservations?tab=track"
                            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
                        >
                            Track Booking Status
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
