import { Quote, Star } from 'lucide-react';
import useSite from '../../../hooks/useSite';
import useScrollReveal from '../../../utils/useScrollReveal';

const FALLBACK_REVIEWS = [
    {
        _id: 'rev-1',
        customerName: 'Aarav Sharma',
        rating: 5,
        comment:
            'Incredible dining ambience and zero waiting time! Checking live seat availability online made our anniversary dinner effortless.',
    },
    {
        _id: 'rev-2',
        customerName: 'Priya Deshmukh',
        rating: 5,
        comment:
            'Wood-fired Margherita and Truffle Risotto were phenomenal. Warm staff and super comfortable window seating.',
    },
    {
        _id: 'rev-3',
        customerName: 'Rohan Kulkarni',
        rating: 5,
        comment:
            'Best restaurant experience in town. Clean presentation, rich flavours, and instant reservation updates.',
    },
];

export default function TestimonialsSection() {
    const { siteData } = useSite();
    const [ref, visible] = useScrollReveal();
    const backendReviews = siteData?.reviews || [];
    const reviews = backendReviews.length > 0 ? backendReviews.slice(0, 3) : FALLBACK_REVIEWS;

    return (
        <section
            ref={ref}
            className={`reveal-section border-y border-neutral-200/80 bg-white py-20 ${visible ? 'reveal-visible' : ''}`}
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-2xl text-center">
                    <span className="text-xs font-extrabold uppercase tracking-[0.25em] text-orange-600">
                        CUSTOMER TESTIMONIALS
                    </span>
                    <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl">
                        Loved by Food Lovers
                    </h2>
                </div>

                <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {reviews.map((rev) => (
                        <article
                            key={rev._id}
                            className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-[#faf6f0] p-6 transition hover:-translate-y-1 hover:shadow-lg"
                        >
                            <div>
                                <div className="flex items-center justify-between">
                                    <div className="flex gap-1 text-amber-500">
                                        {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                                            <Star key={i} size={15} fill="currentColor" />
                                        ))}
                                    </div>
                                    <Quote className="text-orange-300" size={24} />
                                </div>
                                <p className="mt-4 text-sm leading-relaxed text-neutral-700">
                                    &ldquo;{rev.comment}&rdquo;
                                </p>
                            </div>
                            <p className="mt-5 border-t border-orange-200/60 pt-3 text-sm font-bold text-neutral-900">
                                — {rev.customerName}
                            </p>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
