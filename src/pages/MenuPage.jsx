import { AlertCircle, Clock, Flame, RefreshCw, Search, Sparkles, UtensilsCrossed, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import FoodCard from '../components/FoodCard';
import useSite from '../hooks/useSite';

function MenuSkeletonGrid() {
    return (
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
                <div
                    key={idx}
                    className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm"
                >
                    <div className="h-56 animate-pulse bg-neutral-200" />
                    <div className="space-y-3 p-5">
                        <div className="h-5 w-2/3 animate-pulse rounded bg-neutral-200" />
                        <div className="h-4 w-full animate-pulse rounded bg-neutral-100" />
                        <div className="h-4 w-4/5 animate-pulse rounded bg-neutral-100" />
                        <div className="flex items-center justify-between pt-3">
                            <div className="h-6 w-20 animate-pulse rounded bg-neutral-200" />
                            <div className="h-8 w-24 animate-pulse rounded-xl bg-neutral-200" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

export default function MenuPage() {
    const { foods, menuCategories, menuError, loading, refreshData } = useSite();
    const [searchParams] = useSearchParams();
    const initialCat = searchParams.get('category') || 'All';

    const [search, setSearch] = useState('');
    const [category, setCategory] = useState(initialCat);
    const [vegOnly, setVegOnly] = useState('all');
    const [sortBy, setSortBy] = useState('newest');
    const [selectedDish, setSelectedDish] = useState(null);
    const [selectedDishImage, setSelectedDishImage] = useState('');

    const availableFoods = useMemo(
        () => foods.filter((item) => item.isAvailable !== false),
        [foods]
    );

    const featuredFoods = useMemo(
        () => availableFoods.filter((item) => item.isFeatured),
        [availableFoods]
    );

    const categories = useMemo(() => {
        const names = new Set();
        menuCategories.forEach((cat) => {
            if (cat?.name) names.add(cat.name);
        });
        availableFoods.forEach((item) => {
            if (item?.category) names.add(item.category);
        });
        return ['All', ...Array.from(names)];
    }, [menuCategories, availableFoods]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        const result = availableFoods.filter((item) => {
            if (
                category !== 'All' &&
                String(item.category || '').toLowerCase() !== category.toLowerCase()
            ) {
                return false;
            }
            if (vegOnly === 'veg' && !item.isVeg) return false;
            if (vegOnly === 'nonveg' && item.isVeg) return false;
            if (
                q &&
                !`${item.name} ${item.shortDescription || ''} ${item.description || ''} ${item.category}`
                    .toLowerCase()
                    .includes(q)
            ) {
                return false;
            }
            return true;
        });

        if (sortBy === 'price_asc') {
            return [...result].sort(
                (a, b) => Number(a.discountedPrice ?? a.price) - Number(b.discountedPrice ?? b.price)
            );
        }
        if (sortBy === 'price_desc') {
            return [...result].sort(
                (a, b) => Number(b.discountedPrice ?? b.price) - Number(a.discountedPrice ?? a.price)
            );
        }
        return result;
    }, [availableFoods, category, vegOnly, search, sortBy]);

    const hasActiveFilters = search.trim() !== '' || category !== 'All' || vegOnly !== 'all';

    return (
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="mb-10">
                <span className="text-xs font-extrabold uppercase tracking-[0.25em] text-orange-600">
                    OUR MENU
                </span>
                <h1 className="mt-2 text-3xl font-extrabold text-neutral-900 sm:text-4xl">
                    Explore Fresh Dishes
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-neutral-600">
                    Freshly prepared dishes from our kitchen, updated live from the FoodHub menu.
                </p>
            </div>

            {menuError && (
                <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
                    <div className="flex items-center gap-2.5">
                        <AlertCircle size={18} className="shrink-0 text-rose-600" />
                        <span>{menuError}</span>
                    </div>
                    <button
                        type="button"
                        onClick={refreshData}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                    >
                        <RefreshCw size={13} /> Retry
                    </button>
                </div>
            )}

            {/* Featured Dishes Highlight */}
            {!loading && featuredFoods.length > 0 && !hasActiveFilters && (
                <section className="mb-12">
                    <div className="mb-5 flex items-center gap-2">
                        <Sparkles size={18} className="text-orange-500" />
                        <h2 className="text-xl font-extrabold text-neutral-900">Featured Dishes</h2>
                    </div>
                    <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                        {featuredFoods.slice(0, 3).map((food) => (
                            <FoodCard
                                key={food._id}
                                food={food}
                                onSelect={(dish) => {
                                    setSelectedDish(dish);
                                    setSelectedDishImage(dish.imageUrl || '');
                                }}
                            />
                        ))}
                    </div>
                </section>
            )}

            {/* Search, Veg/Non-Veg & Price Sort */}
            <div className="mb-6 flex flex-wrap items-center gap-3">
                <div className="relative min-w-[240px] flex-1">
                    <Search size={16} className="absolute top-3 left-3.5 text-neutral-400" />
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search dishes..."
                        className="w-full rounded-xl border border-neutral-300 bg-white py-2.5 pr-4 pl-10 text-sm focus:border-orange-500 focus:outline-none"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {[
                        { key: 'all', label: 'All' },
                        { key: 'veg', label: 'Veg' },
                        { key: 'nonveg', label: 'Non-Veg' },
                    ].map((opt) => (
                        <button
                            key={opt.key}
                            type="button"
                            onClick={() => setVegOnly(opt.key)}
                            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                                vegOnly === opt.key
                                    ? 'bg-neutral-950 text-white'
                                    : 'border border-neutral-300 bg-white text-neutral-700 hover:border-neutral-400'
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}

                    <select
                        aria-label="Sort dishes by price"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-neutral-700 focus:border-orange-500 focus:outline-none"
                    >
                        <option value="newest">Sort: Featured / Latest</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                    </select>
                </div>
            </div>

            {/* Dynamic Category Pills */}
            <div className="mb-8 flex flex-wrap gap-2">
                {categories.map((cat) => (
                    <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                            category === cat
                                ? 'bg-orange-500 text-white shadow-sm'
                                : 'border border-neutral-300 bg-white text-neutral-700 hover:border-orange-400'
                        }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {loading ? (
                <MenuSkeletonGrid />
            ) : filtered.length === 0 ? (
                <div className="rounded-2xl border border-neutral-200 bg-white p-12 text-center text-sm text-neutral-500">
                    {availableFoods.length === 0 ? (
                        <p>
                            No dishes available yet. Add items from the Admin dashboard or check back
                            soon.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            <p>No dishes match your selected filters or search query.</p>
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('');
                                    setCategory('All');
                                    setVegOnly('all');
                                }}
                                className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-white hover:bg-orange-600"
                            >
                                Reset Filters
                            </button>
                        </div>
                    )}
                </div>
            ) : (
                <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                    {filtered.map((food) => (
                        <FoodCard
                            key={food._id}
                            food={food}
                            onSelect={(dish) => {
                                setSelectedDish(dish);
                                setSelectedDishImage(dish.imageUrl || '');
                            }}
                        />
                    ))}
                </div>
            )}

            {/* Dish Detail Modal */}
            {selectedDish && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
                    onClick={() => setSelectedDish(null)}
                >
                    <div
                        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="relative h-60 bg-neutral-100">
                            {selectedDishImage || selectedDish.imageUrl ? (
                                <img
                                    src={selectedDishImage || selectedDish.imageUrl}
                                    alt={selectedDish.name}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-neutral-400">
                                    <UtensilsCrossed size={32} />
                                    <span className="text-xs font-medium">No image available</span>
                                </div>
                            )}
                            <button
                                type="button"
                                aria-label="Close dish details"
                                onClick={() => setSelectedDish(null)}
                                className="absolute top-3 right-3 rounded-full bg-black/75 p-2 text-white hover:bg-black"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {Array.isArray(selectedDish.additionalImages) &&
                            selectedDish.additionalImages.length > 0 && (
                                <div className="flex gap-2 overflow-x-auto border-b border-neutral-100 px-6 py-3">
                                    {[
                                        selectedDish.imageUrl,
                                        ...selectedDish.additionalImages.map((img) => img.url),
                                    ]
                                        .filter(Boolean)
                                        .map((url) => (
                                            <button
                                                key={url}
                                                type="button"
                                                onClick={() => setSelectedDishImage(url)}
                                                className={`h-14 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${
                                                    (selectedDishImage || selectedDish.imageUrl) === url
                                                        ? 'border-orange-500'
                                                        : 'border-transparent'
                                                }`}
                                            >
                                                <img
                                                    src={url}
                                                    alt={selectedDish.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            </button>
                                        ))}
                                </div>
                            )}

                        <div className="space-y-4 p-6">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <span className="text-xs font-extrabold uppercase tracking-wider text-orange-600">
                                        {selectedDish.category}
                                    </span>
                                    <h3 className="mt-1 text-2xl font-extrabold text-neutral-900">
                                        {selectedDish.name}
                                    </h3>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-black text-orange-600">
                                        ₹{selectedDish.discountedPrice ?? selectedDish.price}
                                    </p>
                                    {selectedDish.discountedPrice !== null &&
                                        selectedDish.discountedPrice !== undefined &&
                                        Number(selectedDish.discountedPrice) <
                                            Number(selectedDish.price) && (
                                            <p className="text-xs text-neutral-400 line-through">
                                                ₹{selectedDish.price}
                                            </p>
                                        )}
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-2 text-xs font-semibold text-neutral-700">
                                <span
                                    className={`rounded-full px-3 py-1 ${
                                        selectedDish.isVeg !== false
                                            ? 'bg-emerald-50 text-emerald-700'
                                            : 'bg-rose-50 text-rose-700'
                                    }`}
                                >
                                    {selectedDish.isVeg !== false ? 'Vegetarian' : 'Non-Vegetarian'}
                                </span>
                                {selectedDish.preparationTime && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-3 py-1">
                                        <Clock size={12} /> {selectedDish.preparationTime}
                                    </span>
                                )}
                                {selectedDish.spiceLevel && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-3 py-1">
                                        <Flame size={12} /> {selectedDish.spiceLevel} Spice
                                    </span>
                                )}
                            </div>

                            <p className="text-sm leading-relaxed text-neutral-600">
                                {selectedDish.fullDescription ||
                                    selectedDish.shortDescription ||
                                    selectedDish.description ||
                                    'Prepared fresh to order with handpicked ingredients.'}
                            </p>

                            {Array.isArray(selectedDish.ingredients) &&
                                selectedDish.ingredients.length > 0 && (
                                    <div>
                                        <p className="text-xs font-extrabold uppercase tracking-wider text-neutral-500">
                                            Ingredients
                                        </p>
                                        <div className="mt-2 flex flex-wrap gap-1.5">
                                            {selectedDish.ingredients.map((ing) => (
                                                <span
                                                    key={ing}
                                                    className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-700"
                                                >
                                                    {ing}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
