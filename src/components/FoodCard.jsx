import { Heart, Star } from 'lucide-react';
import useSite from '../hooks/useSite';

export default function FoodCard({ food }) {
    const { toggleFavourite, favourites } = useSite();
    const id = food._id || food.id || food.name;
    const isFav = favourites.includes(id);
    const imageSrc = food.imageUrl || food.image;
    const rating = food.rating || 4.8;
    const isAvailable = food.isAvailable !== false;

    return (
        <article className="luxury-food-card group flex flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl">
            <div className="relative h-56 overflow-hidden bg-neutral-100">
                <img
                    src={imageSrc}
                    alt={food.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60" />

                <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1 rounded-full bg-neutral-950/85 px-2.5 py-1 text-xs font-bold text-amber-400 backdrop-blur-sm">
                    <Star size={12} fill="currentColor" />
                    {rating}
                </span>

                <button
                    type="button"
                    aria-label={isFav ? 'Remove from favourites' : 'Add to favourites'}
                    onClick={() => toggleFavourite(id, food.name)}
                    className={`absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-sm transition ${isFav
                            ? 'bg-orange-500 text-white shadow-md'
                            : 'bg-white/90 text-neutral-700 hover:bg-orange-500 hover:text-white'
                        }`}
                >
                    <Heart size={16} fill={isFav ? 'currentColor' : 'none'} />
                </button>

                <span className="absolute bottom-3 left-3.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-neutral-800">
                    {food.category || 'Special'}
                </span>
            </div>

            <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-bold text-neutral-900">{food.name}</h3>
                    {food.isVeg !== undefined && (
                        <span
                            className={`mt-1 h-3.5 w-3.5 shrink-0 rounded-sm border-2 ${food.isVeg ? 'border-emerald-600 bg-emerald-500' : 'border-rose-600 bg-rose-500'
                                }`}
                            title={food.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                        />
                    )}
                </div>

                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-neutral-600 line-clamp-2">
                    {food.description ||
                        'Prepared fresh to order with handpicked spices and authentic culinary technique.'}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-neutral-100 pt-4">
                    <div>
                        <span className="text-xs font-medium text-neutral-400">Price</span>
                        <p className="text-xl font-extrabold text-neutral-900">₹{food.price}</p>
                    </div>

                    {!isAvailable && (
                        <span className="inline-flex items-center rounded-xl bg-neutral-200 px-4 py-2.5 text-xs font-bold text-neutral-500">
                            Sold Out
                        </span>
                    )}
                </div>
            </div>
        </article>
    );
}

