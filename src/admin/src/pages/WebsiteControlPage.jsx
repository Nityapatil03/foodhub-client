import { useCallback, useEffect, useState } from 'react';
import { LoadingSkeleton, Toast } from '../components/AdminUI';
import MenuCategoriesTab from '../components/MenuCategoriesTab';
import MenuItemsTab from '../components/MenuItemsTab';
import adminApi, { categoryApi, getErrorMessage } from '../services/adminApi';

const TABS = [
    { key: 'general', label: 'General Content' },
    { key: 'menu-items', label: 'Menu Items' },
    { key: 'menu-categories', label: 'Menu Categories' },
];

export default function WebsiteControlPage() {
    const [activeTab, setActiveTab] = useState('general');
    const [form, setForm] = useState(null);
    const [bannerUrl, setBannerUrl] = useState('');
    const [logoFile, setLogoFile] = useState(null);
    const [saving, setSaving] = useState(false);
    const [categories, setCategories] = useState([]);
    const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('All');
    const [toast, setToast] = useState(null);

    const loadCategories = useCallback(async () => {
        try {
            const { data } = await categoryApi.get('/', { params: { includeInactive: true } });
            setCategories(Array.isArray(data) ? data : []);
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        }
    }, []);

    useEffect(() => {
        let active = true;
        Promise.all([adminApi.get('/settings'), categoryApi.get('/', { params: { includeInactive: true } })])
            .then(([settingsRes, categoriesRes]) => {
                if (!active) return;
                setForm(settingsRes.data);
                setBannerUrl(settingsRes.data.bannerImages?.[0]?.url || '');
                setCategories(Array.isArray(categoriesRes.data) ? categoriesRes.data : []);
            })
            .catch((err) => {
                if (active) setToast({ type: 'error', message: getErrorMessage(err) });
            });
        return () => {
            active = false;
        };
    }, []);

    if (!form) return <LoadingSkeleton rows={6} />;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            let response;
            if (logoFile) {
                const fd = new FormData();
                fd.append('logo', logoFile);
                fd.append('websiteName', form.websiteName);
                fd.append('heroTitle', form.heroTitle);
                fd.append('heroSubtitle', form.heroSubtitle);
                fd.append('aboutTitle', form.aboutTitle);
                fd.append('aboutContent', form.aboutContent);
                fd.append('contactEmail', form.contactEmail);
                fd.append('contactPhone', form.contactPhone);
                fd.append('address', form.address);
                fd.append('businessTimings', form.businessTimings);
                fd.append('totalSeatingCapacity', String(form.totalSeatingCapacity));
                fd.append('limitedSeatThreshold', String(form.limitedSeatThreshold));
                fd.append('reservationsEnabled', String(form.reservationsEnabled));
                fd.append('publicWebsiteUrl', form.publicWebsiteUrl || 'http://localhost:5173');
                response = await adminApi.put('/settings', fd);
            } else {
                response = await adminApi.put('/settings', {
                    ...form,
                    totalSeatingCapacity: Number(form.totalSeatingCapacity),
                    limitedSeatThreshold: Number(form.limitedSeatThreshold),
                    bannerImages: bannerUrl.trim() ? [{ url: bannerUrl.trim(), caption: 'Main Banner' }] : [],
                });
            }
            setForm(response.data);
            setLogoFile(null);
            setToast({ type: 'success', message: 'Website settings updated and synced!' });
        } catch (err) {
            setToast({ type: 'error', message: getErrorMessage(err) });
        } finally {
            setSaving(false);
        }
    };

    const handleViewCategoryItems = (categoryName) => {
        setSelectedCategoryFilter(categoryName);
        setActiveTab('menu-items');
    };

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold">Website Content (CMS)</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Manage general website content, menu items, and menu categories synced live with the customer website.
                    </p>
                </div>
            </div>

            {/* Website Content Section Tabs */}
            <div
                role="tablist"
                aria-label="Website Content Sections"
                className="inline-flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
                {TABS.map((tab) => {
                    const isActive = activeTab === tab.key;
                    return (
                        <button
                            key={tab.key}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => setActiveTab(tab.key)}
                            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                                isActive
                                    ? 'bg-[#F97316] text-white shadow-sm'
                                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                            }`}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {activeTab === 'general' && (
                <form
                    onSubmit={handleSubmit}
                    className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-semibold">Website Name</label>
                            <input
                                type="text"
                                value={form.websiteName || ''}
                                onChange={(e) => setForm((p) => ({ ...p, websiteName: e.target.value }))}
                                className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold">Logo URL (or upload file)</label>
                            <input
                                type="text"
                                value={form.logoUrl || ''}
                                onChange={(e) => setForm((p) => ({ ...p, logoUrl: e.target.value }))}
                                placeholder="https://..."
                                className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                            />
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                                className="mt-1.5 text-xs"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold">Homepage Hero Title</label>
                        <input
                            type="text"
                            value={form.heroTitle || ''}
                            onChange={(e) => setForm((p) => ({ ...p, heroTitle: e.target.value }))}
                            className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold">Homepage Subtitle</label>
                        <textarea
                            rows={2}
                            value={form.heroSubtitle || ''}
                            onChange={(e) => setForm((p) => ({ ...p, heroSubtitle: e.target.value }))}
                            className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold">Homepage Banner Image URL</label>
                        <input
                            type="url"
                            value={bannerUrl}
                            onChange={(e) => setBannerUrl(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-semibold">About Us Title</label>
                            <input
                                type="text"
                                value={form.aboutTitle || ''}
                                onChange={(e) => setForm((p) => ({ ...p, aboutTitle: e.target.value }))}
                                className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold">Public Website Preview URL</label>
                            <input
                                type="url"
                                value={form.publicWebsiteUrl || ''}
                                onChange={(e) =>
                                    setForm((p) => ({ ...p, publicWebsiteUrl: e.target.value }))
                                }
                                className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold">About Us Content</label>
                        <textarea
                            rows={3}
                            value={form.aboutContent || ''}
                            onChange={(e) => setForm((p) => ({ ...p, aboutContent: e.target.value }))}
                            className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-semibold">Contact Email</label>
                            <input
                                type="email"
                                value={form.contactEmail || ''}
                                onChange={(e) => setForm((p) => ({ ...p, contactEmail: e.target.value }))}
                                className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold">Contact Phone</label>
                            <input
                                type="text"
                                value={form.contactPhone || ''}
                                onChange={(e) => setForm((p) => ({ ...p, contactPhone: e.target.value }))}
                                className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold">Business Address</label>
                            <input
                                type="text"
                                value={form.address || ''}
                                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                                className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold">Business Timings</label>
                            <input
                                type="text"
                                value={form.businessTimings || ''}
                                onChange={(e) =>
                                    setForm((p) => ({ ...p, businessTimings: e.target.value }))
                                }
                                className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                            />
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                        <div>
                            <label className="mb-1 block text-xs font-semibold">Total Seating Capacity</label>
                            <input
                                type="number"
                                min={1}
                                value={form.totalSeatingCapacity || 50}
                                onChange={(e) =>
                                    setForm((p) => ({ ...p, totalSeatingCapacity: e.target.value }))
                                }
                                className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold">
                                Limited Seats Warning Threshold
                            </label>
                            <input
                                type="number"
                                min={1}
                                value={form.limitedSeatThreshold || 10}
                                onChange={(e) =>
                                    setForm((p) => ({ ...p, limitedSeatThreshold: e.target.value }))
                                }
                                className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                            />
                        </div>
                        <div className="flex items-end">
                            <label className="flex items-center gap-2 text-sm font-medium">
                                <input
                                    type="checkbox"
                                    checked={Boolean(form.reservationsEnabled)}
                                    onChange={(e) =>
                                        setForm((p) => ({ ...p, reservationsEnabled: e.target.checked }))
                                    }
                                />
                                Accept Online Reservations
                            </label>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        className="rounded-lg bg-[#F97316] px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
                    >
                        {saving ? 'Saving...' : 'Save Website Settings'}
                    </button>
                </form>
            )}

            {activeTab === 'menu-items' && (
                <MenuItemsTab
                    categories={categories}
                    initialCategoryFilter={selectedCategoryFilter}
                    onCategoriesChanged={loadCategories}
                    onToast={setToast}
                />
            )}

            {activeTab === 'menu-categories' && (
                <MenuCategoriesTab
                    categories={categories}
                    onRefresh={loadCategories}
                    onViewCategoryItems={handleViewCategoryItems}
                    onToast={setToast}
                />
            )}

            <Toast toast={toast} onClose={() => setToast(null)} />
        </div>
    );
}
