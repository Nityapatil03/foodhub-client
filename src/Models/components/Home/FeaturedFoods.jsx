import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import FoodCard from '../../../components/FoodCard';
import useSite from '../../../hooks/useSite';
import useScrollReveal from '../../../utils/useScrollReveal';

export default function FeaturedFoods() {
    const { foods } = useSite();
    const [ref, visible] = useScrollReveal();

    const availableFoods = foods.filter((item) => item.isAvailable !== false);
    const featuredOnly = availableFoods.filter((item) => item.isFeatured);
    const displayFoods = (featuredOnly.length > 0 ? featuredOnly : availableFoods).slice(0, 6);

    return (
        <section
            ref={ref}
            className={`reveal-section border-y border-neutral-200/80 bg-white py-20 ${visible ? 'reveal-visible' : ''}`}
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-2xl text-center">
                    <span className="text-xs font-extrabold uppercase tracking-[0.25em] text-orange-600">
                        BEST-SELLING DISHES
                    </span>
                    <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl">
                        Guest Favourites & House Classics
                    </h2>
                    <p className="mt-3 text-sm text-neutral-600 sm:text-base">
                        Crafted fresh on order. Save your favourites and reserve a table to enjoy them fresh at FoodHub.
                    </p>
                </div>

                {displayFoods.length === 0 ? (
                    <div className="mt-12 rounded-2xl border border-neutral-200 bg-neutral-50 p-10 text-center text-sm text-neutral-500">
                        Fresh dishes are being added by our kitchen. Visit the Menu page to check live availability.
                    </div>
                ) : (
                    <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                        {displayFoods.map((food) => (
                            <FoodCard key={food._id || food.id} food={food} />
                        ))}
                    </div>
                )}

                <div className="mt-12 text-center">
                    <Link
                        to="/menu"
                        className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition hover:-translate-y-0.5 hover:bg-orange-600"
                    >
                        View Full Menu <ArrowRight size={18} />
                    </Link>
                </div>
            </div>
        </section>
    );
}
