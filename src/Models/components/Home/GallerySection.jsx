import useSite from '../../../hooks/useSite';
import useScrollReveal from '../../../utils/useScrollReveal';

const FALLBACK_GALLERY = [
    {
        _id: 'gal-1',
        title: 'Evening Dining Hall',
        category: 'Ambience',
        imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800',
    },
    {
        _id: 'gal-2',
        title: 'Chef Plating Art',
        category: 'Kitchen',
        imageUrl: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800',
    },
    {
        _id: 'gal-3',
        title: 'Outdoor Garden Seating',
        category: 'Seating',
        imageUrl: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800',
    },
    {
        _id: 'gal-4',
        title: 'Wood-Fired Craft',
        category: 'Cuisine',
        imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800',
    },
    {
        _id: 'gal-5',
        title: 'Gourmet Burgers',
        category: 'Specials',
        imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800',
    },
    {
        _id: 'gal-6',
        title: 'Dessert Lounge',
        category: 'Desserts',
        imageUrl: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=800',
    },
];

export default function GallerySection() {
    const { siteData } = useSite();
    const [ref, visible] = useScrollReveal();
    const backendGallery = siteData?.gallery || [];
    const items = backendGallery.length >= 3 ? backendGallery.slice(0, 6) : FALLBACK_GALLERY;

    return (
        <section
            ref={ref}
            className={`reveal-section mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 ${visible ? 'reveal-visible' : ''}`}
        >
            <div className="mx-auto max-w-2xl text-center">
                <span className="text-xs font-extrabold uppercase tracking-[0.25em] text-orange-600">
                    RESTAURANT GALLERY
                </span>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl">
                    A Glimpse Inside FoodHub
                </h2>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                    <div
                        key={item._id}
                        className="group relative h-64 overflow-hidden rounded-2xl bg-neutral-900 shadow-sm"
                    >
                        <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                            loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80" />
                        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-orange-400">
                                {item.category}
                            </span>
                            <p className="text-base font-bold">{item.title}</p>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

