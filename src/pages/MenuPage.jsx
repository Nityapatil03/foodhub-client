import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import FoodCard from '../components/FoodCard';
import useSite from '../hooks/useSite';

export default function MenuPage() {
    const { foods, loading } = useSite();
    const [searchParams] = useSearchParams();
    const initialCat = searchParams.get('category') || 'All';

    const [search, setSearch] = useState('');
    const [category, setCategory] = useState(initialCat);
    const [vegOnly, setVegOnly] = useState('all');

    const categories = useMemo(() => {
        const set = new Set(foods.map((f) => f.category).filter(Boolean));
        return ['All', ...Array.from(set)];
    }, [foods]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return foods.filter((item) => {
            if (category !== 'All' && item.category !== category) return false;
            if (vegOnly === 'veg' && !item.isVeg) return false;
            if (vegOnly === 'nonveg' && item.isVeg) return false;
            if (q && !`${item.name} ${item.description || ''} ${item.category}`.toLowerCase().includes(q)) {
                return false;
            }
            return true;
        });
    }, [foods, category, vegOnly, search]);

    return (
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="mb-10">
                <span className="text-xs font-extrabold uppercase tracking-[0.25em] text-orange-600">
                    OUR MENU
                </span>
                <h1 className="mt-2 text-3xl font-extrabold text-neutral-900 sm:text-4xl">
                    Explore Fresh Dishes
                </h1>
            </div>

            <div className="mb-8 flex flex-wrap items-center gap-3">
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

                <div className="flex gap-2">
                    {[
                        { key: 'all', label: 'All' },
                        { key: 'veg', label: 'Veg' },
                        { key: 'nonveg', label: 'Non-Veg' },
                    ].map((opt) => (
                        <button
                            key={opt.key}
                            type="button"
                            onClick={() => setVegOnly(opt.key)}
                            className={`rounded-full px-4 py-2 text-xs font-bold ${
                                vegOnly === opt.key
                                    ? 'bg-neutral-950 text-white'
                                    : 'border border-neutral-300 bg-white text-neutral-700'
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="mb-8 flex flex-wrap gap-2">
                {categories.map((cat) => (
                    <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                            category === cat
                                ? 'bg-orange-500 text-white'
                                : 'border border-neutral-300 bg-white text-neutral-700 hover:border-orange-400'
                        }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {loading ? (
                <p className="py-12 text-center text-sm text-neutral-500">Loading menu...</p>
            ) : filtered.length === 0 ? (
                <div className="rounded-2xl border border-neutral-200 bg-white p-12 text-center text-sm text-neutral-500">
                    No dishes available yet. Add items from the Admin dashboard or check back soon.
                </div>
            ) : (
                <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                    {filtered.map((food) => (
                        <FoodCard key={food._id} food={food} />
                    ))}
                </div>
            )}
        </div>
    );
}

