import { ChefHat, Clock, Heart, ShieldCheck, Star, Sun, Utensils } from 'lucide-react';
import useSite from '../../../hooks/useSite';
import useScrollReveal from '../../../utils/useScrollReveal';

const DEFAULT_FEATURES = [
    {
        icon: 'chef',
        title: 'Master Culinary Chefs',
        description: 'Signature recipes crafted with passion by seasoned culinary artisans.',
    },
    {
        icon: 'heart',
        title: 'Farm-Fresh Ingredients',
        description: 'Daily sourced produce, authentic spices, and zero artificial shortcuts.',
    },
    {
        icon: 'clock',
        title: 'Instant Seat Reservations',
        description: 'Live table availability checks so you never wait at the door.',
    },
    {
        icon: 'utensils',
        title: 'Luxury Ambience',
        description: 'Curated indoor, window, outdoor patio, and VIP family dining zones.',
    },
];

const ICON_MAP = {
    chef: ChefHat,
    clock: Clock,
    heart: Heart,
    utensils: Utensils,
    star: Star,
    sun: Sun,
    shield: ShieldCheck,
};

export default function FeaturesSection() {
    const { siteData } = useSite();
    const [ref, visible] = useScrollReveal();

    const backendServices = siteData?.services || [];
    const items = backendServices.length > 0 ? backendServices : DEFAULT_FEATURES;

    return (
        <section
            ref={ref}
            className={`reveal-section bg-neutral-950 py-20 text-white ${visible ? 'reveal-visible' : ''}`}
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-2xl text-center">
                    <span className="text-xs font-extrabold uppercase tracking-[0.25em] text-orange-400">
                        WHY CHOOSE FOODHUB
                    </span>
                    <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                        Dining Elevated to Perfection
                    </h2>
                    <p className="mt-3 text-sm text-neutral-400 sm:text-base">
                        Every detail — from kitchen craft to seating comfort — is tailored for a seamless
                        experience.
                    </p>
                </div>

                <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {items.map((feature, index) => {
                        const IconComp = ICON_MAP[feature.icon] || Utensils;
                        return (
                            <div
                                key={feature._id || index}
                                className="group rounded-2xl border border-neutral-800 bg-neutral-900/80 p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-orange-500/50 hover:bg-neutral-900"
                            >
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500/15 text-orange-400 transition group-hover:bg-orange-500 group-hover:text-white">
                                    <IconComp size={22} />
                                </div>
                                <h3 className="mt-5 text-lg font-bold text-white">{feature.title}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                                    {feature.description}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
