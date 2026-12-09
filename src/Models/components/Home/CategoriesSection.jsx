import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import useSite from '../../../hooks/useSite';
import useScrollReveal from '../../../utils/useScrollReveal';

const DEFAULT_CATEGORIES = [
    {
        name: 'Starters',
        image: 'https://images.unsplash.com/photo-1541014741259-de529411b96a?w=700',
        count: 'Crispy & Savoury',
    },
    {
        name: 'Main Course',
        image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=700',
        count: 'Signature Plates',
    },
    {
        name: 'Burgers & Pasta',
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700',
        count: 'Gourmet Classics',
    },
    {
        name: 'Desserts',
        image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=700',
        count: 'Sweet Finishes',
    },
];

const FALLBACK_IMAGES = [
    'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=700',
    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700',
    'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=700',
    'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=700',
];

export default function CategoriesSection() {
    const { foods } = useSite();
    const [ref, visible] = useScrollReveal();

    const categoryMap = new Map();
    for (const item of foods) {
        if (!item.category) continue;
        const current = categoryMap.get(item.category) || {
            name: item.category,
            image: item.imageUrl,
            total: 0,
        };
        current.total += 1;
        if (!current.image && item.imageUrl) current.image = item.imageUrl;
        categoryMap.set(item.category, current);
    }

    const categories =
        categoryMap.size > 0
            ? Array.from(categoryMap.values())
                  .slice(0, 4)
                  .map((c, i) => ({
                      name: c.name,
                      image: c.image || FALLBACK_IMAGES[i % FALLBACK_IMAGES.length],
                      count: `${c.total} ${c.total === 1 ? 'Dish' : 'Dishes'}`,
                  }))
            : DEFAULT_CATEGORIES;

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

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {categories.map((cat) => (
                    <Link
                        key={cat.name}
                        to={`/menu?category=${encodeURIComponent(cat.name)}`}
                        className="group relative h-72 overflow-hidden rounded-2xl bg-neutral-900 shadow-md"
                    >
                        <img
                            src={cat.image}
                            alt={cat.name}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                            loading="lazy"
                        />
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
        </section>
    );
}
