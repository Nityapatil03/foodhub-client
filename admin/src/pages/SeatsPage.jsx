import { useCallback, useEffect, useMemo, useState } from 'react';
import {
    FiArrowDown,
    FiArrowLeft,
    FiArrowRight,
    FiArrowUp,
    FiCalendar,
    FiGrid,
    FiSave,
    FiUsers,
} from 'react-icons/fi';
import { LoadingSkeleton, Toast } from '../components/AdminUI';
import useAuth from '../hooks/useAuth';
import adminApi, { getErrorMessage } from '../services/adminApi';

const AREAS = ['Indoor', 'Window', 'Outdoor', 'VIP'];
const SHAPES = [
    { value: 'rectangular', label: 'Rectangular' },
    { value: 'round', label: 'Round' },
];

export default function SeatsPage() {
    const { socket } = useAuth();
    const [seats, setSeats] = useState([]);
    const [timeSlots, setTimeSlots] = useState([]);
    const [totalCapacity, setTotalCapacity] = useState(50);
    const [availabilityDate, setAvailabilityDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [selectedSlotId, setSelectedSlotId] = useState('');
    const [tablesStatus, setTablesStatus] = useState(null);
    const [slotOverview, setSlotOverview] = useState([]);
    const [loading, setLoading] = useState(true);
    const [savingLayout, setSavingLayout] = useState(false);
    const [inspectedTable, setInspectedTable] = useState(null);
    const [toast, setToast] = useState(null);

    const [seatForm, setSeatForm] = useState({
        seatNumber: '',
        area: 'Indoor',
        shape: 'rectangular',
        capacity: 4,
        row: 0,
        col: 0,
        notes: '',
    });
    const [editingSeatId, setEditingSeatId] = useState('');
    const [slotForm, setSlotForm] = useState({ label: '', startTime: '', endTime: '', maxCapacity: '' });

    const loadSeatsAndSlots = useCallback(async () => {
        try {
            const [seatsRes, slotsRes, availRes] = await Promise.all([
                adminApi.get('/seats'),
                adminApi.get('/timeslots'),
                adminApi.get('/seats/availability', { params: { date: availabilityDate } }),
            ]);
            const fetchedSlots = slotsRes.data || [];
            const activeSlotId = selectedSlotId || fetchedSlots[0]?._id || '';

            setSeats(seatsRes.data.seats || []);
            setTotalCapacity(seatsRes.data.totalSeatingCapacity || 50);
            setTimeSlots(fetchedSlots);
            setSlotOverview(availRes.data.slots || []);

            if (activeSlotId) {
                const statusRes = await adminApi.get('/seats/tables-status', {
                    params: { date: availabilityDate, timeSlotId: activeSlotId },
                });
                setTablesStatus(statusRes.data);
            } else {
                const statusRes = await adminApi.get('/seats/tables-status', {
                    params: { date: availabilityDate },
                });
                setTablesStatus(statusRes.data);
            }
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        } finally {
            setLoading(false);
        }
    }, [availabilityDate, selectedSlotId]);

    useEffect(() => {
        const timer = setTimeout(() => {
            loadSeatsAndSlots();
        }, 0);
        return () => clearTimeout(timer);
    }, [loadSeatsAndSlots]);

    useEffect(() => {
        if (!socket) return undefined;
        const refresh = () => loadSeatsAndSlots();
        socket.on('tableAvailabilityUpdated', refresh);
        socket.on('newReservation', refresh);
        socket.on('reservationUpdated', refresh);
        return () => {
            socket.off('tableAvailabilityUpdated', refresh);
            socket.off('newReservation', refresh);
            socket.off('reservationUpdated', refresh);
        };
    }, [socket, loadSeatsAndSlots]);

    const handleSeatSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                seatNumber: seatForm.seatNumber,
                area: seatForm.area,
                category: seatForm.area,
                shape: seatForm.shape,
                capacity: Number(seatForm.capacity),
                position: {
                    row: Math.max(0, Number(seatForm.row) || 0),
                    col: Math.max(0, Number(seatForm.col) || 0),
                },
                notes: seatForm.notes,
            };
            if (editingSeatId) {
                await adminApi.put(`/seats/${editingSeatId}`, payload);
                setToast({ type: 'success', message: 'Table updated and synced.' });
            } else {
                await adminApi.post('/seats', payload);
                setToast({ type: 'success', message: 'Table added and synced.' });
            }
            setSeatForm({
                seatNumber: '',
                area: 'Indoor',
                shape: 'rectangular',
                capacity: 4,
                row: 0,
                col: 0,
                notes: '',
            });
            setEditingSeatId('');
            loadSeatsAndSlots();
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        }
    };

    const handleToggleSeat = async (id) => {
        try {
            await adminApi.patch(`/seats/${id}/availability`);
            loadSeatsAndSlots();
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        }
    };

    const handleDeleteSeat = async (id) => {
        try {
            await adminApi.delete(`/seats/${id}`);
            setToast({ type: 'success', message: 'Table deleted.' });
            if (inspectedTable?._id === id) setInspectedTable(null);
            loadSeatsAndSlots();
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        }
    };

    const handleMovePosition = (id, deltaRow, deltaCol) => {
        setSeats((prev) =>
            prev.map((seat) => {
                if (seat._id !== id) return seat;
                const nextRow = Math.max(0, (seat.position?.row ?? 0) + deltaRow);
                const nextCol = Math.max(0, (seat.position?.col ?? 0) + deltaCol);
                return { ...seat, position: { row: nextRow, col: nextCol } };
            })
        );
    };

    const handleSaveLayout = async () => {
        setSavingLayout(true);
        try {
            await adminApi.put('/seats/positions', {
                tables: seats.map((s) => ({
                    id: s._id,
                    position: s.position || { row: 0, col: 0 },
                    area: s.area || 'Indoor',
                    shape: s.shape || 'rectangular',
                })),
            });
            setToast({ type: 'success', message: 'Floor plan positions saved!' });
            loadSeatsAndSlots();
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        } finally {
            setSavingLayout(false);
        }
    };

    const handleCapacitySave = async (e) => {
        e.preventDefault();
        try {
            await adminApi.put('/seats/capacity', { totalSeatingCapacity: Number(totalCapacity) });
            setToast({ type: 'success', message: 'Total seating capacity updated.' });
            loadSeatsAndSlots();
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        }
    };

    const handleSlotSubmit = async (e) => {
        e.preventDefault();
        try {
            await adminApi.post('/timeslots', {
                ...slotForm,
                maxCapacity: slotForm.maxCapacity ? Number(slotForm.maxCapacity) : null,
            });
            setSlotForm({ label: '', startTime: '', endTime: '', maxCapacity: '' });
            setToast({ type: 'success', message: 'Time slot added.' });
            loadSeatsAndSlots();
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        }
    };

    const handleToggleSlot = async (slot) => {
        try {
            await adminApi.put(`/timeslots/${slot._id}`, { isActive: !slot.isActive });
            loadSeatsAndSlots();
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        }
    };

    const handleDeleteSlot = async (id) => {
        try {
            await adminApi.delete(`/timeslots/${id}`);
            loadSeatsAndSlots();
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        }
    };

    const statusBySeatId = useMemo(() => {
        const map = new Map();
        for (const t of tablesStatus?.tables || []) {
            map.set(String(t._id), t);
        }
        return map;
    }, [tablesStatus]);

    const sortedSeats = useMemo(
        () =>
            [...seats].sort((a, b) => {
                const r = (a.position?.row ?? 0) - (b.position?.row ?? 0);
                if (r !== 0) return r;
                const c = (a.position?.col ?? 0) - (b.position?.col ?? 0);
                if (c !== 0) return c;
                return a.seatNumber.localeCompare(b.seatNumber);
            }),
        [seats]
    );

    const activeSlotId = selectedSlotId || timeSlots[0]?._id || '';
    const summary = tablesStatus?.summary || {
        totalTables: seats.length,
        bookedTables: 0,
        availableTables: seats.filter((s) => s.isAvailable).length,
    };

    if (loading) return <LoadingSkeleton rows={6} />;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold">Restaurant Table &amp; Floor Plan Management</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Manage table numbers, shapes, areas, visual positions, live bookings, and time slots
                    </p>
                </div>
                <button
                    type="button"
                    onClick={handleSaveLayout}
                    disabled={savingLayout}
                    className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
                >
                    <FiSave size={15} />
                    {savingLayout ? 'Saving Layout...' : 'Save Floor Plan Layout'}
                </button>
            </div>

            {/* Live Floor Plan Overview + Assigned Reservations */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                    <div>
                        <h2 className="flex items-center gap-2 text-base font-bold">
                            <FiGrid className="text-amber-600" /> Live Restaurant Floor Plan &amp; Assignments
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Total: <strong>{summary.totalTables}</strong> • Booked:{' '}
                            <strong className="text-rose-600">{summary.bookedTables}</strong> • Available:{' '}
                            <strong className="text-emerald-600">{summary.availableTables}</strong>
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <label className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <FiCalendar />
                            <input
                                type="date"
                                value={availabilityDate}
                                onChange={(e) => setAvailabilityDate(e.target.value)}
                                className="rounded-lg border border-slate-300 bg-transparent px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:text-slate-100"
                            />
                        </label>
                        <select
                            value={activeSlotId}
                            onChange={(e) => setSelectedSlotId(e.target.value)}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
                        >
                            {timeSlots.map((slot) => (
                                <option key={slot._id} value={slot._id}>
                                    {slot.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(225px,1fr))] gap-3">
                    {sortedSeats.map((seat) => {
                        const live = statusBySeatId.get(String(seat._id));
                        const assigned = live?.assignedReservations || [];
                        const isBooked = live?.status === 'booked';
                        const isInactive = !seat.isAvailable;

                        const cardStyle = isInactive
                            ? 'border-slate-300 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800/60'
                            : isBooked
                              ? 'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-100'
                              : 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-100';

                        return (
                            <div
                                key={seat._id}
                                className={`flex flex-col justify-between rounded-xl border p-3.5 transition ${cardStyle}`}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-2.5">
                                        <span
                                            className={`flex h-10 w-10 shrink-0 items-center justify-center border-2 font-bold text-xs ${
                                                seat.shape === 'round' ? 'rounded-full' : 'rounded-lg'
                                            } ${
                                                isInactive
                                                    ? 'border-slate-400 bg-slate-200 dark:bg-slate-700'
                                                    : isBooked
                                                      ? 'border-rose-500 bg-rose-500 text-white'
                                                      : 'border-emerald-600 bg-emerald-600 text-white'
                                            }`}
                                        >
                                            {seat.seatNumber}
                                        </span>
                                        <div>
                                            <p className="text-sm font-bold">
                                                {seat.area || seat.category} •{' '}
                                                {seat.shape === 'round' ? 'Round' : 'Rect'}
                                            </p>
                                            <p className="flex items-center gap-1 text-xs opacity-80">
                                                <FiUsers size={11} /> {seat.capacity} Seats • Row{' '}
                                                {seat.position?.row ?? 0}, Col {seat.position?.col ?? 0}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {assigned.length > 0 ? (
                                    <button
                                        type="button"
                                        onClick={() => setInspectedTable({ seat, assigned })}
                                        className="mt-2.5 rounded-lg bg-white/90 px-2.5 py-1.5 text-left text-xs font-semibold text-rose-700 shadow-xs hover:bg-white dark:bg-slate-900 dark:text-rose-300"
                                    >
                                        Booked: {assigned[0].name} ({assigned[0].reservationId || assigned[0].status})
                                    </button>
                                ) : (
                                    <p className="mt-2.5 text-xs font-medium opacity-75">
                                        {isInactive
                                            ? 'Deactivated'
                                            : live?.status === 'booked'
                                              ? live.statusReason
                                              : 'Available for this slot'}
                                    </p>
                                )}

                                {/* Visual Position Nudgers */}
                                <div className="mt-3 flex items-center justify-between border-t border-black/10 pt-2 dark:border-white/10">
                                    <span className="text-[11px] font-semibold opacity-70">Position:</span>
                                    <div className="flex gap-1">
                                        <button
                                            type="button"
                                            title="Move Left (Col -1)"
                                            onClick={() => handleMovePosition(seat._id, 0, -1)}
                                            className="rounded border border-black/15 bg-white/80 p-1 text-slate-700 hover:bg-white dark:border-white/15 dark:bg-slate-900 dark:text-slate-200"
                                        >
                                            <FiArrowLeft size={12} />
                                        </button>
                                        <button
                                            type="button"
                                            title="Move Up (Row -1)"
                                            onClick={() => handleMovePosition(seat._id, -1, 0)}
                                            className="rounded border border-black/15 bg-white/80 p-1 text-slate-700 hover:bg-white dark:border-white/15 dark:bg-slate-900 dark:text-slate-200"
                                        >
                                            <FiArrowUp size={12} />
                                        </button>
                                        <button
                                            type="button"
                                            title="Move Down (Row +1)"
                                            onClick={() => handleMovePosition(seat._id, 1, 0)}
                                            className="rounded border border-black/15 bg-white/80 p-1 text-slate-700 hover:bg-white dark:border-white/15 dark:bg-slate-900 dark:text-slate-200"
                                        >
                                            <FiArrowDown size={12} />
                                        </button>
                                        <button
                                            type="button"
                                            title="Move Right (Col +1)"
                                            onClick={() => handleMovePosition(seat._id, 0, 1)}
                                            className="rounded border border-black/15 bg-white/80 p-1 text-slate-700 hover:bg-white dark:border-white/15 dark:bg-slate-900 dark:text-slate-200"
                                        >
                                            <FiArrowRight size={12} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Add/Edit Table + Table Inventory */}
            <div className="grid gap-6 lg:grid-cols-3">
                <form
                    onSubmit={handleSeatSubmit}
                    className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                    <h2 className="text-base font-bold">
                        {editingSeatId ? 'Edit Restaurant Table' : 'Add New Table'}
                    </h2>
                    <div>
                        <label className="mb-1 block text-xs font-semibold">Table Number *</label>
                        <input
                            type="text"
                            required
                            placeholder="e.g. T01"
                            value={seatForm.seatNumber}
                            onChange={(e) => setSeatForm((p) => ({ ...p, seatNumber: e.target.value }))}
                            className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="mb-1 block text-xs font-semibold">Area</label>
                            <select
                                value={seatForm.area}
                                onChange={(e) => setSeatForm((p) => ({ ...p, area: e.target.value }))}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                            >
                                {AREAS.map((area) => (
                                    <option key={area} value={area}>
                                        {area}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold">Shape</label>
                            <select
                                value={seatForm.shape}
                                onChange={(e) => setSeatForm((p) => ({ ...p, shape: e.target.value }))}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                            >
                                {SHAPES.map((s) => (
                                    <option key={s.value} value={s.value}>
                                        {s.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                        <div>
                            <label className="mb-1 block text-xs font-semibold">Capacity</label>
                            <input
                                type="number"
                                min={1}
                                required
                                value={seatForm.capacity}
                                onChange={(e) => setSeatForm((p) => ({ ...p, capacity: e.target.value }))}
                                className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold">Row</label>
                            <input
                                type="number"
                                min={0}
                                value={seatForm.row}
                                onChange={(e) => setSeatForm((p) => ({ ...p, row: e.target.value }))}
                                className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold">Col</label>
                            <input
                                type="number"
                                min={0}
                                value={seatForm.col}
                                onChange={(e) => setSeatForm((p) => ({ ...p, col: e.target.value }))}
                                className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold">Notes (optional)</label>
                        <input
                            type="text"
                            placeholder="Window corner, near patio..."
                            value={seatForm.notes}
                            onChange={(e) => setSeatForm((p) => ({ ...p, notes: e.target.value }))}
                            className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                        />
                    </div>

                    <div className="flex gap-2">
                        <button
                            type="submit"
                            className="flex-1 rounded-lg bg-amber-600 py-2 text-sm font-semibold text-white hover:bg-amber-700"
                        >
                            {editingSeatId ? 'Update Table' : 'Add Table'}
                        </button>
                        {editingSeatId && (
                            <button
                                type="button"
                                onClick={() => {
                                    setEditingSeatId('');
                                    setSeatForm({
                                        seatNumber: '',
                                        area: 'Indoor',
                                        shape: 'rectangular',
                                        capacity: 4,
                                        row: 0,
                                        col: 0,
                                        notes: '',
                                    });
                                }}
                                className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold dark:border-slate-700"
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>

                <div className="grid gap-3 sm:grid-cols-2 lg:col-span-2">
                    {sortedSeats.map((seat) => (
                        <div
                            key={seat._id}
                            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                        >
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="font-bold">
                                        {seat.seatNumber} ({seat.area || seat.category} •{' '}
                                        {seat.shape === 'round' ? 'Round' : 'Rectangular'})
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        Capacity: {seat.capacity} seats • Position: R{seat.position?.row ?? 0}, C
                                        {seat.position?.col ?? 0}
                                    </p>
                                    {seat.notes && (
                                        <p className="mt-1 text-xs text-slate-400">{seat.notes}</p>
                                    )}
                                </div>
                                <span
                                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                        seat.isAvailable
                                            ? 'bg-emerald-100 text-emerald-800'
                                            : 'bg-rose-100 text-rose-800'
                                    }`}
                                >
                                    {seat.isAvailable ? 'Active' : 'Inactive'}
                                </span>
                            </div>
                            <div className="mt-3 flex flex-wrap gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditingSeatId(seat._id);
                                        setSeatForm({
                                            seatNumber: seat.seatNumber,
                                            area: seat.area || (AREAS.includes(seat.category) ? seat.category : 'Indoor'),
                                            shape: seat.shape || 'rectangular',
                                            capacity: seat.capacity,
                                            row: seat.position?.row ?? 0,
                                            col: seat.position?.col ?? 0,
                                            notes: seat.notes || '',
                                        });
                                    }}
                                    className="rounded border border-slate-300 px-2.5 py-1 text-xs dark:border-slate-700"
                                >
                                    Edit
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleToggleSeat(seat._id)}
                                    className="rounded border border-slate-300 px-2.5 py-1 text-xs dark:border-slate-700"
                                >
                                    {seat.isAvailable ? 'Deactivate' : 'Activate'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleDeleteSeat(seat._id)}
                                    className="rounded border border-rose-300 px-2.5 py-1 text-xs text-rose-600 dark:border-rose-800"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Capacity & Slot Overview */}
            <div className="grid gap-5 lg:grid-cols-2">
                <form
                    onSubmit={handleCapacitySave}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                    <h2 className="text-base font-bold">Total Seating Capacity</h2>
                    <div className="mt-4 flex gap-2">
                        <input
                            type="number"
                            min={1}
                            value={totalCapacity}
                            onChange={(e) => setTotalCapacity(e.target.value)}
                            className="w-36 rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                        />
                        <button
                            type="submit"
                            className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
                        >
                            Update Capacity
                        </button>
                    </div>
                </form>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <h2 className="text-base font-bold">Slot Capacity Overview ({availabilityDate})</h2>
                    <div className="mt-3 space-y-2">
                        {slotOverview.map((s) => (
                            <div
                                key={s.timeSlotId}
                                className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800"
                            >
                                <span className="font-semibold">{s.timeSlotLabel}</span>
                                <span>
                                    Reserved: <strong>{s.reservedSeats}</strong> • Available:{' '}
                                    <strong className="text-emerald-600">{s.availableSeats}</strong> /{' '}
                                    {s.totalCapacity}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Time Slots Management */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <h2 className="text-base font-bold">Time Slots</h2>
                <form onSubmit={handleSlotSubmit} className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                    <input
                        type="text"
                        required
                        placeholder="Label (e.g. 05:00 PM - 06:30 PM)"
                        value={slotForm.label}
                        onChange={(e) => setSlotForm((p) => ({ ...p, label: e.target.value }))}
                        className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm sm:col-span-2 dark:border-slate-700"
                    />
                    <input
                        type="text"
                        required
                        placeholder="Start (17:00)"
                        value={slotForm.startTime}
                        onChange={(e) => setSlotForm((p) => ({ ...p, startTime: e.target.value }))}
                        className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                    />
                    <input
                        type="text"
                        required
                        placeholder="End (18:30)"
                        value={slotForm.endTime}
                        onChange={(e) => setSlotForm((p) => ({ ...p, endTime: e.target.value }))}
                        className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                    />
                    <button
                        type="submit"
                        className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white dark:bg-amber-600"
                    >
                        Add Slot
                    </button>
                </form>

                <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {timeSlots.map((slot) => (
                        <div
                            key={slot._id}
                            className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5 text-sm dark:border-slate-800"
                        >
                            <div>
                                <p className="font-semibold">{slot.label}</p>
                                <p className="text-xs text-slate-500">{slot.isActive ? 'Active' : 'Disabled'}</p>
                            </div>
                            <div className="flex gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => handleToggleSlot(slot)}
                                    className="rounded border border-slate-300 px-2 py-1 text-xs dark:border-slate-700"
                                >
                                    {slot.isActive ? 'Disable' : 'Enable'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleDeleteSlot(slot._id)}
                                    className="rounded border border-rose-300 px-2 py-1 text-xs text-rose-600 dark:border-rose-800"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Modal for Inspected Table Reservations */}
            {inspectedTable && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                        <h3 className="text-lg font-bold">
                            Table {inspectedTable.seat.seatNumber} Reservations
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                            {availabilityDate} • {inspectedTable.seat.capacity} Seats (
                            {inspectedTable.seat.area || inspectedTable.seat.category})
                        </p>
                        <div className="mt-4 space-y-2.5">
                            {inspectedTable.assigned.map((resv) => (
                                <div
                                    key={resv._id}
                                    className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-800"
                                >
                                    <p className="font-bold text-amber-600">
                                        {resv.reservationId} • {resv.status}
                                    </p>
                                    <p className="mt-0.5 font-semibold">
                                        {resv.name} ({resv.guests} guests)
                                    </p>
                                    <p className="text-slate-500">
                                        {resv.phone} • {resv.timeSlot}
                                    </p>
                                </div>
                            ))}
                        </div>
                        <button
                            type="button"
                            onClick={() => setInspectedTable(null)}
                            className="mt-4 w-full rounded-lg bg-slate-900 py-2 text-sm font-semibold text-white dark:bg-amber-600"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            <Toast toast={toast} onClose={() => setToast(null)} />
        </div>
    );
}
