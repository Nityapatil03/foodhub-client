import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    AlertCircle,
    Armchair,
    CheckCircle2,
    Clock,
    Minus,
    Plus,
    Search,
    Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import ManageReservationPanel from '../components/ManageReservationPanel';
import TableFloorPlan from '../components/TableFloorPlan';
import useSite from '../hooks/useSite';
import api, { getErrorMessage } from '../services/api';

const getToday = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
};

const getOrCreateSessionId = () => {
    const key = 'foodhub_table_session_id';
    try {
        const existing = sessionStorage.getItem(key);
        if (existing) return existing;
        const generated =
            typeof crypto !== 'undefined' && crypto.randomUUID
                ? crypto.randomUUID()
                : `sess-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        sessionStorage.setItem(key, generated);
        return generated;
    } catch {
        return `sess-${Date.now()}`;
    }
};

export default function ReservationsPage() {
    const { siteData, refreshData, socket } = useSite();
    const timeSlots = siteData?.timeSlots || [];
    const seatingCategories = siteData?.seatingCategories || [];
    const sessionIdRef = useRef(getOrCreateSessionId());

    const [form, setForm] = useState({
        name: '',
        phone: '',
        email: '',
        date: getToday(),
        timeSlotId: '',
        guests: 2,
        preferredSeating: 'Any',
        specialRequest: '',
    });

    const selectedTimeSlotId = form.timeSlotId || timeSlots[0]?._id || '';
    const [availability, setAvailability] = useState(null);
    const [tablesData, setTablesData] = useState(null);
    const [tablesLoading, setTablesLoading] = useState(true);
    const [tablesError, setTablesError] = useState('');
    const [selectedTableIds, setSelectedTableIds] = useState([]);
    const [multiSelect, setMultiSelect] = useState(false);
    const [selectingId, setSelectingId] = useState('');
    const [holdExpiresAt, setHoldExpiresAt] = useState(null);

    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(null);

    const [trackCode, setTrackCode] = useState('');
    const [tracked, setTracked] = useState(null);
    const [trackError, setTrackError] = useState('');

    const fetchAvailabilityAndTables = useCallback(async () => {
        if (!form.date) {
            setTablesLoading(false);
            return;
        }
        try {
            const tableParams = {
                date: form.date,
                guests: form.guests,
                sessionId: sessionIdRef.current,
                allowCombine: multiSelect ? 'true' : 'false',
            };
            if (selectedTimeSlotId) {
                tableParams.timeSlotId = selectedTimeSlotId;
            }

            const [availRes, tablesRes] = await Promise.allSettled([
                selectedTimeSlotId
                    ? api.get('/public/availability', {
                          params: { date: form.date, timeSlotId: selectedTimeSlotId, guests: form.guests },
                      })
                    : Promise.resolve(null),
                api.get('/public/tables', { params: tableParams }),
            ]);

            if (availRes.status === 'fulfilled' && availRes.value?.data) {
                setAvailability(availRes.value.data);
            } else {
                setAvailability(null);
            }

            if (tablesRes.status === 'fulfilled') {
                const payload = tablesRes.value.data;
                setTablesData(payload);
                setTablesError('');

                const serverHeldList = payload?.tables?.filter((t) => t.status === 'selected') || [];
                if (serverHeldList.length > 0) {
                    setSelectedTableIds(serverHeldList.map((t) => String(t._id)));
                    setHoldExpiresAt(serverHeldList[0]?.holdExpiresAt || null);
                } else {
                    setSelectedTableIds((prevIds) => {
                        if (prevIds.length === 0) return prevIds;
                        const stillValid = prevIds.filter((id) =>
                            payload?.tables?.some((t) => String(t._id) === id && t.selectable)
                        );
                        if (stillValid.length === 0) {
                            setHoldExpiresAt(null);
                        }
                        return stillValid;
                    });
                }
            } else {
                setTablesError(getErrorMessage(tablesRes.reason, 'Failed to load table availability.'));
            }
        } finally {
            setTablesLoading(false);
        }
    }, [form.date, form.guests, multiSelect, selectedTimeSlotId]);

    useEffect(() => {
        fetchAvailabilityAndTables();
    }, [fetchAvailabilityAndTables]);

    useEffect(() => {
        if (!socket) return undefined;
        const onAvailUpdate = (payload) => {
            if (
                !payload?.date ||
                (payload.date === form.date &&
                    (!payload.timeSlotId || String(payload.timeSlotId) === String(selectedTimeSlotId)))
            ) {
                fetchAvailabilityAndTables();
            }
        };
        const onReservationUpdated = (updated) => {
            if (!updated) return;
            setSubmitted((prev) =>
                prev?.reservation &&
                (prev.reservation._id === updated._id ||
                    prev.reservation.reservationId === updated.reservationId)
                    ? { ...prev, reservation: updated }
                    : prev
            );
            setTracked((prev) =>
                prev && (prev.reservationId === updated.reservationId || prev._id === updated._id)
                    ? {
                          ...prev,
                          status: updated.status,
                          adminNote: updated.adminNote,
                          tableNumber: updated.tableNumber,
                          tableCapacity: updated.tableCapacity,
                      }
                    : prev
            );
            fetchAvailabilityAndTables();
        };
        socket.on('availabilityUpdated', onAvailUpdate);
        socket.on('tableAvailabilityUpdated', onAvailUpdate);
        socket.on('reservationUpdated', onReservationUpdated);
        return () => {
            socket.off('availabilityUpdated', onAvailUpdate);
            socket.off('tableAvailabilityUpdated', onAvailUpdate);
            socket.off('reservationUpdated', onReservationUpdated);
        };
    }, [socket, form.date, selectedTimeSlotId, fetchAvailabilityAndTables]);

    const selectedTables = useMemo(() => {
        if (selectedTableIds.length === 0 || !tablesData?.tables) return [];
        const idSet = new Set(selectedTableIds.map(String));
        return tablesData.tables.filter((t) => idSet.has(String(t._id)));
    }, [selectedTableIds, tablesData]);

    const totalSelectedCapacity = useMemo(
        () => selectedTables.reduce((sum, t) => sum + Number(t.capacity || 0), 0),
        [selectedTables]
    );
    const effectiveMultiSelect = multiSelect || Boolean(tablesData?.combineSuggested);

    const releaseCurrentHold = useCallback(
        async (dateVal, slotId, tableId = null) => {
            if (!dateVal) return;
            try {
                await api.post('/public/tables/release', {
                    date: dateVal,
                    timeSlotId: slotId,
                    seatId: tableId,
                    sessionId: sessionIdRef.current,
                    guests: form.guests,
                    multiSelect: effectiveMultiSelect,
                });
            } catch {
                // Ignore silent cleanup failures
            }
        },
        [effectiveMultiSelect, form.guests]
    );

    const handleDateChange = (nextDate) => {
        if (selectedTableIds.length > 0) {
            releaseCurrentHold(form.date, selectedTimeSlotId, null);
            setSelectedTableIds([]);
            setHoldExpiresAt(null);
        }
        setForm((p) => ({ ...p, date: nextDate }));
    };

    const handleTimeSlotChange = (nextSlotId) => {
        if (selectedTableIds.length > 0) {
            releaseCurrentHold(form.date, selectedTimeSlotId, null);
            setSelectedTableIds([]);
            setHoldExpiresAt(null);
        }
        setForm((p) => ({ ...p, timeSlotId: nextSlotId }));
    };

    const handleGuestsChange = (nextGuests) => {
        const sanitized =
            nextGuests === '' ? '' : Math.max(1, Number.parseInt(nextGuests, 10) || 1);
        setForm((p) => ({ ...p, guests: sanitized }));
    };

    const handleToggleMultiSelect = () => {
        setMultiSelect((prev) => !prev);
    };

    const handleSelectTable = async (table) => {
        if (!selectedTimeSlotId) {
            toast.error('Please select a date and time slot first.');
            return;
        }
        const useMulti = effectiveMultiSelect;
        setSelectingId(String(table._id));
        try {
            const { data } = await api.post('/public/tables/select', {
                date: form.date,
                timeSlotId: selectedTimeSlotId,
                seatId: table._id,
                sessionId: sessionIdRef.current,
                guests: Number(form.guests) || 1,
                multiSelect: useMulti,
            });
            setSelectedTableIds((prev) =>
                useMulti
                    ? prev.includes(String(table._id))
                        ? prev
                        : [...prev, String(table._id)]
                    : [String(table._id)]
            );
            setHoldExpiresAt(data?.hold?.expiresAt || null);
            if (data?.tablesData) {
                setTablesData(data.tablesData);
            }
            setForm((p) => ({
                ...p,
                preferredSeating: table.area || table.category || p.preferredSeating,
            }));
            toast.success(`Table ${table.seatNumber} (${table.capacity} seats) selected!`);
        } catch (err) {
            toast.error(getErrorMessage(err));
            if (err?.response?.data?.tablesData) {
                setTablesData(err.response.data.tablesData);
            } else {
                fetchAvailabilityAndTables();
            }
        } finally {
            setSelectingId('');
        }
    };

    const handleClearTableSelection = async (table) => {
        const targetId = table?._id || null;
        if (selectedTableIds.length === 0 && !targetId) return;
        setSelectingId(targetId ? String(targetId) : 'all');
        try {
            const { data } = await api.post('/public/tables/release', {
                date: form.date,
                timeSlotId: selectedTimeSlotId,
                seatId: targetId,
                sessionId: sessionIdRef.current,
                guests: Number(form.guests) || 1,
                multiSelect: effectiveMultiSelect,
            });
            if (targetId) {
                setSelectedTableIds((prev) => {
                    const next = prev.filter((id) => String(id) !== String(targetId));
                    if (next.length === 0) setHoldExpiresAt(null);
                    return next;
                });
            } else {
                setSelectedTableIds([]);
                setHoldExpiresAt(null);
            }
            if (data?.tablesData) {
                setTablesData(data.tablesData);
            }
        } catch (err) {
            toast.error(getErrorMessage(err));
        } finally {
            setSelectingId('');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const totalTablesConfigured = tablesData?.summary?.totalTables || 0;
        const guestCount = Math.max(1, Number(form.guests) || 1);

        if (totalTablesConfigured > 0 && selectedTables.length === 0) {
            toast.error('Please select an available green table from the floor plan first.');
            return;
        }
        if (selectedTables.length > 0 && totalSelectedCapacity < guestCount) {
            toast.error(
                `Selected tables hold ${totalSelectedCapacity} seats, which is less than ${guestCount} guests. Enable "Combine Multiple Tables" or adjust seat count.`
            );
            return;
        }

        setSubmitting(true);
        setSubmitted(null);
        try {
            const { data } = await api.post('/public/reservations', {
                ...form,
                timeSlotId: selectedTimeSlotId,
                guests: guestCount,
                seatId: selectedTables[0]?._id || null,
                seatIds: selectedTables.map((t) => t._id),
                sessionId: sessionIdRef.current,
            });
            setSubmitted(data);
            setAvailability(data.availability);
            if (data.tablesData) setTablesData(data.tablesData);
            setSelectedTableIds([]);
            setHoldExpiresAt(null);
            setForm((p) => ({ ...p, specialRequest: '' }));
            toast.success(data.message);
        } catch (err) {
            toast.error(getErrorMessage(err));
            if (err?.response?.data?.availability) {
                setAvailability(err.response.data.availability);
            }
            if (err?.response?.data?.tablesData) {
                setTablesData(err.response.data.tablesData);
            } else {
                fetchAvailabilityAndTables();
            }
        } finally {
            setSubmitting(false);
        }
    };

    const handleTrack = async (e) => {
        e.preventDefault();
        setTrackError('');
        setTracked(null);
        try {
            const { data } = await api.get(
                `/public/reservations/track/${encodeURIComponent(trackCode.trim().toUpperCase())}`
            );
            setTracked(data);
        } catch (err) {
            setTrackError(getErrorMessage(err));
        }
    };

    const bannerStyles = {
        available: 'border-emerald-200 bg-emerald-50 text-emerald-800',
        limited: 'border-amber-200 bg-amber-50 text-amber-800',
        full: 'border-rose-200 bg-rose-50 text-rose-800',
    };

    const summary = tablesData?.summary || {
        totalTables: 0,
        bookedTables: 0,
        availableTables: 0,
        selectedTables: 0,
    };
    const displayedSelectedCount =
        selectedTables.length > 0 ? selectedTables.length : summary.selectedTables || 0;
    const numericGuests = Math.max(1, Number(form.guests) || 1);
    const needsMoreSeats = selectedTables.length > 0 && totalSelectedCapacity < numericGuests;

    return (
        <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                    <span className="text-xs font-extrabold uppercase tracking-[0.25em] text-orange-600">
                        ONLINE TABLE BOOKING
                    </span>
                    <h1 className="mt-2 text-3xl font-extrabold text-neutral-900 sm:text-4xl">
                        Select Your Table &amp; Reserve
                    </h1>
                    <p className="mt-2 text-sm text-neutral-600">
                        Pick your preferred date, time slot, and table on our live floor plan — no login
                        required.
                    </p>
                </div>

                {/* Quick Date / Slot / Guests Bar for Floor Plan */}
                <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-neutral-200 bg-white p-3 shadow-sm sm:grid-cols-3">
                    <div>
                        <label className="mb-1 block text-[11px] font-bold uppercase text-neutral-500">
                            Date
                        </label>
                        <input
                            type="date"
                            min={getToday()}
                            value={form.date}
                            onChange={(e) => handleDateChange(e.target.value)}
                            className="w-full rounded-xl border border-neutral-300 px-3 py-1.5 text-xs font-semibold focus:border-orange-500 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-[11px] font-bold uppercase text-neutral-500">
                            Time Slot
                        </label>
                        <select
                            value={selectedTimeSlotId}
                            onChange={(e) => handleTimeSlotChange(e.target.value)}
                            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold focus:border-orange-500 focus:outline-none"
                        >
                            {timeSlots.map((slot) => (
                                <option key={slot._id} value={slot._id}>
                                    {slot.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="mb-1 block text-[11px] font-bold uppercase text-neutral-500">
                            Guests
                        </label>
                        <input
                            type="number"
                            min={1}
                            value={form.guests}
                            onChange={(e) => handleGuestsChange(e.target.value)}
                            className="w-full rounded-xl border border-neutral-300 px-3 py-1.5 text-xs font-semibold focus:border-orange-500 focus:outline-none"
                        />
                    </div>
                </div>
            </div>

            {/* 1. Interactive Restaurant Floor Plan ABOVE the Reservation Form */}
            <TableFloorPlan
                tablesData={tablesData}
                loading={tablesLoading}
                error={tablesError}
                selectedTables={selectedTables}
                selectingId={selectingId}
                holdExpiresAt={holdExpiresAt}
                guests={form.guests}
                multiSelect={effectiveMultiSelect}
                onGuestsChange={handleGuestsChange}
                onToggleMultiSelect={handleToggleMultiSelect}
                onSelectTable={handleSelectTable}
                onClearSelection={handleClearTableSelection}
                onRetry={() => {
                    if (timeSlots.length === 0) refreshData();
                    fetchAvailabilityAndTables();
                }}
            />

            {/* 2. Availability Summary + Integrated Reservation Form */}
            <div className="grid gap-8 lg:grid-cols-5">
                <div className="space-y-5 lg:col-span-2">
                    <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
                        <h2 className="flex items-center gap-2 text-base font-bold text-neutral-900">
                            <Clock className="text-orange-500" size={18} /> Live Table &amp; Seat Availability
                        </h2>

                        {/* Upgraded Table Availability Summary */}
                        <div className="mt-4 grid grid-cols-2 gap-2.5 text-center">
                            <div className="rounded-xl border border-neutral-200/70 bg-[#faf6f0] p-3">
                                <p className="text-xs font-medium text-neutral-500">Total Tables</p>
                                <p className="mt-0.5 text-xl font-extrabold text-neutral-950">
                                    {summary.totalTables}
                                </p>
                            </div>
                            <div className="rounded-xl border border-rose-200/70 bg-rose-50/70 p-3">
                                <p className="text-xs font-medium text-rose-700">Booked Tables</p>
                                <p className="mt-0.5 text-xl font-extrabold text-rose-600">
                                    {summary.bookedTables}
                                </p>
                            </div>
                            <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/70 p-3">
                                <p className="text-xs font-medium text-emerald-700">Available Tables</p>
                                <p className="mt-0.5 text-xl font-extrabold text-emerald-600">
                                    {summary.availableTables}
                                </p>
                            </div>
                            <div className="rounded-xl border border-orange-200 bg-orange-50 p-3">
                                <p className="text-xs font-medium text-orange-700">Selected Tables</p>
                                <p className="mt-0.5 text-xl font-extrabold text-orange-600">
                                    {displayedSelectedCount}
                                </p>
                            </div>
                        </div>

                        {availability ? (
                            <div className="mt-4 space-y-3">
                                <div
                                    className={`rounded-xl border p-3.5 text-sm font-semibold ${
                                        bannerStyles[availability.status] || 'border-neutral-200 bg-neutral-50'
                                    }`}
                                >
                                    <div className="flex items-start gap-2">
                                        {availability.status === 'full' ? (
                                            <AlertCircle size={18} className="mt-0.5 shrink-0" />
                                        ) : (
                                            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                                        )}
                                        <div>
                                            <p>{availability.message}</p>
                                            {availability.status === 'limited' && (
                                                <p className="mt-1 text-xs">{availability.seatCountMessage}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                                    <div className="rounded-xl bg-[#faf6f0] p-2.5">
                                        <p className="text-neutral-500">Total Seats</p>
                                        <p className="text-base font-extrabold">{availability.totalCapacity}</p>
                                    </div>
                                    <div className="rounded-xl bg-[#faf6f0] p-2.5">
                                        <p className="text-neutral-500">Reserved</p>
                                        <p className="text-base font-extrabold text-orange-600">
                                            {availability.reservedSeats}
                                        </p>
                                    </div>
                                    <div className="rounded-xl bg-[#faf6f0] p-2.5">
                                        <p className="text-neutral-500">Open Seats</p>
                                        <p className="text-base font-extrabold text-emerald-600">
                                            {availability.availableSeats}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <p className="mt-4 text-sm text-neutral-500">Select a date and time slot.</p>
                        )}
                    </div>

                    {submitted?.reservation && (
                        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-sm text-emerald-900">
                            <p className="font-bold">{submitted.message}</p>
                            <p className="mt-2">
                                Reservation ID:{' '}
                                <code className="rounded bg-white px-2 py-0.5 font-bold">
                                    {submitted.reservation.reservationId}
                                </code>
                            </p>
                            {submitted.reservation.tableNumber && (
                                <p className="mt-1">
                                    Assigned Table:{' '}
                                    <strong>
                                        {submitted.reservation.tableNumber} (
                                        {submitted.reservation.tableCapacity} Seats)
                                    </strong>
                                </p>
                            )}
                            <p className="mt-1">
                                Status: <strong>{submitted.reservation.status}</strong>
                            </p>
                            {submitted.reservation.adminNote && (
                                <p className="mt-2 rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 font-semibold text-orange-900">
                                    Message from Restaurant: {submitted.reservation.adminNote}
                                </p>
                            )}
                        </div>
                    )}
                </div>

                {/* Reservation Form */}
                <form
                    onSubmit={handleSubmit}
                    className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm lg:col-span-3"
                >
                    <h2 className="mb-4 text-lg font-extrabold text-neutral-900">
                        Reservation Details
                    </h2>

                    {/* Selected Table Summary Fields inside Form */}
                    <div className="mb-5 grid gap-3 rounded-2xl border border-orange-200 bg-[#faf6f0] p-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-neutral-700">
                                <Armchair size={13} className="text-orange-600" />
                                Selected Table Number *
                            </label>
                            <input
                                type="text"
                                readOnly
                                value={
                                    selectedTables.length > 0
                                        ? selectedTables.map((t) => t.seatNumber).join(', ')
                                        : ''
                                }
                                placeholder="Pick a green table above"
                                className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-sm font-bold text-neutral-900 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-neutral-700">
                                <Users size={13} className="text-orange-600" />
                                Selected Table Capacity
                            </label>
                            <input
                                type="text"
                                readOnly
                                value={
                                    selectedTables.length > 0
                                        ? `${totalSelectedCapacity} Seats (${
                                              selectedTables.length === 1
                                                  ? selectedTables[0].area || selectedTables[0].category
                                                  : `${selectedTables.length} tables combined`
                                          })`
                                        : ''
                                }
                                placeholder="Auto-filled on selection"
                                className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-sm font-semibold text-neutral-700 focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-bold text-neutral-700">
                                Customer Name *
                            </label>
                            <input
                                type="text"
                                required
                                value={form.name}
                                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                                placeholder="Full name"
                                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-bold text-neutral-700">
                                Mobile Number *
                            </label>
                            <input
                                type="tel"
                                required
                                value={form.phone}
                                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                                placeholder="9876543210"
                                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-bold text-neutral-700">
                                Email Address *
                            </label>
                            <input
                                type="email"
                                required
                                value={form.email}
                                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                                placeholder="you@example.com"
                                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-bold text-neutral-700">
                                Reservation Date *
                            </label>
                            <input
                                type="date"
                                required
                                min={getToday()}
                                value={form.date}
                                onChange={(e) => handleDateChange(e.target.value)}
                                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-bold text-neutral-700">
                                Time Slot *
                            </label>
                            <select
                                value={selectedTimeSlotId}
                                onChange={(e) => handleTimeSlotChange(e.target.value)}
                                className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
                            >
                                {timeSlots.map((slot) => (
                                    <option key={slot._id} value={slot._id}>
                                        {slot.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 flex items-center gap-1 text-xs font-bold text-neutral-700">
                                <Users size={13} /> Number of Guests / Seats *
                            </label>
                            <div className="flex items-center overflow-hidden rounded-xl border border-neutral-300 bg-white focus-within:border-orange-500">
                                <button
                                    type="button"
                                    aria-label="Decrease guests"
                                    onClick={() => handleGuestsChange(Math.max(1, numericGuests - 1))}
                                    className="px-3 py-2.5 text-neutral-600 hover:bg-neutral-100"
                                >
                                    <Minus size={14} />
                                </button>
                                <input
                                    type="number"
                                    min={1}
                                    required
                                    value={form.guests}
                                    onChange={(e) => handleGuestsChange(e.target.value)}
                                    className="w-full px-2 py-2.5 text-center text-sm font-bold focus:outline-none"
                                />
                                <button
                                    type="button"
                                    aria-label="Increase guests"
                                    onClick={() => handleGuestsChange(numericGuests + 1)}
                                    className="px-3 py-2.5 text-neutral-600 hover:bg-neutral-100"
                                >
                                    <Plus size={14} />
                                </button>
                            </div>
                        </div>
                        <div className="sm:col-span-2">
                            <label className="mb-1 block text-xs font-bold text-neutral-700">
                                Preferred Seating
                            </label>
                            <select
                                value={form.preferredSeating}
                                onChange={(e) => setForm((p) => ({ ...p, preferredSeating: e.target.value }))}
                                className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
                            >
                                <option value="Any">Any Available Seating</option>
                                {seatingCategories.map((c) => (
                                    <option key={c.category} value={c.category}>
                                        {c.category} ({c.capacity} seats)
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="sm:col-span-2">
                            <label className="mb-1 block text-xs font-bold text-neutral-700">
                                Special Requests
                            </label>
                            <textarea
                                rows={2}
                                value={form.specialRequest}
                                onChange={(e) => setForm((p) => ({ ...p, specialRequest: e.target.value }))}
                                placeholder="Birthday setup, window seat, dietary notes..."
                                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
                            />
                        </div>
                    </div>

                    {summary.totalTables > 0 && selectedTables.length === 0 && (
                        <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800">
                            Please select an available green table on the floor plan above before submitting.
                        </p>
                    )}

                    {needsMoreSeats && (
                        <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-800">
                            Selected table capacity ({totalSelectedCapacity} seats) is smaller than{' '}
                            {numericGuests} guests. Turn on <strong>Combine Multiple Tables</strong> to add another
                            table or adjust your seat count.
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={
                            submitting ||
                            !availability?.canBook ||
                            (summary.totalTables > 0 && selectedTables.length === 0) ||
                            needsMoreSeats
                        }
                        className="mt-5 w-full rounded-xl bg-orange-500 py-3 text-sm font-bold text-white transition hover:bg-neutral-950 disabled:cursor-not-allowed disabled:bg-neutral-300"
                    >
                        {submitting
                            ? 'Confirming Table...'
                            : selectedTables.length > 0
                              ? `Confirm Reservation • Table ${selectedTables
                                    .map((t) => t.seatNumber)
                                    .join(', ')} (${numericGuests} Seats)`
                              : 'Select a Table Above to Reserve'}
                    </button>
                </form>
            </div>

            {/* Manage & Modify Existing Reservation */}
            <ManageReservationPanel
                timeSlots={timeSlots}
                seatingCategories={seatingCategories}
                socket={socket}
                initialReservationId={submitted?.reservation?.reservationId || ''}
                onReservationModified={fetchAvailabilityAndTables}
            />

            {/* Track Existing Reservation */}
            <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold text-neutral-900">Track Existing Reservation</h2>
                <form onSubmit={handleTrack} className="mt-4 flex max-w-md gap-2">
                    <input
                        type="text"
                        required
                        value={trackCode}
                        onChange={(e) => setTrackCode(e.target.value)}
                        placeholder="RES-20261207-0001"
                        className="flex-1 rounded-xl border border-neutral-300 px-3.5 py-2 text-sm uppercase"
                    />
                    <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-950 px-4 py-2 text-sm font-bold text-white hover:bg-orange-500"
                    >
                        <Search size={15} /> Check
                    </button>
                </form>
                {trackError && <p className="mt-3 text-sm text-rose-600">{trackError}</p>}
                {tracked && (
                    <div className="mt-4 space-y-2 rounded-xl bg-[#faf6f0] p-4 text-sm">
                        <p>
                            <strong>{tracked.reservationId}</strong> — {tracked.name} ({tracked.guests} guests)
                            {tracked.tableNumber ? ` • Table ${tracked.tableNumber}` : ''} • {tracked.date} (
                            {tracked.timeSlot}) • Status: <strong>{tracked.status}</strong>
                        </p>
                        {tracked.adminNote && (
                            <p className="rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 font-semibold text-orange-900">
                                Message from Restaurant: {tracked.adminNote}
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
