import { useCallback, useEffect, useState } from 'react';
import { LoadingSkeleton, Toast } from '../components/AdminUI';
import adminApi, { getErrorMessage } from '../services/adminApi';

export default function ServicesPage() {
    const [services, setServices] = useState([]);
    const [form, setForm] = useState({ title: '', description: '', icon: 'clock' });
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);

    const load = useCallback(async () => {
        try {
            const { data } = await adminApi.get('/services');
            setServices(data);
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
            await adminApi.post('/services', form);
            setForm({ title: '', description: '', icon: 'clock' });
            setToast({ type: 'success', message: 'Service added.' });
            load();
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        }
    };

    const handleDelete = async (id) => {
        try {
            await adminApi.delete(`/services/${id}`);
            load();
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        }
    };

    if (loading) return <LoadingSkeleton rows={4} />;

    return (
        <div className="space-y-5">
            <h1 className="text-2xl font-bold">Services & Facilities</h1>

            <form
                onSubmit={handleAdd}
                className="grid gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-4"
            >
                <input
                    type="text"
                    required
                    placeholder="Service Title"
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                />
                <input
                    type="text"
                    required
                    placeholder="Short Description"
                    value={form.description}
                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                    className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm sm:col-span-2 dark:border-slate-700"
                />
                <button
                    type="submit"
                    className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
                >
                    Add Service
                </button>
            </form>

            <div className="grid gap-4 sm:grid-cols-2">
                {services.map((s) => (
                    <div
                        key={s._id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                    >
                        <div>
                            <p className="font-bold">{s.title}</p>
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{s.description}</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => handleDelete(s._id)}
                            className="rounded border border-rose-300 px-2.5 py-1 text-xs text-rose-600 dark:border-rose-800"
                        >
                            Delete
                        </button>
                    </div>
                ))}
            </div>

            <Toast toast={toast} onClose={() => setToast(null)} />
        </div>
    );
}

