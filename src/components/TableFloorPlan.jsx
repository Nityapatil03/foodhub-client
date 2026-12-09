import { useEffect, useMemo, useState } from 'react';
import {
    Armchair,
    Check,
    Clock,
    Compass,
    Layers,
    Lock,
    Minus,
    Plus,
    RefreshCw,
    Sparkles,
    Users,
    X,
} from 'lucide-react';

const AREA_ORDER = ['Window', 'Indoor', 'Outdoor', 'VIP'];

const AREA_META = {
    Window: {
        title: 'Window Seating',
        subtitle: 'Natural daylight & street-view ambience',
        badge: 'bg-amber-100 text-amber-800 border-amber-200',
    },
    Indoor: {
        title: 'Indoor Dining Hall',
        subtitle: 'Warm classic dining in the heart of FoodHub',
        badge: 'bg-neutral-100 text-neutral-800 border-neutral-200',
    },
    Outdoor: {
        title: 'Outdoor Patio',
        subtitle: 'Fresh open-air garden breeze',
        badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    },
    VIP: {
        title: 'VIP & Family Lounge',
        subtitle: 'Private celebration & large-group booths',
        badge: 'bg-orange-100 text-orange-800 border-orange-200',
    },
};

function formatCountdown(expiresAt) {
    if (!expiresAt) return '';
    const diffSec = Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000));
    const mins = Math.floor(diffSec / 60);
    const secs = diffSec % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
}

function TableButton({ table, isSelected, onClick, disabledAction }) {
    const isRound = table.shape === 'round';

    const status = isSelected ? 'selected' : table.status;

    const palette = {
        available: {
            card: 'border-emerald-500/80 bg-emerald-50/90 text-emerald-950 hover:-translate-y-1 hover:border-emerald-600 hover:bg-emerald-100 hover:shadow-lg hover:shadow-emerald-500/15 cursor-pointer',
            chair: 'bg-emerald-500/75',
            pill: 'bg-emerald-600 text-white',
            label: 'Available',
        },
        booked: {
            card: 'border-rose-300 bg-rose-50/90 text-rose-900 opacity-85 cursor-not-allowed',
            chair: 'bg-rose-300',
            pill: 'bg-rose-600 text-white',
            label: 'Booked',
        },
        selected: {
            card: 'border-orange-600 bg-orange-500 text-white shadow-xl shadow-orange-500/30 ring-4 ring-orange-200 -translate-y-1 cursor-pointer',
            chair: 'bg-orange-400',
            pill: 'bg-neutral-950 text-orange-400',
            label: 'Selected',
        },
        unavailable: {
            card: 'border-neutral-300 bg-neutral-100 text-neutral-500 opacity-80 cursor-not-allowed',
            chair: 'bg-neutral-300',
            pill: 'bg-neutral-400 text-white',
            label: 'Unavailable',
        },
    }[status] || {
        card: 'border-neutral-300 bg-neutral-100 text-neutral-500',
        chair: 'bg-neutral-300',
        pill: 'bg-neutral-400 text-white',
        label: 'Unavailable',
    };

    const chairCount = Math.min(Math.max(table.capacity || 2, 2), 8);
    const topChairs = Math.ceil(chairCount / 2);
    const bottomChairs = Math.floor(chairCount / 2);

    const canInteract = (table.selectable || isSelected) && !disabledAction;

    return (
        <button
            type="button"
            disabled={!canInteract}
            onClick={() => canInteract && onClick(table)}
            title={`${table.seatNumber} • ${table.capacity} Seats • ${table.area} • ${table.statusReason}`}
            className="group relative flex flex-col items-center focus:outline-none"
        >
            {/* Top chairs for rectangular tables */}
            {!isRound && (
                <div className="mb-1 flex gap-2">
                    {Array.from({ length: topChairs }).map((_, idx) => (
                        <span
                            key={`t-${idx}`}
                            className={`h-2 w-4 rounded-t-full transition-colors ${palette.chair}`}
                        />
                    ))}
                </div>
            )}

            {/* Table surface */}
            <div
                className={`relative flex flex-col items-center justify-center border-2 transition-all duration-200 ${
                    isRound
                        ? 'h-28 w-28 rounded-full p-3 sm:h-32 sm:w-32'
                        : 'h-24 w-36 rounded-2xl px-3 py-2.5 sm:h-28 sm:w-40'
                } ${palette.card}`}
            >
                {status === 'selected' && (
                    <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-neutral-950 text-orange-400 shadow">
                        <Check size={13} strokeWidth={3} />
                    </span>
                )}
                {status === 'booked' && (
                    <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-rose-600 text-white shadow">
                        <Lock size={11} />
                    </span>
                )}

                <span className="text-base font-extrabold tracking-tight sm:text-lg">
                    {table.seatNumber}
                </span>

                <span
                    className={`mt-0.5 inline-flex items-center gap-1 text-xs font-bold ${
                        status === 'selected' ? 'text-orange-50' : 'opacity-85'
                    }`}
                >
                    <Users size={11} />
                    {table.capacity} {table.capacity === 1 ? 'Seat' : 'Seats'}
                </span>

                <span
                    className={`mt-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${palette.pill}`}
                >
                    {palette.label}
                </span>
            </div>

            {/* Bottom chairs */}
            {!isRound ? (
                <div className="mt-1 flex gap-2">
                    {Array.from({ length: bottomChairs }).map((_, idx) => (
                        <span
                            key={`b-${idx}`}
                            className={`h-2 w-4 rounded-b-full transition-colors ${palette.chair}`}
                        />
                    ))}
                </div>
            ) : (
                <div className="mt-1.5 flex gap-1">
                    {Array.from({ length: Math.min(chairCount, 6) }).map((_, idx) => (
                        <span
                            key={`r-${idx}`}
                            className={`h-1.5 w-1.5 rounded-full transition-colors ${palette.chair}`}
                        />
                    ))}
                </div>
            )}

            {table.status === 'unavailable' && table.statusReason && (
                <span className="mt-1 max-w-[140px] truncate text-[10px] font-medium text-neutral-500">
                    {table.statusReason}
                </span>
            )}
        </button>
    );
}

