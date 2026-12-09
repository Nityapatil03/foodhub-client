import { ArrowRight, Gift, Percent, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import useScrollReveal from '../../../utils/useScrollReveal';

const OFFERS = [
    {
        badge: 'WEEKEND FEAST',
        title: '20% Off Family Table Reservations',
        description: 'Reserve a table for 4+ guests on Friday–Sunday evenings and enjoy complimentary starters.',
        cta: 'Book Family Table',
        to: '/reservations',
        icon: Gift,
        dark: true,
    },
    {
        badge: 'LUNCH SPECIAL',
        title: 'Artisan Lunch Combo at ₹399',
        description: 'Pair any signature pasta or wood-fired pizza with a handcrafted mocktail (12 PM – 3 PM).',
        cta: 'Explore Menu',
        to: '/menu',
        icon: Percent,
        dark: false,
    },
    {
        badge: 'CELEBRATION PACKAGE',
        title: 'Custom Birthday & Anniversary Setup',
        description: 'Request candlelit window or VIP lounge seating with complimentary dessert plating.',
        cta: 'Reserve VIP Seating',
        to: '/reservations',
        icon: Sparkles,
        dark: false,
    },
];

export default function OffersSection() {
    const [ref, visible] = useScrollReveal();

    return (
        <section
            ref={ref}
            className={`reveal-section mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 ${visible ? 'reveal-visible' : ''}`}
        >
            <div className="mx-auto max-w-2xl text-center">
                <span className="text-xs font-extrabold uppercase tracking-[0.25em] text-orange-600">
                    SPECIAL OFFERS & PROMOTIONS
                </span>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl">
                    Curated Dining Privileges
                </h2>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-3">
                {OFFERS.map((offer) => {
                    const Icon = offer.icon;
                    return (
                        <div
                            key={offer.title}
                            className={`flex flex-col justify-between rounded-2xl p-7 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl ${
                                offer.dark
                                    ? 'bg-neutral-950 text-white'
                                    : 'border border-orange-200/80 bg-white text-neutral-900'
                            }`}
                        >
                            <div>
                                <div className="flex items-center justify-between">
                                    <span className="rounded-full bg-orange-500/15 px-3 py-1 text-[11px] font-extrabold tracking-wider text-orange-500">
                                        {offer.badge}
                                    </span>
                                    <Icon className="text-orange-500" size={20} />
                                </div>
                                <h3 className="mt-5 text-xl font-extrabold">{offer.title}</h3>
                                <p
                                    className={`mt-2.5 text-sm leading-relaxed ${
                                        offer.dark ? 'text-neutral-300' : 'text-neutral-600'
                                    }`}
                                >
                                    {offer.description}
                                </p>
                            </div>

                            <Link
                                to={offer.to}
                                className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-orange-500 hover:text-orange-600"
                            >
                                {offer.cta} <ArrowRight size={16} />
                            </Link>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}

