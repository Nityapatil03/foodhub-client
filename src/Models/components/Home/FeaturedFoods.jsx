import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import FoodCard from '../../../components/FoodCard';
import useSite from '../../../hooks/useSite';
import useScrollReveal from '../../../utils/useScrollReveal';

const FALLBACK_FOODS = [
    {
        id: 'sample-1',
        name: 'Wood-Fired Margherita Pizza',
        category: 'Main Course',
        description: 'San Marzano tomato glaze, fresh buffalo mozzarella, and sweet basil leaves.',
        price: 299,
        rating: 4.9,
        isVeg: true,
        imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=700',
    },
    {
        id: 'sample-2',
        name: 'Truffle Classic Cheeseburger',
        category: 'Burgers',
        description: 'Char-grilled patty, aged cheddar, caramelized onions, and house brioche bun.',
        price: 249,
        rating: 4.8,
        isVeg: false,
        imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700',
    },
    {
        id: 'sample-3',
        name: 'Creamy Alfredo Penne',
        category: 'Pasta',
        description: 'Silky parmesan garlic cream sauce tossed with herbs and roasted mushrooms.',
        price: 269,
        rating: 4.8,
        isVeg: true,
        imageUrl: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=700',
    },
];

export default function FeaturedFoods() {
    const { foods } = useSite();
    const [ref, visible] = useScrollReveal();

    const displayFoods = foods.length > 0 ? foods.slice(0, 6) : FALLBACK_FOODS;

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

                <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                    {displayFoods.map((food) => (
                        <FoodCard key={food._id || food.id} food={food} />
                    ))}
                </div>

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
