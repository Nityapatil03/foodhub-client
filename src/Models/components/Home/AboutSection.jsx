import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import useSite from '../../../hooks/useSite';
import useScrollReveal from '../../../utils/useScrollReveal';

export default function AboutSection() {
    const { siteData } = useSite();
    const [ref, visible] = useScrollReveal();
    const settings = siteData?.settings;

    return (
        <section
            ref={ref}
            className={`reveal-section border-y border-neutral-200/80 bg-white py-20 ${visible ? 'reveal-visible' : ''}`}
        >
            <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
                <div className="relative">
                    <div className="overflow-hidden rounded-3xl shadow-xl">
                        <img
                            src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=900"
                            alt="FoodHub restaurant dining"
                            className="h-[420px] w-full object-cover transition duration-700 hover:scale-105"
                            loading="lazy"
                        />
                    </div>
                    <div className="absolute right-6 -bottom-6 rounded-2xl bg-neutral-950 px-6 py-4 text-white shadow-xl">
                        <p className="text-2xl font-black text-orange-400">100%</p>
                        <p className="text-xs font-semibold text-neutral-300">Quality Dining Experience</p>
                    </div>
                </div>

                <div className="space-y-5 pt-4 lg:pt-0">
                    <span className="text-xs font-extrabold uppercase tracking-[0.25em] text-orange-600">
                        ABOUT OUR RESTAURANT
                    </span>

                    <h2 className="text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl">
                        {settings?.aboutTitle || 'Great Food Creates Great Memories.'}
                    </h2>

                    <p className="text-base leading-relaxed text-neutral-600">
                        {settings?.aboutContent ||
                            'At FoodHub, we believe dining is more than just a meal. It is about bringing friends and family together over thoughtfully crafted dishes, warm ambience, and seamless hospitality.'}
                    </p>

                    <div className="grid gap-3 pt-2 sm:grid-cols-2">
                        {[
                            'Handpicked fresh ingredients',
                            'Prepared fresh on order',
                            'Indoor, Window & VIP seating',
                            'Live real-time seat booking',
                        ].map((point) => (
                            <p key={point} className="flex items-center gap-2.5 text-sm font-semibold text-neutral-800">
                                <CheckCircle2 size={18} className="shrink-0 text-orange-500" />
                                <span>{point}</span>
                            </p>
                        ))}
                    </div>

                    <div className="pt-3">
                        <Link
                            to="/about"
                            className="inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-6 py-3 text-sm font-bold text-white transition hover:bg-orange-500"
                        >
                            Discover Our Story <ArrowRight size={17} />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
