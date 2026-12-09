import { useCallback, useEffect, useState } from 'react';
import { ConfirmDialog, LoadingSkeleton, Toast } from '../components/AdminUI';
import useAuth from '../hooks/useAuth';
import adminApi, { getErrorMessage } from '../services/adminApi';
import { RESERVATION_STATUS_COLORS } from '../utils/statusStyles';

export default function ReservationsPage() {
    const { socket } = useAuth();
    const [reservations, setReservations] = useState([]);
    const [timeSlots, setTimeSlots] = useState([]);
    const [seats, setSeats] = useState([]);
    const [search, setSearch] = useState('');
    const [dateFilter, setDateFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);
    const [editing, setEditing] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [viewing, setViewing] = useState(null);
    const [notifyTarget, setNotifyTarget] = useState(null);
    const [notifyMessage, setNotifyMessage] = useState('Your table is empty and ready for you!');
    const [sendingNotify, setSendingNotify] = useState(false);

    const fetchReservations = useCallback(async () => {
        try {
            const params = {};
            if (search.trim()) params.search = search.trim();
            if (dateFilter) params.date = dateFilter;
            if (statusFilter !== 'All') params.status = statusFilter;

            const [resvRes, slotsRes, seatsRes] = await Promise.all([
                adminApi.get('/reservations', { params }),
                adminApi.get('/timeslots'),
                adminApi.get('/seats'),
            ]);
            setReservations(resvRes.data);
            setTimeSlots(slotsRes.data);
            setSeats(seatsRes.data?.seats || []);
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        } finally {
            setLoading(false);
        }
    }, [search, dateFilter, statusFilter]);

    useEffect(() => {
        fetchReservations();
    }, [fetchReservations]);

    useEffect(() => {
        if (!socket) return;
        const refresh = () => fetchReservations();
        socket.on('newReservation', refresh);
        socket.on('reservationUpdated', refresh);
        return () => {
            socket.off('newReservation', refresh);
            socket.off('reservationUpdated', refresh);
        };
    }, [socket, fetchReservations]);

    const handleAction = async (id, action) => {
        try {
            await adminApi.patch(`/reservations/${id}/${action}`);
            setToast({ type: 'success', message: `Reservation ${action}ed successfully.` });
            fetchReservations();
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        }
    };

    const handleEditSave = async (e) => {
        e.preventDefault();
        try {
            await adminApi.put(`/reservations/${editing._id}`, {
                name: editing.name,
                phone: editing.phone,
                email: editing.email,
                date: editing.date,
                timeSlotId: editing.timeSlotId?._id || editing.timeSlotId,
                seatId: editing.seatId?._id || editing.seatId || '',
                guests: Number(editing.guests),
                preferredSeating: editing.preferredSeating,
                specialRequest: editing.specialRequest,
                adminNote: editing.adminNote,
            });
            setEditing(null);
            setToast({ type: 'success', message: 'Reservation updated.' });
            fetchReservations();
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        }
    };

    const handleDeleteConfirm = async () => {
        if (!deleteTarget) return;
        try {
            await adminApi.delete(`/reservations/${deleteTarget._id}`);
            setDeleteTarget(null);
            setToast({ type: 'success', message: 'Reservation deleted.' });
            fetchReservations();
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        }
    };

    const handleSendCustomerMessage = async (e) => {
        e.preventDefault();
        if (!notifyTarget) return;
        setSendingNotify(true);
        try {
            await adminApi.post(`/reservations/${notifyTarget._id}/notify`, {
                message: notifyMessage,
            });
            setToast({
                type: 'success',
                message: `Message sent to ${notifyTarget.name}.`,
            });
            setNotifyTarget(null);
            fetchReservations();
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        } finally {
            setSendingNotify(false);
        }
    };

    return (
        <div className="space-y-5">
            <div>
                <h1 className="text-2xl font-bold">Reservation Management</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                    Approve, reject, edit, cancel, or filter customer reservations
                </p>
            </div>

            <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-4">
                <input
                    type="search"
                    placeholder="Search ID, name, phone, email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                />
                <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                />
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                >
                    <option value="All">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Cancelled">Cancelled</option>
                </select>
                <button
                    type="button"
                    onClick={() => {
                        setSearch('');
                        setDateFilter('');
                        setStatusFilter('All');
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                    Reset Filters
                </button>
            </div>

            {loading ? (
                <LoadingSkeleton rows={5} />
            ) : reservations.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                    No reservations match your criteria.
                </div>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                            <tr>
                                <th className="px-4 py-3">ID & Customer</th>
                                <th className="px-4 py-3">Date & Slot</th>
                                <th className="px-4 py-3">Guests / Seating</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {reservations.map((r) => (
                                <tr key={r._id}>
                                    <td className="px-4 py-3">
                                        <p className="font-mono text-xs font-bold text-amber-600">{r.reservationId || '—'}</p>
                                        <p className="font-semibold">{r.name}</p>
                                        <p className="text-xs text-slate-500">{r.phone}</p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <p className="font-medium">{r.date}</p>
                                        <p className="text-xs text-slate-500">{r.timeSlot}</p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <p>{r.guests} Guests</p>
                                        <p className="text-xs text-slate-500">
                                            {r.tableNumber
                                                ? `Table ${r.tableNumber} (${r.tableCapacity || r.seatId?.capacity || '?'} seats)`
                                                : r.preferredSeating}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                RESERVATION_STATUS_COLORS[r.status] || 'bg-slate-100 text-slate-700'
                                            }`}
                                        >
                                            {r.status}
                                        </span>
                                        {r.modificationCount > 0 && (
                                            <span className="ml-1.5 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                                                Modified ({r.modificationCount}x)
                                            </span>
                                        )}
                                        {r.adminNote && (
                                            <p
                                                className="mt-1 max-w-[180px] truncate text-xs text-amber-700 dark:text-amber-300"
                                                title={r.adminNote}
                                            >
                                                Msg: {r.adminNote}
                                            </p>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex flex-wrap justify-end gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setNotifyTarget(r);
                                                    setNotifyMessage('Your table is empty and ready for you!');
                                                }}
                                                className="rounded bg-amber-600 px-2 py-1 text-xs font-semibold text-white hover:bg-amber-700"
                                            >
                                                Table Empty Msg
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setViewing(r)}
                                                className="rounded border border-slate-300 px-2 py-1 text-xs font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                                            >
                                                View
                                            </button>
                                            {r.status !== 'Approved' && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleAction(r._id, 'approve')}
                                                    className="rounded bg-emerald-600 px-2 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                                                >
                                                    Approve
                                                </button>
                                            )}
                                            {r.status !== 'Rejected' && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleAction(r._id, 'reject')}
                                                    className="rounded bg-rose-600 px-2 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                                                >
                                                    Reject
                                                </button>
                                            )}
                                            {r.status !== 'Cancelled' && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleAction(r._id, 'cancel')}
                                                    className="rounded border border-amber-300 px-2 py-1 text-xs font-medium text-amber-700 hover:bg-amber-50 dark:border-amber-800 dark:text-amber-300"
                                                >
                                                    Cancel
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => setEditing({ ...r })}
                                                className="rounded border border-slate-300 px-2 py-1 text-xs font-medium dark:border-slate-700"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setDeleteTarget(r)}
                                                className="rounded border border-rose-300 px-2 py-1 text-xs font-medium text-rose-600 dark:border-rose-800"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {viewing && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                        <h3 className="text-lg font-bold">Reservation Details</h3>
                        <dl className="mt-4 space-y-2 text-sm">
                            <div className="flex justify-between">
                                <dt className="text-slate-500">Reservation ID</dt>
                                <dd className="font-mono font-bold">{viewing.reservationId}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-slate-500">Customer</dt>
                                <dd className="font-medium">{viewing.name}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-slate-500">Phone</dt>
                                <dd>{viewing.phone}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-slate-500">Email</dt>
                                <dd>{viewing.email || '—'}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-slate-500">Current Date &amp; Slot</dt>
                                <dd className="font-semibold">
                                    {viewing.date} ({viewing.timeSlot})
                                </dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-slate-500">Current Guests / Seating</dt>
                                <dd>
                                    {viewing.guests} • {viewing.preferredSeating}
                                </dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-slate-500">Current Assigned Table</dt>
                                <dd className="font-semibold text-amber-600">
                                    {viewing.tableNumber
                                        ? `${viewing.tableNumber} (${viewing.tableCapacity || '?'} seats)`
                                        : 'Not assigned'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-slate-500">Special Requests</dt>
                                <dd className="mt-1 rounded bg-slate-50 p-2 dark:bg-slate-800">
                                    {viewing.specialRequest || 'None'}
                                </dd>
                            </div>
                            {viewing.adminNote && (
                                <div>
                                    <dt className="text-slate-500">Message Sent to Customer</dt>
                                    <dd className="mt-1 rounded bg-amber-50 p-2 font-medium text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                                        {viewing.adminNote}
                                    </dd>
                                </div>
                            )}
                        </dl>

                        {viewing.originalDetails && (
                            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/60">
                                <p className="font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                    Original Reservation Details
                                </p>
                                <div className="mt-1.5 grid grid-cols-2 gap-1.5 text-slate-700 dark:text-slate-300">
                                    <span>
                                        Date: <strong>{viewing.originalDetails.date}</strong>
                                    </span>
                                    <span>
                                        Slot: <strong>{viewing.originalDetails.timeSlot}</strong>
                                    </span>
                                    <span>
                                        Guests: <strong>{viewing.originalDetails.guests}</strong>
                                    </span>
                                    <span>
                                        Original Table:{' '}
                                        <strong>
                                            {viewing.originalDetails.tableNumber
                                                ? `${viewing.originalDetails.tableNumber} (${
                                                      viewing.originalDetails.tableCapacity || '?'
                                                  } seats)`
                                                : 'Unassigned'}
                                        </strong>
                                    </span>
                                </div>
                            </div>
                        )}

                        {Array.isArray(viewing.modificationHistory) &&
                            viewing.modificationHistory.length > 0 && (
                                <div className="mt-4 space-y-2">
                                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                        Modification History ({viewing.modificationHistory.length})
                                    </p>
                                    <div className="space-y-2">
                                        {[...viewing.modificationHistory].reverse().map((entry, idx) => (
                                            <div
                                                key={idx}
                                                className="rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 text-xs dark:border-amber-900/50 dark:bg-amber-950/30"
                                            >
                                                <div className="flex items-center justify-between font-semibold text-amber-900 dark:text-amber-200">
                                                    <span>
                                                        Modified by {entry.modifiedBy || 'customer'}
                                                    </span>
                                                    <span>
                                                        {entry.modifiedAt
                                                            ? new Date(entry.modifiedAt).toLocaleString()
                                                            : '—'}
                                                    </span>
                                                </div>
                                                <p className="mt-1 text-slate-700 dark:text-slate-300">
                                                    Table:{' '}
                                                    <strong>
                                                        {entry.previous?.tableNumber || 'None'}
                                                    </strong>{' '}
                                                    →{' '}
                                                    <strong>
                                                        {entry.updated?.tableNumber || 'None'}
                                                    </strong>{' '}
                                                    • Guests:{' '}
                                                    <strong>
                                                        {entry.previous?.guests} → {entry.updated?.guests}
                                                    </strong>
                                                </p>
                                                <p className="text-slate-600 dark:text-slate-400">
                                                    Slot: {entry.previous?.date} (
                                                    {entry.previous?.timeSlot}) → {entry.updated?.date} (
                                                    {entry.updated?.timeSlot})
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                        <button
                            type="button"
                            onClick={() => setViewing(null)}
                            className="mt-5 w-full rounded-lg bg-slate-900 py-2 text-sm font-semibold text-white dark:bg-amber-600"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {editing && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <form
                        onSubmit={handleEditSave}
                        className="w-full max-w-md space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-700 dark:bg-slate-900"
                    >
                        <h3 className="text-lg font-bold">Edit Reservation ({editing.reservationId})</h3>
                        <input
                            type="text"
                            required
                            value={editing.name}
                            onChange={(e) => setEditing((p) => ({ ...p, name: e.target.value }))}
                            placeholder="Name"
                            className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                        />
                        <div className="grid grid-cols-2 gap-2">
                            <input
                                type="tel"
                                required
                                value={editing.phone}
                                onChange={(e) => setEditing((p) => ({ ...p, phone: e.target.value }))}
                                className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                            />
                            <input
                                type="number"
                                min={1}
                                required
                                value={editing.guests}
                                onChange={(e) => setEditing((p) => ({ ...p, guests: e.target.value }))}
                                className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <input
                                type="date"
                                required
                                value={editing.date}
                                onChange={(e) => setEditing((p) => ({ ...p, date: e.target.value }))}
                                className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                            />
                            <select
                                value={editing.timeSlotId?._id || editing.timeSlotId || ''}
                                onChange={(e) => setEditing((p) => ({ ...p, timeSlotId: e.target.value }))}
                                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                            >
                                {timeSlots.map((slot) => (
                                    <option key={slot._id} value={slot._id}>
                                        {slot.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <select
                            value={editing.seatId?._id || editing.seatId || ''}
                            onChange={(e) => setEditing((p) => ({ ...p, seatId: e.target.value }))}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                        >
                            <option value="">No specific table assigned</option>
                            {seats.map((seat) => (
                                <option key={seat._id} value={seat._id}>
                                    Table {seat.seatNumber} ({seat.capacity} seats • {seat.area || seat.category})
                                </option>
                            ))}
                        </select>
                        <input
                            type="text"
                            value={editing.adminNote || ''}
                            onChange={(e) => setEditing((p) => ({ ...p, adminNote: e.target.value }))}
                            placeholder="Admin note"
                            className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                        />
                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setEditing(null)}
                                className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-sm dark:border-slate-700"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="rounded-lg bg-amber-600 px-3.5 py-1.5 text-sm font-semibold text-white"
                            >
                                Save Changes
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {notifyTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <form
                        onSubmit={handleSendCustomerMessage}
                        className="w-full max-w-md space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-700 dark:bg-slate-900"
                    >
                        <div>
                            <h3 className="text-lg font-bold">Send Table Message to Customer</h3>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                To: <strong>{notifyTarget.name}</strong> ({notifyTarget.reservationId || notifyTarget.phone}) • {notifyTarget.date} ({notifyTarget.timeSlot})
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                            {[
                                'Your table is empty and ready for you!',
                                'Your requested table is now empty — please come in.',
                                'Your table will be free in 10 minutes.',
                            ].map((preset) => (
                                <button
                                    key={preset}
                                    type="button"
                                    onClick={() => setNotifyMessage(preset)}
                                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-xs text-slate-700 hover:border-amber-500 hover:bg-amber-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                                >
                                    {preset}
                                </button>
                            ))}
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                                Message
                            </label>
                            <textarea
                                rows={3}
                                required
                                value={notifyMessage}
                                onChange={(e) => setNotifyMessage(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                            />
                        </div>

                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setNotifyTarget(null)}
                                className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-sm dark:border-slate-700"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={sendingNotify}
                                className="rounded-lg bg-amber-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
                            >
                                {sendingNotify ? 'Sending...' : 'Send Message'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                title="Delete Reservation"
                message={`Delete reservation ${deleteTarget?.reservationId || ''} for ${deleteTarget?.name || ''}?`}
                confirmLabel="Delete"
                onConfirm={handleDeleteConfirm}
                onCancel={() => setDeleteTarget(null)}
            />

            <Toast toast={toast} onClose={() => setToast(null)} />
        </div>
    );
}

