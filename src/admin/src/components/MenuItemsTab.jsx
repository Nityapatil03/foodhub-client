import { useCallback, useEffect, useState } from 'react';
import {
    FiCamera,
    FiChevronLeft,
    FiChevronRight,
    FiClock,
    FiEdit2,
    FiEye,
    FiImage,
    FiPlus,
    FiSearch,
    FiTag,
    FiTrash2,
    FiUpload,
    FiX,
} from 'react-icons/fi';
import { ConfirmDialog, LoadingSkeleton } from './AdminUI';
import { getErrorMessage, menuApi } from '../services/adminApi';

const EMPTY_FORM = {
    name: '',
    description: '',
    categoryId: '',
    category: '',
    price: '',
    discountedPrice: '',
    isVeg: true,
    preparationTime: '15-20 mins',
    isBestseller: false,
    isFeatured: false,
    isAvailable: true,
    imageUrl: '',
};

const ALLOWED_IMAGE_TYPES = new Set([
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif',
]);
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

const formatDate = (value) => {
    if (!value) return '—';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

function DishImagePlaceholder({ label = 'No image' }) {
    return (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-slate-100 text-slate-400 dark:bg-slate-800">
            <FiImage size={22} />
            {label && <span className="text-[11px]">{label}</span>}
        </div>
    );
}

export default function MenuItemsTab({
    categories,
    initialCategoryFilter = 'All',
    onDataChanged,
    onToast,
}) {
    const [items, setItems] = useState([]);
    const [pagination, setPagination] = useState({ page: 1, limit: 8, total: 0, totalPages: 1 });
    const [loading, setLoading] = useState(true);

    // Filters & sorting
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState(initialCategoryFilter);
    const [vegFilter, setVegFilter] = useState('all');
    const [availabilityFilter, setAvailabilityFilter] = useState('all');
    const [sortBy, setSortBy] = useState('newest');
    const [page, setPage] = useState(1);

    // Add / Edit Dish Form
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [mainFile, setMainFile] = useState(null);
    const [mainPreview, setMainPreview] = useState('');
    const [existingAdditional, setExistingAdditional] = useState([]);
    const [extraFiles, setExtraFiles] = useState([]);
    const [extraPreviews, setExtraPreviews] = useState([]);
    const [saving, setSaving] = useState(false);

    // Quick Change Image Modal
    const [imageModalDish, setImageModalDish] = useState(null);
    const [modalMainFile, setModalMainFile] = useState(null);
    const [modalMainPreview, setModalMainPreview] = useState('');
    const [modalExtraFiles, setModalExtraFiles] = useState([]);
    const [modalExtraPreviews, setModalExtraPreviews] = useState([]);
    const [savingImages, setSavingImages] = useState(false);

    // View & Delete Modals
    const [viewingItem, setViewingItem] = useState(null);
    const [viewingActiveImage, setViewingActiveImage] = useState('');
    const [confirmDelete, setConfirmDelete] = useState(null);

    useEffect(() => {
        setCategoryFilter(initialCategoryFilter);
        setPage(1);
    }, [initialCategoryFilter]);

    useEffect(() => {
        return () => {
            if (mainPreview) URL.revokeObjectURL(mainPreview);
        };
    }, [mainPreview]);

    useEffect(() => {
        return () => {
            extraPreviews.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [extraPreviews]);

    useEffect(() => {
        return () => {
            if (modalMainPreview) URL.revokeObjectURL(modalMainPreview);
        };
    }, [modalMainPreview]);

    useEffect(() => {
        return () => {
            modalExtraPreviews.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [modalExtraPreviews]);

    const validateFiles = (files) => {
        for (const f of files) {
            if (!ALLOWED_IMAGE_TYPES.has(f.type)) {
                onToast({
                    type: 'error',
                    message: `"${f.name}" is invalid. Only JPEG, PNG, WebP, and GIF images are allowed.`,
                });
                return false;
            }
            if (f.size > MAX_IMAGE_SIZE) {
                onToast({
                    type: 'error',
                    message: `"${f.name}" exceeds 5MB limit.`,
                });
                return false;
            }
        }
        return true;
    };

    const handleMainFileSelect = (nextFile) => {
        if (nextFile && !validateFiles([nextFile])) return;
        setMainFile(nextFile || null);
        setMainPreview((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return nextFile ? URL.createObjectURL(nextFile) : '';
        });
    };

    const handleExtraFilesAdd = (fileList) => {
        const picked = Array.from(fileList || []);
        if (picked.length === 0 || !validateFiles(picked)) return;
        const combinedCount = existingAdditional.length + extraFiles.length + picked.length;
        if (combinedCount > 6) {
            onToast({ type: 'error', message: 'You can attach up to 6 additional images per dish.' });
            return;
        }
        setExtraFiles((prev) => [...prev, ...picked]);
        setExtraPreviews((prev) => [...prev, ...picked.map((f) => URL.createObjectURL(f))]);
    };

    const removeQueuedExtraFile = (index) => {
        setExtraFiles((prev) => prev.filter((_, idx) => idx !== index));
        setExtraPreviews((prev) => {
            const target = prev[index];
            if (target) URL.revokeObjectURL(target);
            return prev.filter((_, idx) => idx !== index);
        });
    };

    const loadMenu = useCallback(async () => {
        try {
            const params = { page, limit: 8, sort: sortBy };
            if (search.trim()) params.search = search.trim();
            if (categoryFilter !== 'All') params.category = categoryFilter;
            if (vegFilter !== 'all') params.isVeg = vegFilter === 'veg' ? 'true' : 'false';
            if (availabilityFilter !== 'all') {
                params.available = availabilityFilter === 'available' ? 'true' : 'false';
            }

            const { data } = await menuApi.get('/admin', { params });
            setItems(Array.isArray(data?.items) ? data.items : []);
            setPagination(data?.pagination || { page: 1, limit: 8, total: 0, totalPages: 1 });
        } catch (err) {
            onToast({ type: 'error', message: getErrorMessage(err) });
        } finally {
            setLoading(false);
        }
    }, [page, sortBy, search, categoryFilter, vegFilter, availabilityFilter, onToast]);

    useEffect(() => {
        loadMenu();
    }, [loadMenu]);

    const openAddForm = () => {
        setEditingId(null);
        setNewCategoryName('');
        setForm({
            ...EMPTY_FORM,
            categoryId: categories[0]?._id || '__new__',
            category: categories[0]?.name || '',
        });
        setExistingAdditional([]);
        setExtraFiles([]);
        setExtraPreviews((prev) => {
            prev.forEach((u) => URL.revokeObjectURL(u));
            return [];
        });
        handleMainFileSelect(null);
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setEditingId(null);
        setNewCategoryName('');
        setForm(EMPTY_FORM);
        setExistingAdditional([]);
        setExtraFiles([]);
        setExtraPreviews((prev) => {
            prev.forEach((u) => URL.revokeObjectURL(u));
            return [];
        });
        handleMainFileSelect(null);
    };

    const handleEdit = (item) => {
        const matchedCat = categories.find(
            (c) =>
                c._id === (item.categoryId?._id || item.categoryId) ||
                c.name.toLowerCase() === (item.category || '').toLowerCase()
        );
        setEditingId(item._id);
        setNewCategoryName(!matchedCat && item.category ? item.category : '');
        setForm({
            name: item.name || '',
            description: item.fullDescription || item.shortDescription || item.description || '',
            categoryId: matchedCat?._id || '__new__',
            category: matchedCat?.name || item.category || '',
            price: item.price ?? '',
            discountedPrice:
                item.discountedPrice !== null && item.discountedPrice !== undefined
                    ? String(item.discountedPrice)
                    : '',
            isVeg: item.isVeg !== false,
            preparationTime: item.preparationTime || '15-20 mins',
            isBestseller: Boolean(item.isBestseller),
            isFeatured: Boolean(item.isFeatured),
            isAvailable: item.isAvailable !== false,
            imageUrl: item.imageUrl || '',
        });
        setExistingAdditional(Array.isArray(item.additionalImages) ? item.additionalImages : []);
        setExtraFiles([]);
        setExtraPreviews((prev) => {
            prev.forEach((u) => URL.revokeObjectURL(u));
            return [];
        });
        handleMainFileSelect(null);
        setShowForm(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name.trim()) {
            onToast({ type: 'error', message: 'Dish Name is required.' });
            return;
        }
        const isCreatingInlineCategory = form.categoryId === '__new__' || !form.categoryId;
        const resolvedCategoryName = isCreatingInlineCategory
            ? newCategoryName.trim()
            : form.category.trim();
        const resolvedCategoryId = isCreatingInlineCategory ? '' : form.categoryId;

        if (!resolvedCategoryId && !resolvedCategoryName) {
            onToast({ type: 'error', message: 'Please select or enter a Category.' });
            return;
        }

        const priceNum = Number(form.price);
        if (!Number.isFinite(priceNum) || priceNum < 0) {
            onToast({ type: 'error', message: 'Enter a valid Price.' });
            return;
        }
        if (form.discountedPrice !== '') {
            const discountNum = Number(form.discountedPrice);
            if (!Number.isFinite(discountNum) || discountNum < 0 || discountNum > priceNum) {
                onToast({
                    type: 'error',
                    message: 'Discount Price must be between 0 and regular Price.',
                });
                return;
            }
        }
        if (!mainFile && !form.imageUrl.trim()) {
            onToast({ type: 'error', message: 'Main Food Image is required.' });
            return;
        }

        setSaving(true);
        try {
            const fd = new FormData();
            fd.append('name', form.name.trim());
            fd.append('description', form.description.trim());
            fd.append('shortDescription', form.description.trim());
            fd.append('fullDescription', form.description.trim());
            if (resolvedCategoryId) fd.append('categoryId', resolvedCategoryId);
            fd.append('category', resolvedCategoryName);
            fd.append('price', String(priceNum));
            fd.append(
                'discountedPrice',
                form.discountedPrice !== '' ? String(Number(form.discountedPrice)) : ''
            );
            fd.append('isVeg', String(form.isVeg));
            fd.append('preparationTime', form.preparationTime.trim() || '15-20 mins');
            fd.append('isBestseller', String(form.isBestseller));
            fd.append('isFeatured', String(form.isFeatured));
            fd.append('isAvailable', String(form.isAvailable));

            if (mainFile) {
                fd.append('image', mainFile);
            } else {
                fd.append('imageUrl', form.imageUrl.trim());
            }

            if (editingId) {
                fd.append(
                    'retainedAdditionalUrls',
                    JSON.stringify(existingAdditional.map((img) => img.url))
                );
            }
            for (const extraFile of extraFiles) {
                fd.append('additionalImages', extraFile);
            }

            if (editingId) {
                await menuApi.put(`/${editingId}`, fd);
                onToast({ type: 'success', message: 'Dish updated and synced to customer menu!' });
            } else {
                await menuApi.post('/', fd);
                onToast({ type: 'success', message: 'Dish added and live on customer menu!' });
            }

            closeForm();
            await Promise.all([loadMenu(), onDataChanged()]);
        } catch (err) {
            onToast({ type: 'error', message: getErrorMessage(err) });
        } finally {
            setSaving(false);
        }
    };

    const handleToggleAvailability = async (item) => {
        try {
            const { data } = await menuApi.patch(`/${item._id}/availability`);
            onToast({
                type: 'success',
                message: `${data.name} is now ${data.isAvailable ? 'Available' : 'Unavailable'}.`,
            });
            await Promise.all([loadMenu(), onDataChanged()]);
        } catch (err) {
            onToast({ type: 'error', message: getErrorMessage(err) });
        }
    };

    const handleDeleteDish = async () => {
        if (!confirmDelete) return;
        try {
            await menuApi.delete(`/${confirmDelete._id}`);
            if (editingId === confirmDelete._id) closeForm();
            onToast({ type: 'success', message: `"${confirmDelete.name}" deleted.` });
            await Promise.all([loadMenu(), onDataChanged()]);
        } catch (err) {
            onToast({ type: 'error', message: getErrorMessage(err) });
        } finally {
            setConfirmDelete(null);
        }
    };

    // Quick Change Image Modal Handlers
    const openImageModal = (dish) => {
        setImageModalDish(dish);
        setModalMainFile(null);
        setModalMainPreview((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return '';
        });
        setModalExtraFiles([]);
        setModalExtraPreviews((prev) => {
            prev.forEach((u) => URL.revokeObjectURL(u));
            return [];
        });
    };

    const closeImageModal = () => {
        setImageModalDish(null);
        setModalMainFile(null);
        setModalMainPreview((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return '';
        });
        setModalExtraFiles([]);
        setModalExtraPreviews((prev) => {
            prev.forEach((u) => URL.revokeObjectURL(u));
            return [];
        });
    };

    const handleDeleteModalAdditionalImage = async (img) => {
        if (!imageModalDish) return;
        try {
            const { data } = await menuApi.patch(`/${imageModalDish._id}/images`, {
                deleteImageId: img._id || img.url,
            });
            setImageModalDish(data);
            onToast({ type: 'success', message: 'Additional image deleted.' });
            await loadMenu();
        } catch (err) {
            onToast({ type: 'error', message: getErrorMessage(err) });
        }
    };

    const handleSaveModalImages = async (e) => {
        e.preventDefault();
        if (!imageModalDish) return;
        if (!modalMainFile && modalExtraFiles.length === 0) {
            onToast({ type: 'error', message: 'Select a new main image or additional images.' });
            return;
        }
        setSavingImages(true);
        try {
            const fd = new FormData();
            if (modalMainFile) fd.append('image', modalMainFile);
            for (const f of modalExtraFiles) fd.append('additionalImages', f);

            const { data } = await menuApi.patch(`/${imageModalDish._id}/images`, fd);
            setImageModalDish(data);
            setModalMainFile(null);
            setModalMainPreview((prev) => {
                if (prev) URL.revokeObjectURL(prev);
                return '';
            });
            setModalExtraFiles([]);
            setModalExtraPreviews((prev) => {
                prev.forEach((u) => URL.revokeObjectURL(u));
                return [];
            });
            onToast({ type: 'success', message: 'Dish images updated on customer menu!' });
            await Promise.all([loadMenu(), onDataChanged()]);
        } catch (err) {
            onToast({ type: 'error', message: getErrorMessage(err) });
        } finally {
            setSavingImages(false);
        }
    };

    const previewMainSrc = mainPreview || form.imageUrl.trim();

    if (loading) return <LoadingSkeleton rows={5} />;

    return (
        <div className="space-y-5">
            {/* Header Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                    Upload food photos, manage dish details, and sync instantly with <code>/menu</code>.
                </p>
                {!showForm && (
                    <button
                        type="button"
                        onClick={openAddForm}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#F97316] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600"
                    >
                        <FiPlus size={16} /> Add New Dish
                    </button>
                )}
            </div>

            {/* Add / Edit Dish Form */}
            {showForm && (
                <form
                    onSubmit={handleSubmit}
                    className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:grid-cols-3"
                >
                    <div className="space-y-4 lg:col-span-2">
                        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                            <h2 className="text-base font-bold">
                                {editingId ? 'Edit Dish' : 'Add New Dish'}
                            </h2>
                            <button
                                type="button"
                                onClick={closeForm}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                            >
                                <FiX size={14} /> Close
                            </button>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-semibold">Dish Name *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Paneer Butter Masala"
                                    value={form.name}
                                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                                    className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm focus:border-[#F97316] focus:outline-none dark:border-slate-700"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold">Category *</label>
                                <select
                                    required
                                    value={form.categoryId}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        if (val === '__new__') {
                                            setForm((p) => ({ ...p, categoryId: '__new__', category: '' }));
                                            return;
                                        }
                                        const selected = categories.find((c) => c._id === val);
                                        setForm((p) => ({
                                            ...p,
                                            categoryId: val,
                                            category: selected?.name || '',
                                        }));
                                    }}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#F97316] focus:outline-none dark:border-slate-700 dark:bg-slate-900"
                                >
                                    {categories.map((cat) => (
                                        <option key={cat._id} value={cat._id}>
                                            {cat.name}
                                        </option>
                                    ))}
                                    <option value="__new__">+ Create New Category</option>
                                </select>
                                {(form.categoryId === '__new__' || categories.length === 0) && (
                                    <input
                                        type="text"
                                        required
                                        placeholder="Enter new category name"
                                        value={newCategoryName}
                                        onChange={(e) => setNewCategoryName(e.target.value)}
                                        className="mt-2 w-full rounded-lg border border-[#F97316]/60 bg-transparent px-3 py-2 text-sm focus:border-[#F97316] focus:outline-none"
                                    />
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold">Price (₹) *</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    required
                                    placeholder="280"
                                    value={form.price}
                                    onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                                    className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm focus:border-[#F97316] focus:outline-none dark:border-slate-700"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold">
                                    Discount Price (₹, optional)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    placeholder="240"
                                    value={form.discountedPrice}
                                    onChange={(e) =>
                                        setForm((p) => ({ ...p, discountedPrice: e.target.value }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm focus:border-[#F97316] focus:outline-none dark:border-slate-700"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-semibold">Description</label>
                            <textarea
                                rows={3}
                                placeholder="Describe the dish, ingredients, and flavours..."
                                value={form.description}
                                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                                className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm focus:border-[#F97316] focus:outline-none dark:border-slate-700"
                            />
                        </div>

                        {/* Main Food Image + Additional Images */}
                        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/40">
                            <p className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
                                Food Images (JPG, PNG, WebP, GIF • max 5MB each)
                            </p>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold">
                                        Main Food Image *
                                    </label>
                                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#F97316] hover:text-[#F97316] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                                        <FiUpload size={14} />
                                        <span className="truncate">
                                            {mainFile ? mainFile.name : 'Upload Main Food Image'}
                                        </span>
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp,image/gif"
                                            onChange={(e) => handleMainFileSelect(e.target.files?.[0] || null)}
                                            className="hidden"
                                        />
                                    </label>
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-semibold">
                                        Or Main Image URL
                                    </label>
                                    <input
                                        type="url"
                                        placeholder="https://..."
                                        value={form.imageUrl}
                                        onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#F97316] focus:outline-none dark:border-slate-700 dark:bg-slate-900"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold">
                                    Additional Images (up to 6 gallery photos)
                                </label>
                                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#F97316] hover:text-[#F97316] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                                    <FiCamera size={14} />
                                    <span>Select Multiple Additional Images</span>
                                    <input
                                        type="file"
                                        multiple
                                        accept="image/jpeg,image/png,image/webp,image/gif"
                                        onChange={(e) => handleExtraFilesAdd(e.target.files)}
                                        className="hidden"
                                    />
                                </label>

                                {(existingAdditional.length > 0 || extraPreviews.length > 0) && (
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {existingAdditional.map((img) => (
                                            <div
                                                key={img._id || img.url}
                                                className="relative h-16 w-16 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700"
                                            >
                                                <img
                                                    src={img.url}
                                                    alt="Additional dish"
                                                    className="h-full w-full object-cover"
                                                />
                                                <button
                                                    type="button"
                                                    title="Remove image"
                                                    onClick={() =>
                                                        setExistingAdditional((prev) =>
                                                            prev.filter((item) => item.url !== img.url)
                                                        )
                                                    }
                                                    className="absolute top-0.5 right-0.5 rounded-full bg-rose-600 p-0.5 text-white"
                                                >
                                                    <FiX size={11} />
                                                </button>
                                            </div>
                                        ))}
                                        {extraPreviews.map((url, idx) => (
                                            <div
                                                key={url}
                                                className="relative h-16 w-16 overflow-hidden rounded-lg border border-orange-400"
                                            >
                                                <img
                                                    src={url}
                                                    alt={`Queued upload ${idx + 1}`}
                                                    className="h-full w-full object-cover"
                                                />
                                                <button
                                                    type="button"
                                                    title="Remove image"
                                                    onClick={() => removeQueuedExtraFile(idx)}
                                                    className="absolute top-0.5 right-0.5 rounded-full bg-rose-600 p-0.5 text-white"
                                                >
                                                    <FiX size={11} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            <div>
                                <label className="mb-1 block text-xs font-semibold">Veg / Non-Veg</label>
                                <div className="flex gap-2">
                                    {[
                                        { label: 'Veg', value: true },
                                        { label: 'Non-Veg', value: false },
                                    ].map((opt) => (
                                        <button
                                            key={opt.label}
                                            type="button"
                                            onClick={() => setForm((p) => ({ ...p, isVeg: opt.value }))}
                                            className={`flex-1 rounded-lg border px-2.5 py-2 text-xs font-semibold transition ${
                                                form.isVeg === opt.value
                                                    ? opt.value
                                                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                                        : 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                                    : 'border-slate-300 text-slate-600 dark:border-slate-700 dark:text-slate-400'
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold">Preparation Time</label>
                                <input
                                    type="text"
                                    placeholder="e.g. 15-20 mins"
                                    value={form.preparationTime}
                                    onChange={(e) =>
                                        setForm((p) => ({ ...p, preparationTime: e.target.value }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm focus:border-[#F97316] focus:outline-none dark:border-slate-700"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold">Availability</label>
                                <select
                                    value={form.isAvailable ? 'available' : 'unavailable'}
                                    onChange={(e) =>
                                        setForm((p) => ({
                                            ...p,
                                            isAvailable: e.target.value === 'available',
                                        }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                                >
                                    <option value="available">Available</option>
                                    <option value="unavailable">Unavailable</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold">Bestseller</label>
                                <select
                                    value={form.isBestseller ? 'yes' : 'no'}
                                    onChange={(e) =>
                                        setForm((p) => ({ ...p, isBestseller: e.target.value === 'yes' }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                                >
                                    <option value="no">No</option>
                                    <option value="yes">Yes</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold">Featured Dish</label>
                                <select
                                    value={form.isFeatured ? 'yes' : 'no'}
                                    onChange={(e) =>
                                        setForm((p) => ({ ...p, isFeatured: e.target.value === 'yes' }))
                                    }
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                                >
                                    <option value="no">No</option>
                                    <option value="yes">Yes</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-2">
                            <button
                                type="submit"
                                disabled={saving}
                                className="inline-flex items-center gap-2 rounded-xl bg-[#F97316] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 disabled:opacity-60"
                            >
                                {saving ? 'Saving...' : editingId ? 'Update Dish' : 'Save Dish'}
                            </button>
                            <button
                                type="button"
                                onClick={closeForm}
                                className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>

                    {/* Live Preview */}
                    <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                        <div>
                            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                                Public Menu Card Preview
                            </p>
                            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <div className="relative h-48">
                                    {previewMainSrc ? (
                                        <img
                                            src={previewMainSrc}
                                            alt={form.name || 'Dish preview'}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <DishImagePlaceholder label="Upload main image" />
                                    )}
                                    <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                                        {form.isBestseller && (
                                            <span className="rounded-full bg-[#F97316] px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                                                Bestseller
                                            </span>
                                        )}
                                        {form.isFeatured && (
                                            <span className="rounded-full bg-slate-900/85 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-300">
                                                Featured
                                            </span>
                                        )}
                                    </div>
                                    <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-800">
                                        {(form.categoryId === '__new__'
                                            ? newCategoryName
                                            : form.category) || 'Category'}
                                    </span>
                                </div>
                                <div className="p-4">
                                    <div className="flex items-start justify-between gap-2">
                                        <h3 className="text-base font-bold">{form.name || 'Dish Name'}</h3>
                                        <span
                                            className={`mt-1 h-3.5 w-3.5 shrink-0 rounded-sm border-2 ${
                                                form.isVeg
                                                    ? 'border-emerald-600 bg-emerald-500'
                                                    : 'border-rose-600 bg-rose-500'
                                            }`}
                                        />
                                    </div>
                                    <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                                        {form.description || 'Dish description preview...'}
                                    </p>
                                    <div className="mt-3 flex items-baseline gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                                        <span className="text-lg font-extrabold text-[#F97316]">
                                            ₹
                                            {form.discountedPrice !== ''
                                                ? form.discountedPrice
                                                : form.price || 0}
                                        </span>
                                        {form.discountedPrice !== '' && form.price && (
                                            <span className="text-xs text-slate-400 line-through">
                                                ₹{form.price}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            )}

            {/* Menu Management Table */}
            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-base font-bold">Menu Management ({pagination.total})</h2>
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="relative min-w-[190px]">
                            <FiSearch size={14} className="absolute top-2.5 left-3 text-slate-400" />
                            <input
                                type="search"
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setPage(1);
                                }}
                                placeholder="Search dishes..."
                                className="w-full rounded-lg border border-slate-300 bg-transparent py-1.5 pr-3 pl-8 text-xs focus:border-[#F97316] focus:outline-none dark:border-slate-700"
                            />
                        </div>

                        <select
                            value={categoryFilter}
                            onChange={(e) => {
                                setCategoryFilter(e.target.value);
                                setPage(1);
                            }}
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                        >
                            <option value="All">All Categories</option>
                            {categories.map((cat) => (
                                <option key={cat._id} value={cat.name}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>

                        <select
                            value={vegFilter}
                            onChange={(e) => {
                                setVegFilter(e.target.value);
                                setPage(1);
                            }}
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                        >
                            <option value="all">All Types</option>
                            <option value="veg">Veg</option>
                            <option value="nonveg">Non-Veg</option>
                        </select>

                        <select
                            value={availabilityFilter}
                            onChange={(e) => {
                                setAvailabilityFilter(e.target.value);
                                setPage(1);
                            }}
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                        >
                            <option value="all">All Availability</option>
                            <option value="available">Available</option>
                            <option value="unavailable">Unavailable</option>
                        </select>

                        <select
                            value={sortBy}
                            onChange={(e) => {
                                setSortBy(e.target.value);
                                setPage(1);
                            }}
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                        >
                            <option value="newest">Sort: Newest</option>
                            <option value="price_asc">Price: Low to High</option>
                            <option value="price_desc">Price: High to Low</option>
                        </select>
                    </div>
                </div>

                {items.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700">
                        No dishes found. Click <strong>Add New Dish</strong> above to add your first item.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[860px] text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800">
                                    <th className="py-3 pr-3">Food Image & Dish</th>
                                    <th className="py-3 pr-3">Category</th>
                                    <th className="py-3 pr-3">Price</th>
                                    <th className="py-3 pr-3">Food Type</th>
                                    <th className="py-3 pr-3">Availability</th>
                                    <th className="py-3 pr-3">Created Date</th>
                                    <th className="py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {items.map((item) => (
                                    <tr key={item._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                                        <td className="py-3 pr-3">
                                            <div className="flex items-center gap-3">
                                                <div className="h-12 w-14 shrink-0 overflow-hidden rounded-lg">
                                                    {item.imageUrl ? (
                                                        <img
                                                            src={item.imageUrl}
                                                            alt={item.name}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <DishImagePlaceholder label="" />
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="truncate font-bold">{item.name}</p>
                                                    <div className="mt-0.5 flex flex-wrap gap-1">
                                                        {item.isBestseller && (
                                                            <span className="rounded bg-[#F97316]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#F97316]">
                                                                Bestseller
                                                            </span>
                                                        )}
                                                        {item.isFeatured && (
                                                            <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                                                                Featured
                                                            </span>
                                                        )}
                                                        {Array.isArray(item.additionalImages) &&
                                                            item.additionalImages.length > 0 && (
                                                                <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                                                    +{item.additionalImages.length} photos
                                                                </span>
                                                            )}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-3 pr-3 text-xs font-medium">{item.category}</td>
                                        <td className="py-3 pr-3">
                                            {item.discountedPrice !== null &&
                                            item.discountedPrice !== undefined ? (
                                                <div>
                                                    <span className="font-bold text-[#F97316]">
                                                        ₹{item.discountedPrice}
                                                    </span>{' '}
                                                    <span className="text-xs text-slate-400 line-through">
                                                        ₹{item.price}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="font-bold">₹{item.price}</span>
                                            )}
                                        </td>
                                        <td className="py-3 pr-3">
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                    item.isVeg !== false
                                                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                                        : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                                }`}
                                            >
                                                {item.isVeg !== false ? 'Veg' : 'Non-Veg'}
                                            </span>
                                        </td>
                                        <td className="py-3 pr-3">
                                            <button
                                                type="button"
                                                onClick={() => handleToggleAvailability(item)}
                                                className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                                                    item.isAvailable !== false
                                                        ? 'bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300'
                                                        : 'bg-rose-500/15 text-rose-700 hover:bg-rose-500/25 dark:text-rose-300'
                                                }`}
                                            >
                                                {item.isAvailable !== false ? 'Available' : 'Unavailable'}
                                            </button>
                                        </td>
                                        <td className="py-3 pr-3 text-xs text-slate-500 dark:text-slate-400">
                                            {formatDate(item.createdAt)}
                                        </td>
                                        <td className="py-3 text-right">
                                            <div className="inline-flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    title="View"
                                                    aria-label={`View ${item.name}`}
                                                    onClick={() => {
                                                        setViewingItem(item);
                                                        setViewingActiveImage(item.imageUrl || '');
                                                    }}
                                                    className="rounded-lg border border-slate-300 p-1.5 text-slate-600 hover:border-[#F97316] hover:text-[#F97316] dark:border-slate-700 dark:text-slate-300"
                                                >
                                                    <FiEye size={14} />
                                                </button>
                                                <button
                                                    type="button"
                                                    title="Change Image"
                                                    aria-label={`Change image for ${item.name}`}
                                                    onClick={() => openImageModal(item)}
                                                    className="rounded-lg border border-slate-300 p-1.5 text-slate-600 hover:border-[#F97316] hover:text-[#F97316] dark:border-slate-700 dark:text-slate-300"
                                                >
                                                    <FiCamera size={14} />
                                                </button>
                                                <button
                                                    type="button"
                                                    title="Edit"
                                                    aria-label={`Edit ${item.name}`}
                                                    onClick={() => handleEdit(item)}
                                                    className="rounded-lg border border-slate-300 p-1.5 text-slate-600 hover:border-[#F97316] hover:text-[#F97316] dark:border-slate-700 dark:text-slate-300"
                                                >
                                                    <FiEdit2 size={14} />
                                                </button>
                                                <button
                                                    type="button"
                                                    title="Delete"
                                                    aria-label={`Delete ${item.name}`}
                                                    onClick={() => setConfirmDelete(item)}
                                                    className="rounded-lg border border-rose-300 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-rose-800 dark:hover:bg-rose-950/40"
                                                >
                                                    <FiTrash2 size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {pagination.totalPages > 1 && (
                    <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-xs dark:border-slate-800">
                        <span className="text-slate-500">
                            Page {pagination.page} of {pagination.totalPages}
                        </span>
                        <div className="flex gap-1.5">
                            <button
                                type="button"
                                disabled={page <= 1}
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 disabled:opacity-40 dark:border-slate-700"
                            >
                                <FiChevronLeft size={14} /> Prev
                            </button>
                            <button
                                type="button"
                                disabled={page >= pagination.totalPages}
                                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 disabled:opacity-40 dark:border-slate-700"
                            >
                                Next <FiChevronRight size={14} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Quick Change Image Modal */}
            {imageModalDish && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                    <form
                        onSubmit={handleSaveModalImages}
                        className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
                    >
                        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                            <h3 className="text-base font-bold">
                                Manage Images — {imageModalDish.name}
                            </h3>
                            <button
                                type="button"
                                aria-label="Close image manager"
                                onClick={closeImageModal}
                                className="rounded-lg p-1 text-slate-400 hover:text-slate-700"
                            >
                                <FiX size={18} />
                            </button>
                        </div>

                        <div>
                            <p className="mb-1.5 text-xs font-semibold">Current Main Image</p>
                            <div className="h-44 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                                {modalMainPreview || imageModalDish.imageUrl ? (
                                    <img
                                        src={modalMainPreview || imageModalDish.imageUrl}
                                        alt={imageModalDish.name}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <DishImagePlaceholder />
                                )}
                            </div>
                            <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-xs font-semibold hover:border-[#F97316] hover:text-[#F97316] dark:border-slate-700">
                                <FiUpload size={14} />
                                <span>{modalMainFile ? modalMainFile.name : 'Replace Main Image'}</span>
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/gif"
                                    onChange={(e) => {
                                        const picked = e.target.files?.[0];
                                        if (!picked || !validateFiles([picked])) return;
                                        setModalMainFile(picked);
                                        setModalMainPreview((prev) => {
                                            if (prev) URL.revokeObjectURL(prev);
                                            return URL.createObjectURL(picked);
                                        });
                                    }}
                                    className="hidden"
                                />
                            </label>
                        </div>

                        <div>
                            <p className="mb-1.5 text-xs font-semibold">
                                Additional Gallery Images ({(imageModalDish.additionalImages || []).length})
                            </p>
                            {(imageModalDish.additionalImages || []).length > 0 && (
                                <div className="mb-2 flex flex-wrap gap-2">
                                    {imageModalDish.additionalImages.map((img) => (
                                        <div
                                            key={img._id || img.url}
                                            className="relative h-16 w-16 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700"
                                        >
                                            <img
                                                src={img.url}
                                                alt="Dish gallery"
                                                className="h-full w-full object-cover"
                                            />
                                            <button
                                                type="button"
                                                title="Delete image"
                                                onClick={() => handleDeleteModalAdditionalImage(img)}
                                                className="absolute top-0.5 right-0.5 rounded-full bg-rose-600 p-0.5 text-white"
                                            >
                                                <FiX size={11} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-xs font-semibold hover:border-[#F97316] hover:text-[#F97316] dark:border-slate-700">
                                <FiCamera size={14} />
                                <span>Add More Additional Images</span>
                                <input
                                    type="file"
                                    multiple
                                    accept="image/jpeg,image/png,image/webp,image/gif"
                                    onChange={(e) => {
                                        const picked = Array.from(e.target.files || []);
                                        if (picked.length === 0 || !validateFiles(picked)) return;
                                        setModalExtraFiles((prev) => [...prev, ...picked]);
                                        setModalExtraPreviews((prev) => [
                                            ...prev,
                                            ...picked.map((f) => URL.createObjectURL(f)),
                                        ]);
                                    }}
                                    className="hidden"
                                />
                            </label>
                            {modalExtraPreviews.length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-2">
                                    {modalExtraPreviews.map((url) => (
                                        <img
                                            key={url}
                                            src={url}
                                            alt="Queued upload"
                                            className="h-14 w-14 rounded-lg border border-orange-400 object-cover"
                                        />
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                            <button
                                type="button"
                                onClick={closeImageModal}
                                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700"
                            >
                                Close
                            </button>
                            <button
                                type="submit"
                                disabled={savingImages}
                                className="rounded-lg bg-[#F97316] px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
                            >
                                {savingImages ? 'Uploading...' : 'Save Image Changes'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* View Dish Details & Gallery Modal */}
            {viewingItem && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                    <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
                        <div className="relative h-56 bg-slate-100 dark:bg-slate-800">
                            {viewingActiveImage || viewingItem.imageUrl ? (
                                <img
                                    src={viewingActiveImage || viewingItem.imageUrl}
                                    alt={viewingItem.name}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <DishImagePlaceholder />
                            )}
                            <button
                                type="button"
                                aria-label="Close"
                                onClick={() => setViewingItem(null)}
                                className="absolute top-3 right-3 rounded-full bg-black/75 p-2 text-white"
                            >
                                <FiX size={16} />
                            </button>
                        </div>

                        {Array.isArray(viewingItem.additionalImages) &&
                            viewingItem.additionalImages.length > 0 && (
                                <div className="flex gap-2 overflow-x-auto border-b border-slate-200 p-3 dark:border-slate-800">
                                    {[
                                        viewingItem.imageUrl,
                                        ...viewingItem.additionalImages.map((img) => img.url),
                                    ]
                                        .filter(Boolean)
                                        .map((url) => (
                                            <button
                                                key={url}
                                                type="button"
                                                onClick={() => setViewingActiveImage(url)}
                                                className={`h-14 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${
                                                    viewingActiveImage === url
                                                        ? 'border-[#F97316]'
                                                        : 'border-transparent'
                                                }`}
                                            >
                                                <img
                                                    src={url}
                                                    alt={viewingItem.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            </button>
                                        ))}
                                </div>
                            )}

                        <div className="space-y-3 p-5">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <span className="inline-flex items-center gap-1 text-xs font-bold uppercase text-[#F97316]">
                                        <FiTag size={12} /> {viewingItem.category}
                                    </span>
                                    <h3 className="mt-1 text-xl font-bold">{viewingItem.name}</h3>
                                </div>
                                <div className="text-right">
                                    <p className="text-xl font-extrabold text-[#F97316]">
                                        ₹{viewingItem.discountedPrice ?? viewingItem.price}
                                    </p>
                                    {viewingItem.discountedPrice !== null &&
                                        viewingItem.discountedPrice !== undefined && (
                                            <p className="text-xs text-slate-400 line-through">
                                                ₹{viewingItem.price}
                                            </p>
                                        )}
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-2 text-xs">
                                <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold dark:bg-slate-800">
                                    {viewingItem.isVeg !== false ? 'Veg' : 'Non-Veg'}
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 font-semibold dark:bg-slate-800">
                                    <FiClock size={12} /> {viewingItem.preparationTime || '15-20 mins'}
                                </span>
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-300">
                                {viewingItem.fullDescription ||
                                    viewingItem.shortDescription ||
                                    viewingItem.description}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <ConfirmDialog
                open={Boolean(confirmDelete)}
                title="Delete Dish"
                message={`Are you sure you want to delete "${confirmDelete?.name}"?`}
                confirmLabel="Delete"
                onConfirm={handleDeleteDish}
                onCancel={() => setConfirmDelete(null)}
            />
        </div>
    );
}
