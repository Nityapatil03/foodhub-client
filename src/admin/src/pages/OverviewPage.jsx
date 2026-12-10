import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LoadingSkeleton, StatCard } from '../components/AdminUI';
import useAuth from '../hooks/useAuth';
import adminApi, { getErrorMessage } from '../services/adminApi';

export default function OverviewPage({ basePath = '' }) {
    const { socket } = useAuth();
    const [stats, setStats] = useState(null);
    const [recentReservations, setRecentReservations] = useState([]);
    const [slotOverview, setSlotOverview] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadOverview = useCallback(async () => {
        try {
            setError('');
            const [statsRes, resvRes, availRes] = await Promise.all([
                adminApi.get('/stats'),
                adminApi.get('/reservations'),
                adminApi.get('/seats/availability'),
            ]);
            setStats(statsRes.data);
            setRecentReservations(resvRes.data.slice(0, 6));
            setSlotOverview(availRes.data.slots || []);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadOverview();
    }, [loadOverview]);

    useEffect(() => {
        if (!socket) return;
        const refresh = () => loadOverview();
        socket.on('newReservation', refresh);
        socket.on('reservationUpdated', refresh);
        socket.on('availabilityUpdated', refresh);
        return () => {
            socket.off('newReservation', refresh);
            socket.off('reservationUpdated', refresh);
            socket.off('availabilityUpdated', refresh);
        };
    }, [socket, loadOverview]);

    if (loading) return <LoadingSkeleton rows={6} />;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold">Dashboard Overview</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Live MongoDB statistics for {stats?.today}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={loadOverview}
                    className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                    Refresh
                </button>
            </div>

            {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                    {error}
                </div>
            )}

            {stats && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                    <StatCard label="Total Reservations" value={stats.totalReservations} />
                    <StatCard label="Pending Reservations" value={stats.pendingReservations} accent="amber" />
                    <StatCard label="Approved Reservations" value={stats.approvedReservations} accent="emerald" />
                    <StatCard label="Rejected Reservations" value={stats.rejectedReservations} accent="rose" />
                    <StatCard
                        label="Available Seats (Today)"
                        value={stats.availableSeats}
                        sub={`of ${stats.totalSeatingCapacity} total capacity`}
                        accent="emerald"
                    />
                    <StatCard label="Occupied Seats (Today)" value={stats.occupiedSeats} accent="amber" />
                    <StatCard label="Total Customers" value={stats.totalCustomers} accent="blue" />
                    <StatCard label="Today's Reservations" value={stats.todaysReservations} />
                    <StatCard label="Upcoming Reservations" value={stats.upcomingReservations} accent="blue" />
                </div>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
                <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-base font-bold">Today&apos;s Slot Availability</h2>
                        <Link to={`${basePath}/seats`} className="text-xs font-semibold text-amber-600 hover:underline">
                            Manage Seats →
                        </Link>
                    </div>
                    <div className="space-y-3">
                        {slotOverview.map((slot) => (
                            <div
                                key={slot.timeSlotId}
                                className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-800 dark:bg-slate-800/50"
                            >
                                <span className="font-medium">{slot.timeSlotLabel}</span>
                                <span className="text-xs font-semibold">
                                    {slot.availableSeats} free / {slot.totalCapacity} total ({slot.reservedSeats} held)
                                </span>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-base font-bold">Recent Reservations</h2>
                        <Link to={`${basePath}/reservations`} className="text-xs font-semibold text-amber-600 hover:underline">
                            View All →
                        </Link>
                    </div>
                    {recentReservations.length === 0 ? (
                        <p className="text-sm text-slate-500">No reservations yet.</p>
                    ) : (
                        <div className="space-y-2.5">
                            {recentReservations.map((r) => (
                                <div
                                    key={r._id}
                                    className="flex items-center justify-between rounded-lg border border-slate-100 px-3.5 py-2.5 text-sm dark:border-slate-800"
                                >
                                    <div>
                                        <p className="font-semibold">{r.name}</p>
                                        <p className="text-xs text-slate-500">
                                            {r.date} • {r.timeSlot} • {r.guests} guests
                                        </p>
                                    </div>
                                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold dark:bg-slate-800">
                                        {r.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}

