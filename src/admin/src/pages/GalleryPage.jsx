import { useCallback, useEffect, useState } from 'react';
import { LoadingSkeleton, Toast } from '../components/AdminUI';
import adminApi, { getErrorMessage } from '../services/adminApi';

export default function GalleryPage() {
    const [items, setItems] = useState([]);
    const [form, setForm] = useState({ title: '', category: 'Ambience', imageUrl: '' });
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);

    const load = useCallback(async () => {
        try {
            const { data } = await adminApi.get('/gallery');
            setItems(data);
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
            if (file) {
                const fd = new FormData();
                fd.append('title', form.title);
                fd.append('category', form.category);
                fd.append('image', file);
                await adminApi.post('/gallery', fd);
            } else {
                await adminApi.post('/gallery', form);
            }
            setForm({ title: '', category: 'Ambience', imageUrl: '' });
            setFile(null);
            setToast({ type: 'success', message: 'Gallery image added.' });
            load();
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        }
    };

    const handleDelete = async (id) => {
        try {
            await adminApi.delete(`/gallery/${id}`);
            load();
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        }
    };

    if (loading) return <LoadingSkeleton rows={4} />;

    return (
        <div className="space-y-5">
            <h1 className="text-2xl font-bold">Gallery Management</h1>

            <form
                onSubmit={handleAdd}
                className="grid gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-4"
            >
                <input
                    type="text"
                    required
                    placeholder="Image Title"
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                />
                <input
                    type="text"
                    placeholder="Category"
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                    className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                />
                <input
                    type="url"
                    placeholder="Image URL (or select file)"
                    value={form.imageUrl}
                    onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                    className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                />
                <button
                    type="submit"
                    className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
                >
                    Add Image
                </button>
                <div className="sm:col-span-4">
                    <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                        className="text-xs"
                    />
                </div>
            </form>

            <div className="grid gap-4 sm:grid-cols-3">
                {items.map((item) => (
                    <div
                        key={item._id}
                        className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
                    >
                        <img src={item.imageUrl} alt={item.title} className="h-44 w-full object-cover" />
                        <div className="flex items-center justify-between p-3">
                            <div>
                                <p className="text-sm font-bold">{item.title}</p>
                                <p className="text-xs text-slate-500">{item.category}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => handleDelete(item._id)}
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

