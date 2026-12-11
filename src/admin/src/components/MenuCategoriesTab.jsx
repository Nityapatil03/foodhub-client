import { useEffect, useState } from 'react';
import { FiEdit2, FiFolderPlus, FiImage, FiPlus, FiTrash2, FiUpload, FiX } from 'react-icons/fi';
import { ConfirmDialog } from './AdminUI';
import { categoryApi, getErrorMessage } from '../services/adminApi';

const EMPTY_CATEGORY_FORM = {
    name: '',
    description: '',
    imageUrl: '',
};

const ALLOWED_IMAGE_TYPES = new Set([
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif',
]);
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export default function MenuCategoriesTab({
    categories,
    onRefresh,
    onViewCategoryItems,
    onToast,
}) {
    const [catForm, setCatForm] = useState(EMPTY_CATEGORY_FORM);
    const [file, setFile] = useState(null);
    const [filePreview, setFilePreview] = useState('');
    const [removeImage, setRemoveImage] = useState(false);
    const [editingCategoryId, setEditingCategoryId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(null);

    useEffect(() => {
        return () => {
            if (filePreview) URL.revokeObjectURL(filePreview);
        };
    }, [filePreview]);

    const handleFileSelect = (nextFile) => {
        if (nextFile) {
            if (!ALLOWED_IMAGE_TYPES.has(nextFile.type)) {
                onToast({ type: 'error', message: 'Only JPEG, PNG, WebP, and GIF images are allowed.' });
                return;
            }
            if (nextFile.size > MAX_IMAGE_SIZE) {
                onToast({ type: 'error', message: 'Category image must be 5MB or smaller.' });
                return;
            }
        }
        setFile(nextFile || null);
        setRemoveImage(false);
        setFilePreview((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return nextFile ? URL.createObjectURL(nextFile) : '';
        });
    };

    const resetForm = () => {
        setCatForm(EMPTY_CATEGORY_FORM);
        setEditingCategoryId(null);
        setRemoveImage(false);
        handleFileSelect(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!catForm.name.trim()) {
            onToast({ type: 'error', message: 'Category name is required.' });
            return;
        }
        setSaving(true);
        try {
            let payload;
            if (file) {
                const fd = new FormData();
                fd.append('name', catForm.name.trim());
                fd.append('description', catForm.description.trim());
                fd.append('image', file);
                payload = fd;
            } else {
                payload = {
                    name: catForm.name.trim(),
                    description: catForm.description.trim(),
                    imageUrl: removeImage ? '' : catForm.imageUrl.trim(),
                    removeImage,
                };
            }

            if (editingCategoryId) {
                await categoryApi.put(`/${editingCategoryId}`, payload);
                onToast({ type: 'success', message: 'Category updated.' });
            } else {
                const { data } = await categoryApi.post('/', payload);
                onToast({ type: 'success', message: `Category "${data.name}" added.` });
            }
            resetForm();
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
            if (editingCategoryId === confirmDelete._id) resetForm();
            onToast({ type: 'success', message: `Category "${confirmDelete.name}" deleted.` });
            await onRefresh();
        } catch (err) {
            onToast({ type: 'error', message: getErrorMessage(err) });
        } finally {
            setConfirmDelete(null);
        }
    };

    const previewSrc = filePreview || (removeImage ? '' : catForm.imageUrl.trim());

    return (
        <div className="space-y-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="flex items-center gap-2 text-base font-bold">
                            <FiFolderPlus className="text-[#F97316]" />
                            {editingCategoryId ? 'Edit Category' : 'Add Menu Category'}
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Upload category images and manage categories synced to the customer website.
                        </p>
                    </div>
                    {editingCategoryId && (
                        <button
                            type="button"
                            onClick={resetForm}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium dark:border-slate-700"
                        >
                            <FiX size={13} /> Cancel Edit
                        </button>
                    )}
                </div>

                <form onSubmit={handleSubmit} className="grid gap-4 lg:grid-cols-4">
                    <div className="space-y-3 lg:col-span-3">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-semibold">Category Name *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Main Course"
                                    value={catForm.name}
                                    onChange={(e) => setCatForm((p) => ({ ...p, name: e.target.value }))}
                                    className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm focus:border-[#F97316] focus:outline-none dark:border-slate-700"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold">Description (optional)</label>
                                <input
                                    type="text"
                                    placeholder="Short category description"
                                    value={catForm.description}
                                    onChange={(e) =>
                                        setCatForm((p) => ({ ...p, description: e.target.value }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm focus:border-[#F97316] focus:outline-none dark:border-slate-700"
                                />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-semibold">
                                    Upload Category Image
                                </label>
                                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-[#F97316] hover:text-[#F97316] dark:border-slate-700 dark:text-slate-300">
                                    <FiUpload size={14} />
                                    <span className="truncate">
                                        {file ? file.name : 'Choose category image'}
                                    </span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handleFileSelect(e.target.files?.[0] || null)}
                                        className="hidden"
                                    />
                                </label>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold">
                                    Or Category Image URL
                                </label>
                                <input
                                    type="url"
                                    placeholder="https://..."
                                    value={removeImage ? '' : catForm.imageUrl}
                                    onChange={(e) => {
                                        setRemoveImage(false);
                                        setCatForm((p) => ({ ...p, imageUrl: e.target.value }));
                                    }}
                                    className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm focus:border-[#F97316] focus:outline-none dark:border-slate-700"
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="submit"
                                disabled={saving}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-[#F97316] px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:opacity-60"
                            >
                                <FiPlus size={15} />
                                {saving
                                    ? 'Saving...'
                                    : editingCategoryId
                                      ? 'Update Category'
                                      : 'Add Category'}
                            </button>
                            {previewSrc && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        handleFileSelect(null);
                                        setRemoveImage(true);
                                        setCatForm((p) => ({ ...p, imageUrl: '' }));
                                    }}
                                    className="rounded-lg border border-rose-300 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-800"
                                >
                                    Remove Image
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                        <div className="h-32 w-full overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                            {previewSrc ? (
                                <img
                                    src={previewSrc}
                                    alt={catForm.name || 'Category preview'}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-slate-400">
                                    <FiImage size={24} />
                                    <span className="text-[11px]">Category image preview</span>
                                </div>
                            )}
                        </div>
                    </div>
                </form>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-500">
                    All Categories ({categories.length})
                </h3>

                {categories.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
                        No categories added yet. Create your first category above.
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {categories.map((cat) => (
                            <div
                                key={cat._id}
                                className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/50"
                            >
                                <div className="h-32 bg-slate-100 dark:bg-slate-800">
                                    {cat.imageUrl ? (
                                        <img
                                            src={cat.imageUrl}
                                            alt={cat.name}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-slate-400">
                                            <FiImage size={22} />
                                            <span className="text-[11px]">No category image</span>
                                        </div>
                                    )}
                                </div>
                                <div className="flex items-center justify-between gap-2 p-3.5">
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-bold">{cat.name}</p>
                                        <p className="text-xs font-medium text-[#F97316]">
                                            {cat.itemCount || 0} {cat.itemCount === 1 ? 'dish' : 'dishes'} (
                                            {cat.availableCount || 0} available)
                                        </p>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-1">
                                        <button
                                            type="button"
                                            onClick={() => onViewCategoryItems(cat.name)}
                                            className="rounded-lg border border-slate-300 px-2 py-1 text-[11px] font-semibold hover:border-[#F97316] hover:text-[#F97316] dark:border-slate-700"
                                        >
                                            Dishes
                                        </button>
                                        <button
                                            type="button"
                                            title="Edit Category / Change Image"
                                            aria-label={`Edit ${cat.name}`}
                                            onClick={() => {
                                                setEditingCategoryId(cat._id);
                                                setCatForm({
                                                    name: cat.name,
                                                    description: cat.description || '',
                                                    imageUrl: cat.imageUrl || '',
                                                });
                                                setRemoveImage(false);
                                                handleFileSelect(null);
                                                window.scrollTo({ top: 0, behavior: 'smooth' });
                                            }}
                                            className="rounded-lg border border-slate-300 p-1.5 text-slate-600 hover:border-[#F97316] hover:text-[#F97316] dark:border-slate-700 dark:text-slate-300"
                                        >
                                            <FiEdit2 size={13} />
                                        </button>
                                        <button
                                            type="button"
                                            title="Delete Category"
                                            aria-label={`Delete ${cat.name}`}
                                            onClick={() => setConfirmDelete(cat)}
                                            className="rounded-lg border border-rose-300 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-rose-800 dark:hover:bg-rose-950/40"
                                        >
                                            <FiTrash2 size={13} />
                                        </button>
                                    </div>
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
