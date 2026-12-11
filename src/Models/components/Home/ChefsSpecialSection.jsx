import { CalendarDays, ChefHat, Star, Utensils, UtensilsCrossed } from 'lucide-react';
import { Link } from 'react-router-dom';
import useSite from '../../../hooks/useSite';
import useScrollReveal from '../../../utils/useScrollReveal';

export default function ChefsSpecialSection() {
    const { foods } = useSite();
    const [ref, visible] = useScrollReveal();

    const availableFoods = foods.filter((f) => f.isAvailable !== false);
    const special =
        availableFoods.find((f) => f.isFeatured) ||
        availableFoods.find((f) => f.isBestseller) ||
        availableFoods[0] ||
        null;

    if (!special) {
        return null;
    }

    return (
        <section
            ref={ref}
            className={`reveal-section bg-neutral-950 py-20 text-white ${visible ? 'reveal-visible' : ''}`}
        >
            <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
                <div className="space-y-5">
                    <span className="inline-flex items-center gap-2 rounded-full border border-orange-500/40 bg-orange-500/10 px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-orange-400">
                        <ChefHat size={15} /> Chef&apos;s Special Tonight
                    </span>

                    <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                        {special.name}
                    </h2>

                    <div className="flex items-center gap-4 text-sm">
                        <span className="inline-flex items-center gap-1 font-bold text-amber-400">
                            <Star size={15} fill="currentColor" /> {special.rating || '4.9'} Chef Rating
                        </span>
                        <span className="text-neutral-400">•</span>
                        <span className="font-semibold text-orange-400">{special.category}</span>
                    </div>

                    <p className="text-base leading-relaxed text-neutral-300">
                        {special.fullDescription ||
                            special.shortDescription ||
                            special.description ||
                            'Prepared fresh on order with handpicked ingredients.'}
                    </p>

                    <div className="flex items-baseline gap-3 pt-1">
                        <span className="text-3xl font-black text-orange-400">
                            ₹{special.discountedPrice ?? special.price}
                        </span>
                        {special.discountedPrice !== null &&
                            special.discountedPrice !== undefined &&
                            Number(special.discountedPrice) < Number(special.price) && (
                                <span className="text-base text-neutral-400 line-through">
                                    ₹{special.price}
                                </span>
                            )}
                        <span className="text-xs text-neutral-400">Prepared fresh on order</span>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-3">
                        <Link
                            to="/reservations"
                            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition hover:bg-orange-600"
                        >
                            <CalendarDays size={16} /> Reserve for Dinner
                        </Link>
                        <Link
                            to="/menu"
                            className="inline-flex items-center gap-2 rounded-xl border border-neutral-700 bg-neutral-900 px-6 py-3 text-sm font-bold text-white transition hover:border-orange-500"
                        >
                            <Utensils size={16} /> Explore Full Menu
                        </Link>
                    </div>
                </div>

                <div className="overflow-hidden rounded-3xl border border-neutral-800 shadow-2xl">
                    {special.imageUrl ? (
                        <img
                            src={special.imageUrl}
                            alt={special.name}
                            className="h-[400px] w-full object-cover transition duration-700 hover:scale-105"
                            loading="lazy"
                        />
                    ) : (
                        <div className="flex h-[400px] w-full items-center justify-center bg-neutral-900 text-neutral-500">
                            <UtensilsCrossed size={40} />
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
