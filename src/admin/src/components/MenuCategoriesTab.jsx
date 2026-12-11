import { useState } from 'react';
import { FiEdit2, FiFolderPlus, FiPlus, FiTrash2, FiX } from 'react-icons/fi';
import { ConfirmDialog } from './AdminUI';
import { categoryApi, getErrorMessage } from '../services/adminApi';

const EMPTY_CATEGORY_FORM = {
    name: '',
    description: '',
};

export default function MenuCategoriesTab({
    categories,
    onRefresh,
    onViewCategoryItems,
    onToast,
}) {
    const [catForm, setCatForm] = useState(EMPTY_CATEGORY_FORM);
    const [editingCategoryId, setEditingCategoryId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!catForm.name.trim()) {
            onToast({ type: 'error', message: 'Category name is required.' });
            return;
        }
        setSaving(true);
        try {
            if (editingCategoryId) {
                await categoryApi.put(`/${editingCategoryId}`, {
                    name: catForm.name.trim(),
                    description: catForm.description.trim(),
                });
                onToast({ type: 'success', message: 'Category updated.' });
            } else {
                const { data } = await categoryApi.post('/', {
                    name: catForm.name.trim(),
                    description: catForm.description.trim(),
                });
                onToast({ type: 'success', message: `Category "${data.name}" added.` });
            }
            setCatForm(EMPTY_CATEGORY_FORM);
            setEditingCategoryId(null);
            await onRefresh();
        } catch (err) {
            onToast({ type: 'error', message: getErrorMessage(err) });
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!confirmDelete) return;
        try {
            await categoryApi.delete(`/${confirmDelete._id}`);
            onToast({ type: 'success', message: `Category "${confirmDelete.name}" deleted.` });
            await onRefresh();
        } catch (err) {
            onToast({ type: 'error', message: getErrorMessage(err) });
        } finally {
            setConfirmDelete(null);
        }
    };

    return (
        <div className="space-y-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="flex items-center gap-2 text-base font-bold">
                            <FiFolderPlus className="text-[#F97316]" />
                            {editingCategoryId ? 'Edit Menu Category' : 'Add Menu Category'}
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Categories created here appear dynamically in the Add Dish form and public{' '}
                            <code>/menu</code> filters.
                        </p>
                    </div>
                    {editingCategoryId && (
                        <button
                            type="button"
                            onClick={() => {
                                setEditingCategoryId(null);
                                setCatForm(EMPTY_CATEGORY_FORM);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium dark:border-slate-700"
                        >
                            <FiX size={13} /> Cancel Edit
                        </button>
                    )}
                </div>

                <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-4">
                    <input
                        type="text"
                        required
                        placeholder="Category Name (e.g. Main Course)"
                        value={catForm.name}
                        onChange={(e) => setCatForm((p) => ({ ...p, name: e.target.value }))}
                        className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm focus:border-[#F97316] focus:outline-none dark:border-slate-700"
                    />
                    <input
                        type="text"
                        placeholder="Description (optional)"
                        value={catForm.description}
                        onChange={(e) => setCatForm((p) => ({ ...p, description: e.target.value }))}
                        className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm focus:border-[#F97316] focus:outline-none dark:border-slate-700 sm:col-span-2"
                    />
                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#F97316] px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:opacity-60"
                    >
                        <FiPlus size={15} />
                        {saving ? 'Saving...' : editingCategoryId ? 'Update Category' : 'Add Category'}
                    </button>
                </form>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-500">
                    Existing Categories ({categories.length})
                </h3>

                {categories.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
                        No categories added yet. Create your first category above.
                    </div>
                ) : (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {categories.map((cat) => (
                            <div
                                key={cat._id}
                                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50"
                            >
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-bold">{cat.name}</p>
                                    {cat.description && (
                                        <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                                            {cat.description}
                                        </p>
                                    )}
                                    <p className="mt-1 text-xs font-medium text-[#F97316]">
                                        {cat.itemCount || 0} {cat.itemCount === 1 ? 'dish' : 'dishes'} (
                                        {cat.availableCount || 0} available)
                                    </p>
                                </div>
                                <div className="flex shrink-0 items-center gap-1">
                                    <button
                                        type="button"
                                        onClick={() => onViewCategoryItems(cat.name)}
                                        className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold hover:border-[#F97316] hover:text-[#F97316] dark:border-slate-700"
                                    >
                                        View Items
                                    </button>
                                    <button
                                        type="button"
                                        aria-label={`Edit ${cat.name}`}
                                        onClick={() => {
                                            setEditingCategoryId(cat._id);
                                            setCatForm({
                                                name: cat.name,
                                                description: cat.description || '',
                                            });
                                        }}
                                        className="rounded-lg border border-slate-300 p-1.5 text-slate-600 hover:border-[#F97316] hover:text-[#F97316] dark:border-slate-700 dark:text-slate-300"
                                    >
                                        <FiEdit2 size={13} />
                                    </button>
                                    <button
                                        type="button"
                                        aria-label={`Delete ${cat.name}`}
                                        onClick={() => setConfirmDelete(cat)}
                                        className="rounded-lg border border-rose-300 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-rose-800 dark:hover:bg-rose-950/40"
                                    >
                                        <FiTrash2 size={13} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <ConfirmDialog
                open={Boolean(confirmDelete)}
                title="Delete Category"
                message={`Are you sure you want to delete "${confirmDelete?.name}"?`}
                confirmLabel="Delete"
                onConfirm={handleDelete}
                onCancel={() => setConfirmDelete(null)}
            />
        </div>
    );
}
