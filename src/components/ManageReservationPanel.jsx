import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    Armchair,
    Calendar,
    CheckCircle2,
    Clock,
    Edit3,
    History,
    ShieldCheck,
    Users,
    X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import TableFloorPlan from './TableFloorPlan';

const MODIFIABLE_STATUSES = ['Pending', 'Approved', 'Confirmed'];

const getToday = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
};

const getManageSessionId = () => {
    const key = 'foodhub_manage_table_session_id';
    try {
        const existing = sessionStorage.getItem(key);
        if (existing) return existing;
        const generated =
            typeof crypto !== 'undefined' && crypto.randomUUID
                ? `mod-${crypto.randomUUID()}`
                : `mod-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        sessionStorage.setItem(key, generated);
        return generated;
    } catch {
        return `mod-${Date.now()}`;
    }
};

export default function ManageReservationPanel({
    timeSlots = [],
    seatingCategories = [],
    socket,
    initialReservationId = '',
    onReservationModified,
}) {
    const sessionIdRef = useRef(getManageSessionId());

    const [reservationIdInput, setReservationIdInput] = useState('');
    const [verificationInput, setVerificationInput] = useState('');
    const effectiveReservationId = reservationIdInput || initialReservationId;
    const [verifying, setVerifying] = useState(false);
    const [verifyError, setVerifyError] = useState('');

    const [managedReservation, setManagedReservation] = useState(null);
    const [manageToken, setManageToken] = useState('');

    const [editingMode, setEditingMode] = useState(false);
    const [editForm, setEditForm] = useState({
        date: getToday(),
        timeSlotId: '',
        guests: 2,
        preferredSeating: 'Any',
        specialRequest: '',
    });

    const [tablesData, setTablesData] = useState(null);
    const [tablesLoading, setTablesLoading] = useState(false);
    const [tablesError, setTablesError] = useState('');
    const [selectedTableIds, setSelectedTableIds] = useState([]);
    const [multiSelect, setMultiSelect] = useState(false);
    const [selectingId, setSelectingId] = useState('');
    const [holdExpiresAt, setHoldExpiresAt] = useState(null);

    const [saving, setSaving] = useState(false);
    const [updateSuccess, setUpdateSuccess] = useState(null);

    const fetchTablesForEdit = useCallback(
        async (dateVal, slotIdVal, guestsVal, combineVal, tokenVal) => {
            if (!dateVal || !slotIdVal || !tokenVal) return;
            setTablesLoading(true);
            setTablesError('');
            try {
                const { data } = await api.get('/public/tables', {
                    params: {
                        date: dateVal,
                        timeSlotId: slotIdVal,
                        guests: guestsVal,
                        sessionId: sessionIdRef.current,
                        allowCombine: combineVal ? 'true' : 'false',
                        manageToken: tokenVal,
                    },
                });
                setTablesData(data);

                const serverHeld = data?.tables?.filter((t) => t.status === 'selected') || [];
                if (serverHeld.length > 0) {
                    setSelectedTableIds(serverHeld.map((t) => String(t._id)));
                    setHoldExpiresAt(serverHeld[0]?.holdExpiresAt || null);
                } else {
                    setSelectedTableIds((prev) =>
                        prev.filter((id) =>
                            data?.tables?.some((t) => String(t._id) === String(id) && t.selectable)
                        )
                    );
                }
            } catch (err) {
                setTablesError(getErrorMessage(err, 'Unable to load updated table availability.'));
            } finally {
                setTablesLoading(false);
            }
        },
        []
    );

    useEffect(() => {
        if (!editingMode || !manageToken) return;
        const timer = setTimeout(() => {
            fetchTablesForEdit(
                editForm.date,
                editForm.timeSlotId,
                editForm.guests,
                multiSelect,
                manageToken
            );
        }, 0);
        return () => clearTimeout(timer);
    }, [editingMode, editForm.date, editForm.timeSlotId, editForm.guests, multiSelect, manageToken, fetchTablesForEdit]);

    useEffect(() => {
        if (!socket || !managedReservation) return undefined;
        const onReservationUpdated = (updated) => {
            if (
                updated &&
                (updated._id === managedReservation._id ||
                    updated.reservationId === managedReservation.reservationId)
            ) {
                setManagedReservation(updated);
            }
        };
        const onTableUpdate = () => {
            if (editingMode && manageToken) {
                fetchTablesForEdit(
                    editForm.date,
                    editForm.timeSlotId,
                    editForm.guests,
                    multiSelect,
                    manageToken
                );
            }
        };
        socket.on('reservationUpdated', onReservationUpdated);
        socket.on('tableAvailabilityUpdated', onTableUpdate);
        return () => {
            socket.off('reservationUpdated', onReservationUpdated);
            socket.off('tableAvailabilityUpdated', onTableUpdate);
        };
    }, [
        socket,
        managedReservation,
        editingMode,
        manageToken,
        editForm.date,
        editForm.timeSlotId,
        editForm.guests,
        multiSelect,
        fetchTablesForEdit,
    ]);

    const selectedTables = useMemo(() => {
        if (!tablesData?.tables || selectedTableIds.length === 0) return [];
        const idSet = new Set(selectedTableIds.map(String));
        return tablesData.tables.filter((t) => idSet.has(String(t._id)));
    }, [selectedTableIds, tablesData]);

    const totalSelectedCapacity = useMemo(
        () => selectedTables.reduce((sum, t) => sum + Number(t.capacity || 0), 0),
        [selectedTables]
    );
    const effectiveMultiSelect = multiSelect || Boolean(tablesData?.combineSuggested);
    const numericGuests = Math.max(1, Number(editForm.guests) || 1);

    const handleVerifyLookup = async (e) => {
        e.preventDefault();
        setVerifying(true);
        setVerifyError('');
        setUpdateSuccess(null);
        setEditingMode(false);
        try {
            const { data } = await api.post('/public/reservations/manage/verify', {
                reservationId: effectiveReservationId.trim().toUpperCase(),
                verification: verificationInput.trim(),
            });
            setManagedReservation(data.reservation);
            setManageToken(data.manageToken);
            toast.success(`Verified reservation ${data.reservation.reservationId}`);
        } catch (err) {
            setManagedReservation(null);
            setManageToken('');
            setVerifyError(getErrorMessage(err));
        } finally {
            setVerifying(false);
        }
    };

    const handleStartModify = () => {
        if (!managedReservation) return;
        const currentSeatIds =
            Array.isArray(managedReservation.seatIds) && managedReservation.seatIds.length > 0
                ? managedReservation.seatIds.map(String)
                : managedReservation.seatId
                  ? [String(managedReservation.seatId)]
                  : [];

        setEditForm({
            date: managedReservation.date || getToday(),
            timeSlotId: managedReservation.timeSlotId || timeSlots[0]?._id || '',
            guests: managedReservation.guests || 2,
            preferredSeating: managedReservation.preferredSeating || 'Any',
            specialRequest: managedReservation.specialRequest || '',
        });
        setSelectedTableIds(currentSeatIds);
        setMultiSelect(currentSeatIds.length > 1);
        setHoldExpiresAt(null);
        setUpdateSuccess(null);
        setEditingMode(true);
    };

    const releaseManageHold = async (dateVal, slotId, tableId = null) => {
        if (!dateVal) return;
        try {
            await api.post('/public/tables/release', {
                date: dateVal,
                timeSlotId: slotId,
                seatId: tableId,
                sessionId: sessionIdRef.current,
                guests: numericGuests,
                multiSelect: effectiveMultiSelect,
                manageToken,
            });
        } catch {
            // Silent cleanup
        }
    };

    const handleEditDateChange = (nextDate) => {
        releaseManageHold(editForm.date, editForm.timeSlotId, null);
        setSelectedTableIds([]);
        setHoldExpiresAt(null);
        setEditForm((p) => ({ ...p, date: nextDate }));
    };

    const handleEditSlotChange = (nextSlotId) => {
        releaseManageHold(editForm.date, editForm.timeSlotId, null);
        setSelectedTableIds([]);
        setHoldExpiresAt(null);
        setEditForm((p) => ({ ...p, timeSlotId: nextSlotId }));
    };

    const handleEditGuestsChange = (nextGuests) => {
        const sanitized =
            nextGuests === '' ? '' : Math.max(1, Number.parseInt(nextGuests, 10) || 1);
        setEditForm((p) => ({ ...p, guests: sanitized }));
    };

    const handleSelectTable = async (table) => {
        setSelectingId(String(table._id));
        try {
            const { data } = await api.post('/public/tables/select', {
                date: editForm.date,
                timeSlotId: editForm.timeSlotId,
                seatId: table._id,
                sessionId: sessionIdRef.current,
                guests: numericGuests,
                multiSelect: effectiveMultiSelect,
                manageToken,
            });
            setSelectedTableIds((prev) =>
                effectiveMultiSelect
                    ? prev.includes(String(table._id))
                        ? prev
                        : [...prev, String(table._id)]
                    : [String(table._id)]
            );
            setHoldExpiresAt(data?.hold?.expiresAt || null);
            if (data?.tablesData) setTablesData(data.tablesData);
            setEditForm((p) => ({
                ...p,
                preferredSeating: table.area || table.category || p.preferredSeating,
            }));
            toast.success(`Selected Table ${table.seatNumber} (${table.capacity} seats)`);
        } catch (err) {
            toast.error(getErrorMessage(err));
            fetchTablesForEdit(
                editForm.date,
                editForm.timeSlotId,
                editForm.guests,
                multiSelect,
                manageToken
            );
        } finally {
            setSelectingId('');
        }
    };

    const handleClearTable = async (table) => {
        const targetId = table?._id || null;
        setSelectingId(targetId ? String(targetId) : 'all');
        try {
            const { data } = await api.post('/public/tables/release', {
                date: editForm.date,
                timeSlotId: editForm.timeSlotId,
                seatId: targetId,
                sessionId: sessionIdRef.current,
                guests: numericGuests,
                multiSelect: effectiveMultiSelect,
                manageToken,
            });
            if (targetId) {
                setSelectedTableIds((prev) => prev.filter((id) => String(id) !== String(targetId)));
            } else {
                setSelectedTableIds([]);
                setHoldExpiresAt(null);
            }
            if (data?.tablesData) setTablesData(data.tablesData);
        } catch (err) {
            toast.error(getErrorMessage(err));
        } finally {
            setSelectingId('');
        }
    };

    const handleSaveModification = async (e) => {
        e.preventDefault();
        if (!managedReservation || !manageToken) return;

        const totalTablesConfigured = tablesData?.summary?.totalTables || 0;
        if (totalTablesConfigured > 0 && selectedTables.length === 0) {
            toast.error('Please select an available green or orange table from the floor plan.');
            return;
        }
        if (selectedTables.length > 0 && totalSelectedCapacity < numericGuests) {
            toast.error(
                `Selected table capacity (${totalSelectedCapacity} seats) is smaller than ${numericGuests} guests.`
            );
            return;
        }

        setSaving(true);
        try {
            const { data } = await api.put(
                `/reservations/${encodeURIComponent(managedReservation.reservationId)}`,
                {
                    manageToken,
                    date: editForm.date,
                    timeSlotId: editForm.timeSlotId,
                    guests: numericGuests,
                    seatId: selectedTables[0]?._id || null,
                    seatIds: selectedTables.map((t) => t._id),
                    preferredSeating: editForm.preferredSeating,
                    specialRequest: editForm.specialRequest,
                    sessionId: sessionIdRef.current,
                },
                {
                    headers: { 'x-manage-token': manageToken },
                }
            );

            setManagedReservation(data.reservation);
            if (data.manageToken) setManageToken(data.manageToken);
            if (data.tablesData) setTablesData(data.tablesData);
            setEditingMode(false);
            setHoldExpiresAt(null);
            setUpdateSuccess({
                message: data.message,
                reservation: data.reservation,
            });
            toast.success(data.message);
            if (typeof onReservationModified === 'function') {
                onReservationModified();
            }
        } catch (err) {
            toast.error(getErrorMessage(err));
            if (err?.response?.data?.tablesData) {
                setTablesData(err.response.data.tablesData);
            }
        } finally {
            setSaving(false);
        }
    };

    const canModify =
        managedReservation && MODIFIABLE_STATUSES.includes(managedReservation.status);
    const needsMoreSeats = selectedTables.length > 0 && totalSelectedCapacity < numericGuests;

    return (
        <div
            id="manage-reservation"
            className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8"
        >
            <div className="flex flex-col gap-2 border-b border-neutral-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-orange-600">
                        <ShieldCheck size={14} /> Manage Reservation
                    </span>
                    <h2 className="mt-1 text-2xl font-extrabold text-neutral-950">
                        Retrieve &amp; Modify Your Booking
                    </h2>
                    <p className="mt-1 text-xs text-neutral-600 sm:text-sm">
                        Enter your Reservation ID and your registered email or mobile number to verify
                        ownership and update guests, table, date, or time slot.
                    </p>
                </div>
            </div>

            {/* Ownership Verification Lookup Form */}
            <form onSubmit={handleVerifyLookup} className="mt-5 grid gap-3 sm:grid-cols-5">
                <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-bold text-neutral-700">
                        Reservation ID *
                    </label>
                    <input
                        type="text"
                        required
                        value={effectiveReservationId}
                        onChange={(e) => setReservationIdInput(e.target.value)}
                        placeholder="RES-20261207-0001"
                        className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm uppercase focus:border-orange-500 focus:outline-none"
                    />
                </div>
                <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-bold text-neutral-700">
                        Registered Email or Mobile Number *
                    </label>
                    <input
                        type="text"
                        required
                        value={verificationInput}
                        onChange={(e) => setVerificationInput(e.target.value)}
                        placeholder="you@example.com or 9876543210"
                        className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
                    />
                </div>
                <div className="flex items-end">
                    <button
                        type="submit"
                        disabled={verifying}
                        className="w-full rounded-xl bg-neutral-950 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-orange-500 disabled:opacity-60"
                    >
                        {verifying ? 'Verifying...' : 'Manage Booking'}
                    </button>
                </div>
            </form>

            {verifyError && (
                <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
                    {verifyError}
                </p>
            )}

            {/* Updated Reservation Confirmation */}
            {updateSuccess?.reservation && (
                <div className="mt-5 rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-sm text-emerald-950">
                    <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-600" size={20} />
                        <div className="space-y-1">
                            <p className="text-base font-extrabold">{updateSuccess.message}</p>
                            <p>
                                Reservation ID (Preserved):{' '}
                                <code className="rounded bg-white px-2 py-0.5 font-bold">
                                    {updateSuccess.reservation.reservationId}
                                </code>
                            </p>
                            <p>
                                Updated Table:{' '}
                                <strong>
                                    {updateSuccess.reservation.tableNumber
                                        ? `Table ${updateSuccess.reservation.tableNumber} (${updateSuccess.reservation.tableCapacity} Seats)`
                                        : 'Any Available'}
                                </strong>{' '}
                                • Guests: <strong>{updateSuccess.reservation.guests}</strong>
                            </p>
                            <p>
                                Schedule: <strong>{updateSuccess.reservation.date}</strong> (
                                <strong>{updateSuccess.reservation.timeSlot}</strong>) • Status:{' '}
                                <strong>{updateSuccess.reservation.status}</strong>
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Verified Reservation Card */}
            {managedReservation && (
                <div className="mt-6 space-y-6">
                    <div className="rounded-2xl border border-neutral-200 bg-[#faf6f0] p-5 sm:p-6">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <code className="rounded-lg bg-neutral-950 px-2.5 py-1 text-xs font-extrabold text-orange-400">
                                        {managedReservation.reservationId}
                                    </code>
                                    <span className="rounded-full bg-orange-100 px-3 py-0.5 text-xs font-bold text-orange-800">
                                        {managedReservation.status}
                                    </span>
                                    {managedReservation.modificationCount > 0 && (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-neutral-700">
                                            <History size={12} /> Modified{' '}
                                            {managedReservation.modificationCount}x
                                        </span>
                                    )}
                                </div>
                                <h3 className="mt-2.5 text-xl font-extrabold text-neutral-950">
                                    {managedReservation.name}
                                </h3>
                            </div>

                            {!editingMode ? (
                                canModify ? (
                                    <button
                                        type="button"
                                        onClick={handleStartModify}
                                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-500/20 transition hover:bg-neutral-950"
                                    >
                                        <Edit3 size={15} />
                                        Modify Reservation
                                    </button>
                                ) : (
                                    <span className="rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-500">
                                        Cannot modify ({managedReservation.status})
                                    </span>
                                )
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => {
                                        releaseManageHold(editForm.date, editForm.timeSlotId, null);
                                        setEditingMode(false);
                                    }}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-neutral-700 hover:bg-neutral-100"
                                >
                                    <X size={14} /> Cancel Modification
                                </button>
                            )}
                        </div>

                        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="rounded-xl bg-white p-3.5">
                                <p className="flex items-center gap-1.5 text-xs font-semibold text-neutral-400">
                                    <Calendar size={13} className="text-orange-500" /> Booking Date
                                </p>
                                <p className="mt-1 text-sm font-extrabold text-neutral-900">
                                    {managedReservation.date}
                                </p>
                            </div>
                            <div className="rounded-xl bg-white p-3.5">
                                <p className="flex items-center gap-1.5 text-xs font-semibold text-neutral-400">
                                    <Clock size={13} className="text-orange-500" /> Booking Time
                                </p>
                                <p className="mt-1 text-sm font-extrabold text-neutral-900">
                                    {managedReservation.timeSlot}
                                </p>
                            </div>
                            <div className="rounded-xl bg-white p-3.5">
                                <p className="flex items-center gap-1.5 text-xs font-semibold text-neutral-400">
                                    <Armchair size={13} className="text-orange-500" /> Current Table
                                </p>
                                <p className="mt-1 text-sm font-extrabold text-neutral-900">
                                    {managedReservation.tableNumber
                                        ? `Table ${managedReservation.tableNumber}${
                                              managedReservation.tableCapacity
                                                  ? ` (${managedReservation.tableCapacity} Seats)`
                                                  : ''
                                          }`
                                        : 'Any Available'}
                                </p>
                            </div>
                            <div className="rounded-xl bg-white p-3.5">
                                <p className="flex items-center gap-1.5 text-xs font-semibold text-neutral-400">
                                    <Users size={13} className="text-orange-500" /> Guests
                                </p>
                                <p className="mt-1 text-sm font-extrabold text-neutral-900">
                                    {managedReservation.guests}{' '}
                                    {managedReservation.guests === 1 ? 'Guest' : 'Guests'} (
                                    {managedReservation.preferredSeating})
                                </p>
                            </div>
                        </div>

                        {managedReservation.adminNote && (
                            <p className="mt-3 rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2 text-xs font-semibold text-orange-900">
                                Message from Restaurant: {managedReservation.adminNote}
                            </p>
                        )}
                    </div>

                    {/* Interactive Modification Form & Floor Plan */}
                    {editingMode && (
                        <form onSubmit={handleSaveModification} className="space-y-6">
                            <div className="rounded-2xl border border-orange-200 bg-[#faf6f0] p-5">
                                <h4 className="mb-4 text-base font-extrabold text-neutral-900">
                                    Step 1: Update Date, Time Slot, Guests &amp; Preferences
                                </h4>
                                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                    <div>
                                        <label className="mb-1 block text-xs font-bold text-neutral-700">
                                            New Date *
                                        </label>
                                        <input
                                            type="date"
                                            required
                                            min={getToday()}
                                            value={editForm.date}
                                            onChange={(e) => handleEditDateChange(e.target.value)}
                                            className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-bold text-neutral-700">
                                            New Time Slot *
                                        </label>
                                        <select
                                            value={editForm.timeSlotId}
                                            onChange={(e) => handleEditSlotChange(e.target.value)}
                                            className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
                                        >
                                            {timeSlots.map((slot) => (
                                                <option key={slot._id} value={slot._id}>
                                                    {slot.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-bold text-neutral-700">
                                            Number of Guests *
                                        </label>
                                        <input
                                            type="number"
                                            min={1}
                                            required
                                            value={editForm.guests}
                                            onChange={(e) => handleEditGuestsChange(e.target.value)}
                                            className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-sm font-bold focus:border-orange-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-bold text-neutral-700">
                                            Preferred Seating
                                        </label>
                                        <select
                                            value={editForm.preferredSeating}
                                            onChange={(e) =>
                                                setEditForm((p) => ({
                                                    ...p,
                                                    preferredSeating: e.target.value,
                                                }))
                                            }
                                            className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
                                        >
                                            <option value="Any">Any Available Seating</option>
                                            {seatingCategories.map((c) => (
                                                <option key={c.category} value={c.category}>
                                                    {c.category} ({c.capacity} seats)
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="sm:col-span-2 lg:col-span-4">
                                        <label className="mb-1 block text-xs font-bold text-neutral-700">
                                            Special Requests
                                        </label>
                                        <input
                                            type="text"
                                            value={editForm.specialRequest}
                                            onChange={(e) =>
                                                setEditForm((p) => ({
                                                    ...p,
                                                    specialRequest: e.target.value,
                                                }))
                                            }
                                            placeholder="Dietary notes, celebration setup, seating preference..."
                                            className="w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
                                        />
                                    </div>
                                </div>
                            </div>

                            <TableFloorPlan
                                tablesData={tablesData}
                                loading={tablesLoading}
                                error={tablesError}
                                selectedTables={selectedTables}
                                selectingId={selectingId}
                                holdExpiresAt={holdExpiresAt}
                                guests={editForm.guests}
                                multiSelect={effectiveMultiSelect}
                                onGuestsChange={handleEditGuestsChange}
                                onToggleMultiSelect={() => setMultiSelect((p) => !p)}
                                onSelectTable={handleSelectTable}
                                onClearSelection={handleClearTable}
                                onRetry={() =>
                                    fetchTablesForEdit(
                                        editForm.date,
                                        editForm.timeSlotId,
                                        editForm.guests,
                                        multiSelect,
                                        manageToken
                                    )
                                }
                            />

                            {needsMoreSeats && (
                                <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-800">
                                    Selected table capacity ({totalSelectedCapacity} seats) is smaller than{' '}
                                    {numericGuests} guests. Select a larger table, combine tables, or reduce
                                    guest count.
                                </p>
                            )}

                            <div className="flex flex-wrap justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        releaseManageHold(editForm.date, editForm.timeSlotId, null);
                                        setEditingMode(false);
                                    }}
                                    className="rounded-xl border border-neutral-300 px-5 py-3 text-sm font-bold text-neutral-700 hover:bg-neutral-100"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={
                                        saving ||
                                        ((tablesData?.summary?.totalTables || 0) > 0 &&
                                            selectedTables.length === 0) ||
                                        needsMoreSeats
                                    }
                                    className="rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition hover:bg-neutral-950 disabled:cursor-not-allowed disabled:bg-neutral-300"
                                >
                                    {saving ? 'Updating Reservation...' : 'Save Updated Reservation'}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            )}
        </div>
    );
}
