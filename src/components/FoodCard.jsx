import { Clock, Flame, Heart, Star, UtensilsCrossed } from 'lucide-react';
import { useState } from 'react';
import useSite from '../hooks/useSite';

export default function FoodCard({ food, onSelect }) {
    const { toggleFavourite, favourites } = useSite();
    const [imgError, setImgError] = useState(false);
    const id = food._id || food.id || food.name;
    const isFav = favourites.includes(id);
    const imageSrc = food.imageUrl || food.image || '';
    const rating = food.rating || 4.8;
    const isAvailable = food.isAvailable !== false;
    const hasDiscount =
        food.discountedPrice !== null &&
        food.discountedPrice !== undefined &&
        Number(food.discountedPrice) < Number(food.price);
    const displayPrice = hasDiscount ? food.discountedPrice : food.price;
    const descriptionText =
        food.shortDescription ||
        food.description ||
        food.fullDescription ||
        'Prepared fresh to order with handpicked spices and authentic culinary technique.';

    return (
        <article className="luxury-food-card group flex flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl">
            <div
                className={`relative h-56 overflow-hidden bg-neutral-100 ${onSelect ? 'cursor-pointer' : ''}`}
                onClick={onSelect ? () => onSelect(food) : undefined}
            >
                {imageSrc && !imgError ? (
                    <img
                        src={imageSrc}
                        alt={food.name}
                        onError={() => setImgError(true)}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        loading="lazy"
                    />
                ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-neutral-100 text-neutral-400">
                        <UtensilsCrossed size={28} />
                        <span className="text-xs font-medium">No image available</span>
                    </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-70" />

                <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-neutral-950/85 px-2.5 py-1 text-xs font-bold text-amber-400 backdrop-blur-sm">
                        <Star size={12} fill="currentColor" />
                        {rating}
                    </span>
                    {food.isBestseller && (
                        <span className="rounded-full bg-orange-500 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow">
                            Bestseller
                        </span>
                    )}
                    {food.isFeatured && (
                        <span className="rounded-full bg-amber-400 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-neutral-950 shadow">
                            Featured
                        </span>
                    )}
                </div>

                <button
                    type="button"
                    aria-label={isFav ? 'Remove from favourites' : 'Add to favourites'}
                    onClick={(e) => {
                        e.stopPropagation();
                        toggleFavourite(id, food.name);
                    }}
                    className={`absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-sm transition ${
                        isFav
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
                    <h3
                        onClick={onSelect ? () => onSelect(food) : undefined}
                        className={`text-lg font-bold text-neutral-900 ${
                            onSelect ? 'cursor-pointer hover:text-orange-600' : ''
                        }`}
                    >
                        {food.name}
                    </h3>
                    {food.isVeg !== undefined && (
                        <span
                            className={`mt-1 h-3.5 w-3.5 shrink-0 rounded-sm border-2 ${
                                food.isVeg
                                    ? 'border-emerald-600 bg-emerald-500'
                                    : 'border-rose-600 bg-rose-500'
                            }`}
                            title={food.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                        />
                    )}
                </div>

                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-neutral-600 line-clamp-2">
                    {descriptionText}
                </p>

                {(food.preparationTime || food.spiceLevel) && (
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-medium text-neutral-500">
                        {food.preparationTime && (
                            <span className="inline-flex items-center gap-1">
                                <Clock size={13} className="text-orange-500" />
                                {food.preparationTime}
                            </span>
                        )}
                        {food.spiceLevel && (
                            <span className="inline-flex items-center gap-1">
                                <Flame size={13} className="text-orange-500" />
                                {food.spiceLevel} Spice
                            </span>
                        )}
                    </div>
                )}

                <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-4">
                    <div>
                        <span className="text-xs font-medium text-neutral-400">Price</span>
                        <div className="flex items-baseline gap-2">
                            <p className="text-xl font-extrabold text-neutral-900">₹{displayPrice}</p>
                            {hasDiscount && (
                                <span className="text-sm font-medium text-neutral-400 line-through">
                                    ₹{food.price}
                                </span>
                            )}
                        </div>
                    </div>

                    {!isAvailable ? (
                        <span className="inline-flex items-center rounded-xl bg-neutral-200 px-4 py-2 text-xs font-bold text-neutral-500">
                            Sold Out
                        </span>
                    ) : (
                        onSelect && (
                            <button
                                type="button"
                                onClick={() => onSelect(food)}
                                className="rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2 text-xs font-bold text-orange-600 transition hover:bg-orange-500 hover:text-white"
                            >
                                View Details
                            </button>
                        )
                    )}
                </div>
            </div>
        </article>
    );
}
