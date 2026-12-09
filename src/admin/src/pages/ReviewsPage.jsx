import { useCallback, useEffect, useState } from 'react';
import { LoadingSkeleton, Toast } from '../components/AdminUI';
import adminApi, { getErrorMessage } from '../services/adminApi';

export default function ReviewsPage() {
    const [reviews, setReviews] = useState([]);
    const [form, setForm] = useState({ customerName: '', rating: 5, comment: '' });
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);

    const load = useCallback(async () => {
        try {
            const { data } = await adminApi.get('/reviews');
            setReviews(data);
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const handleAdd = async (e) => {
        e.preventDefault();
        try {
            await adminApi.post('/reviews', { ...form, rating: Number(form.rating), isApproved: true });
            setForm({ customerName: '', rating: 5, comment: '' });
            setToast({ type: 'success', message: 'Review added.' });
            load();
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        }
    };

    const handleToggle = async (id) => {
        try {
            await adminApi.patch(`/reviews/${id}/approve`);
            load();
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        }
    };

    const handleDelete = async (id) => {
        try {
            await adminApi.delete(`/reviews/${id}`);
            load();
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        }
    };

    if (loading) return <LoadingSkeleton rows={4} />;

    return (
        <div className="space-y-5">
            <h1 className="text-2xl font-bold">Customer Reviews</h1>

            <form
                onSubmit={handleAdd}
                className="grid gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-4"
            >
                <input
                    type="text"
                    required
                    placeholder="Customer Name"
                    value={form.customerName}
                    onChange={(e) => setForm((p) => ({ ...p, customerName: e.target.value }))}
                    className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                />
                <select
                    value={form.rating}
                    onChange={(e) => setForm((p) => ({ ...p, rating: e.target.value }))}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                >
                    {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                            {n} Stars
                        </option>
                    ))}
                </select>
                <input
                    type="text"
                    required
                    placeholder="Review comment"
                    value={form.comment}
                    onChange={(e) => setForm((p) => ({ ...p, comment: e.target.value }))}
                    className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                />
                <button
                    type="submit"
                    className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
                >
                    Add Review
                </button>
            </form>

            <div className="space-y-3">
                {reviews.map((r) => (
                    <div
                        key={r._id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                    >
                        <div>
                            <p className="font-bold">
                                {r.customerName} • {'★'.repeat(r.rating)}
                            </p>
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{r.comment}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => handleToggle(r._id)}
                                className={`rounded px-2.5 py-1 text-xs font-semibold ${
                                    r.isApproved
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-amber-100 text-amber-800'
                                }`}
                            >
                                {r.isApproved ? 'Published' : 'Hidden (Click to Approve)'}
                            </button>
                            <button
                                type="button"
                                onClick={() => handleDelete(r._id)}
                                className="rounded border border-rose-300 px-2.5 py-1 text-xs text-rose-600 dark:border-rose-800"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <Toast toast={toast} onClose={() => setToast(null)} />
        </div>
    );
}

