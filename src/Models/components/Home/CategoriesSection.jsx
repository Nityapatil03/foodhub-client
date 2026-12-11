import { ArrowRight, UtensilsCrossed } from 'lucide-react';
import { Link } from 'react-router-dom';
import useSite from '../../../hooks/useSite';
import useScrollReveal from '../../../utils/useScrollReveal';

export default function CategoriesSection() {
    const { foods, menuCategories } = useSite();
    const [ref, visible] = useScrollReveal();

    const availableFoods = foods.filter((f) => f.isAvailable !== false);
    const categoryMap = new Map();

    for (const cat of menuCategories) {
        if (!cat?.name) continue;
        categoryMap.set(cat.name.toLowerCase(), {
            name: cat.name,
            image: cat.imageUrl || '',
            total: 0,
        });
    }

    for (const item of availableFoods) {
        if (!item.category) continue;
        const key = item.category.toLowerCase();
        const current = categoryMap.get(key) || {
            name: item.category,
            image: '',
            total: 0,
        };
        current.total += 1;
        if (!current.image && item.imageUrl) current.image = item.imageUrl;
        categoryMap.set(key, current);
    }

    const categories = Array.from(categoryMap.values())
        .slice(0, 4)
        .map((c) => ({
            name: c.name,
            image: c.image,
            count: `${c.total} ${c.total === 1 ? 'Dish' : 'Dishes'}`,
        }));

    return (
        <section
            ref={ref}
            className={`reveal-section mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 ${visible ? 'reveal-visible' : ''}`}
        >
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <span className="text-xs font-extrabold uppercase tracking-[0.25em] text-orange-600">
                        POPULAR CATEGORIES
                    </span>
                    <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl">
                        Explore Our Culinary Collections
                    </h2>
                </div>
                <Link
                    to="/menu"
                    className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-bold text-neutral-900 transition hover:border-orange-500 hover:text-orange-600"
                >
                    Explore Full Menu <ArrowRight size={16} />
                </Link>
            </div>

            {categories.length === 0 ? (
                <div className="mt-10 rounded-2xl border border-neutral-200 bg-white p-10 text-center text-sm text-neutral-500">
                    Categories added from the Admin Menu section will appear here.
                </div>
            ) : (
                <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {categories.map((cat) => (
                        <Link
                            key={cat.name}
                            to={`/menu?category=${encodeURIComponent(cat.name)}`}
                            className="group relative h-72 overflow-hidden rounded-2xl bg-neutral-900 shadow-md"
                        >
                            {cat.image ? (
                                <img
                                    src={cat.image}
                                    alt={cat.name}
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    loading="lazy"
                                />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center bg-neutral-800 text-neutral-500">
                                    <UtensilsCrossed size={32} />
                                </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
                            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                                <p className="text-xs font-bold uppercase tracking-wider text-orange-400">
                                    {cat.count}
                                </p>
                                <h3 className="mt-1 text-xl font-extrabold">{cat.name}</h3>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </section>
    );
}