export default function TableFloorPlan({
    tablesData,
    loading,
    error,
    selectedTables = [],
    selectingId,
    holdExpiresAt,
    guests,
    multiSelect,
    onGuestsChange,
    onToggleMultiSelect,
    onSelectTable,
    onClearSelection,
    onRetry,
}) {
    const [areaFilter, setAreaFilter] = useState('All');
    const [countdown, setCountdown] = useState('');

    const selectedIdSet = useMemo(
        () => new Set(selectedTables.map((t) => String(t._id))),
        [selectedTables]
    );
    const totalSelectedCapacity = useMemo(
        () => selectedTables.reduce((sum, t) => sum + Number(t.capacity || 0), 0),
        [selectedTables]
    );
    const numericGuests = Math.max(1, Number(guests) || 1);

    useEffect(() => {
        if (!holdExpiresAt) return undefined;
        const tick = () => setCountdown(formatCountdown(holdExpiresAt));
        const init = setTimeout(tick, 0);
        const timer = setInterval(tick, 1000);
        return () => {
            clearTimeout(init);
            clearInterval(timer);
        };
    }, [holdExpiresAt]);

    const tables = useMemo(() => tablesData?.tables || [], [tablesData]);

    const areasPresent = useMemo(() => {
        const set = new Set(tables.map((t) => t.area || 'Indoor'));
        return AREA_ORDER.filter((a) => set.has(a));
    }, [tables]);

    const groupedByArea = useMemo(() => {
        const groups = {};
        for (const area of AREA_ORDER) {
            const list = tables
                .filter((t) => (t.area || 'Indoor') === area)
                .sort((a, b) => {
                    const rowDiff = (a.position?.row ?? 0) - (b.position?.row ?? 0);
                    if (rowDiff !== 0) return rowDiff;
                    const colDiff = (a.position?.col ?? 0) - (b.position?.col ?? 0);
                    if (colDiff !== 0) return colDiff;
                    return a.seatNumber.localeCompare(b.seatNumber);
                });
            if (list.length > 0) groups[area] = list;
        }
        return groups;
    }, [tables]);

    const visibleAreas =
        areaFilter === 'All'
            ? Object.keys(groupedByArea)
            : Object.keys(groupedByArea).filter((a) => a === areaFilter);

    return (
        <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-7">
            {/* Header & Color Legend */}
            <div className="flex flex-col gap-4 border-b border-neutral-100 pb-5 lg:flex-row lg:items-center lg:justify-between">
                <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-orange-600">
                        <Compass size={14} /> Interactive Floor Plan
                    </span>
                    <h2 className="mt-1 text-xl font-extrabold text-neutral-950 sm:text-2xl">
                        Choose Your Table
                    </h2>
                    <p className="mt-0.5 text-xs text-neutral-500 sm:text-sm">
                        Select any green table that fits <strong>{guests}</strong>{' '}
                        {Number(guests) === 1 ? 'guest' : 'guests'}. Booked tables are locked for this time slot.
                    </p>
                </div>

                {/* Color Legend */}
                <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-neutral-200/80 bg-[#faf6f0] px-4 py-2.5 text-xs font-semibold text-neutral-700">
                    <span className="inline-flex items-center gap-1.5">
                        <span className="h-3.5 w-3.5 rounded bg-emerald-500" />
                        Available
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <span className="h-3.5 w-3.5 rounded bg-rose-500" />
                        Booked
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <span className="h-3.5 w-3.5 rounded bg-orange-500" />
                        Selected
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <span className="h-3.5 w-3.5 rounded bg-neutral-400" />
                        Unavailable
                    </span>
                </div>
            </div>

            {/* BookMyShow-style "How Many Seats?" Bar */}
            <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-orange-200/90 bg-[#faf6f0] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2.5">
                    <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-neutral-800">
                        <Users size={15} className="text-orange-600" />
                        How Many Seats?
                    </span>

                    <div className="flex flex-wrap items-center gap-1.5">
                        {[1, 2, 3, 4, 6, 8].map((count) => (
                            <button
                                key={count}
                                type="button"
                                onClick={() => onGuestsChange(count)}
                                className={`h-8 min-w-8 rounded-lg px-2.5 text-xs font-extrabold transition ${
                                    numericGuests === count
                                        ? 'bg-orange-500 text-white shadow-sm'
                                        : 'border border-neutral-300 bg-white text-neutral-800 hover:border-orange-400 hover:text-orange-600'
                                }`}
                            >
                                {count}
                            </button>
                        ))}
                    </div>

                    <div className="inline-flex items-center rounded-xl border border-neutral-300 bg-white p-0.5">
                        <button
                            type="button"
                            aria-label="Decrease seats"
                            onClick={() => onGuestsChange(Math.max(1, numericGuests - 1))}
                            className="rounded-lg p-1.5 text-neutral-700 hover:bg-neutral-100"
                        >
                            <Minus size={14} />
                        </button>
                        <input
                            type="number"
                            min={1}
                            aria-label="Number of seats"
                            value={guests}
                            onChange={(e) => onGuestsChange(e.target.value)}
                            className="w-12 bg-transparent text-center text-xs font-extrabold text-neutral-950 focus:outline-none"
                        />
                        <button
                            type="button"
                            aria-label="Increase seats"
                            onClick={() => onGuestsChange(numericGuests + 1)}
                            className="rounded-lg p-1.5 text-neutral-700 hover:bg-neutral-100"
                        >
                            <Plus size={14} />
                        </button>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onToggleMultiSelect}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                        multiSelect
                            ? 'border-orange-500 bg-orange-500 text-white shadow-sm'
                            : 'border-neutral-300 bg-white text-neutral-800 hover:border-orange-400 hover:text-orange-600'
                    }`}
                >
                    <Layers size={14} />
                    <span>{multiSelect ? 'Combine Tables: ON' : 'Combine Multiple Tables'}</span>
                </button>
            </div>

            {/* Area Filter Tabs */}
            {areasPresent.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => setAreaFilter('All')}
                            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                                areaFilter === 'All'
                                    ? 'bg-neutral-950 text-white'
                                    : 'bg-[#faf6f0] text-neutral-700 hover:bg-orange-100'
                            }`}
                        >
                            All Areas ({tables.length})
                        </button>
                        {areasPresent.map((area) => (
                            <button
                                key={area}
                                type="button"
                                onClick={() => setAreaFilter(area)}
                                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                                    areaFilter === area
                                        ? 'bg-orange-500 text-white'
                                        : 'bg-[#faf6f0] text-neutral-700 hover:bg-orange-100'
                                }`}
                            >
                                {area} ({groupedByArea[area]?.length || 0})
                            </button>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={onRetry}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-neutral-600 transition hover:border-orange-400 hover:text-orange-600"
                    >
                        <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
                        Refresh
                    </button>
                </div>
            )}

            {/* Floor Plan Canvas */}
            <div className="mt-5">
                {loading && tables.length === 0 ? (
                    <div className="grid grid-cols-2 gap-4 rounded-2xl bg-[#faf6f0] p-6 sm:grid-cols-4">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className="h-28 animate-pulse rounded-2xl bg-neutral-200/80" />
                        ))}
                    </div>
                ) : error ? (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-800">
                        <p className="font-semibold">{error}</p>
                        <button
                            type="button"
                            onClick={onRetry}
                            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-neutral-950 px-4 py-2 text-xs font-bold text-white hover:bg-orange-500"
                        >
                            <RefreshCw size={13} /> Retry Loading Tables
                        </button>
                    </div>
                ) : tables.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-neutral-300 bg-[#faf6f0] p-10 text-center text-sm text-neutral-600">
                        <Armchair className="mx-auto text-orange-500" size={30} />
                        <p className="mt-2 font-bold text-neutral-900">No restaurant tables configured yet</p>
                        <p className="mt-1 text-xs">
                            An admin can add tables from the Admin Dashboard → Seats &amp; Tables.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-6 rounded-2xl border border-neutral-200/80 bg-[#faf6f0] p-4 sm:p-6">
                        {/* Entrance / Window Architectural Cue */}
                        <div className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-widest text-neutral-500">
                            <span>Main Entrance &amp; Reception</span>
                            <span className="text-orange-600">Window View Frontage</span>
                        </div>

                        {visibleAreas.map((area) => {
                            const meta = AREA_META[area] || AREA_META.Indoor;
                            const areaTables = groupedByArea[area] || [];
                            return (
                                <div
                                    key={area}
                                    className="rounded-2xl border border-neutral-200/80 bg-white/85 p-4 sm:p-5"
                                >
                                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                                        <div>
                                            <h3 className="text-sm font-extrabold text-neutral-900 sm:text-base">
                                                {meta.title}
                                            </h3>
                                            <p className="text-xs text-neutral-500">{meta.subtitle}</p>
                                        </div>
                                        <span
                                            className={`rounded-full border px-3 py-0.5 text-[11px] font-bold ${meta.badge}`}
                                        >
                                            {areaTables.length} {areaTables.length === 1 ? 'Table' : 'Tables'}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 place-items-center gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4">
                                        {areaTables.map((table) => {
                                            const isSelected = selectedIdSet.has(String(table._id));
                                            return (
                                                <TableButton
                                                    key={table._id}
                                                    table={table}
                                                    isSelected={isSelected}
                                                    disabledAction={Boolean(selectingId)}
                                                    onClick={(clicked) =>
                                                        isSelected
                                                            ? onClearSelection(clicked)
                                                            : onSelectTable(clicked)
                                                    }
                                                />
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}

                        <div className="rounded-xl border border-dashed border-neutral-300 bg-white/70 px-4 py-2 text-center text-[11px] font-bold uppercase tracking-widest text-neutral-400">
                            Open Kitchen &amp; Chef Counter
                        </div>
                    </div>
                )}
            </div>

            {/* Selected Table Summary Bar */}
            {selectedTables.length > 0 && (
                <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-orange-300 bg-neutral-950 p-4 text-white shadow-lg lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-500 text-white">
                            <Sparkles size={20} />
                        </span>
                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-orange-400">
                                {selectedTables.length > 1
                                    ? `Selected Tables (${selectedTables.length})`
                                    : 'Selected Table'}
                            </p>
                            <p className="text-sm font-extrabold sm:text-base">
                                {selectedTables.map((t) => t.seatNumber).join(', ')} • {totalSelectedCapacity}{' '}
                                Total Seats
                            </p>
                            {totalSelectedCapacity < numericGuests && (
                                <p className="mt-0.5 text-xs font-semibold text-amber-300">
                                    Need {numericGuests - totalSelectedCapacity} more seat(s) — select another
                                    table or reduce guests.
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        {/* Inline Seat Count Editor */}
                        <div className="inline-flex items-center gap-1 rounded-xl border border-neutral-700 bg-neutral-900 px-2.5 py-1 text-xs">
                            <span className="font-semibold text-neutral-400">Seats:</span>
                            <button
                                type="button"
                                aria-label="Decrease booked seats"
                                onClick={() => onGuestsChange(Math.max(1, numericGuests - 1))}
                                className="rounded p-1 text-neutral-200 hover:bg-neutral-800"
                            >
                                <Minus size={12} />
                            </button>
                            <span className="min-w-5 text-center font-extrabold text-orange-400">
                                {numericGuests}
                            </span>
                            <button
                                type="button"
                                aria-label="Increase booked seats"
                                onClick={() => onGuestsChange(numericGuests + 1)}
                                className="rounded p-1 text-neutral-200 hover:bg-neutral-800"
                            >
                                <Plus size={12} />
                            </button>
                        </div>

                        {holdExpiresAt && countdown && (
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500/20 px-3 py-1.5 text-xs font-bold text-orange-300">
                                <Clock size={13} />
                                Held for {countdown}
                            </span>
                        )}
                        <button
                            type="button"
                            onClick={() => onClearSelection(null)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-700 bg-neutral-900 px-3.5 py-2 text-xs font-bold text-neutral-200 transition hover:border-orange-500 hover:text-orange-400"
                        >
                            <X size={14} />
                            {selectedTables.length > 1 ? 'Clear All' : 'Change Table'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

