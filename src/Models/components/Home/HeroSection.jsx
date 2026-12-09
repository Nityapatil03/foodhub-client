import { useEffect, useState } from 'react';
import {
    ArrowRight,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Clock,
    MapPin,
    Star,
    Utensils,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import useSite from '../../../hooks/useSite';

const DEFAULT_SLIDES = [
    {
        subtitle: 'WELCOME TO FOODHUB',
        title: 'Discover The Taste Of Happiness.',
        highlight: 'Happiness.',
        description:
            'Experience extraordinary flavours, freshly prepared signature dishes, and unforgettable candlelit dining moments.',
        image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1920',
        tag: 'A Perfect Dining Experience',
    },
    {
        subtitle: 'FRESH FROM OUR KITCHEN',
        title: 'Crafted Cuisine Made With Passion.',
        highlight: 'Passion.',
        description:
            'Every plate tells a culinary story — artisanal spices, wood-fired warmth, and farm-fresh seasonal ingredients.',
        image: 'https://images.unsplash.com/photo-1515003197210-e0cd7184f8b5?w=1920',
        tag: 'Fresh Ingredients Daily',
    },
    {
        subtitle: 'CURATED TABLE RESERVATIONS',
        title: 'Make Every Meal A Special Moment.',
        highlight: 'Special Moment.',
        description:
            'From intimate window tables to family celebrations, reserve your preferred seating in seconds.',
        image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1920',
        tag: 'Your Table Is Waiting',
    },
];

export default function HeroSection() {
    const { siteData } = useSite();
    const settings = siteData?.settings;

    const slides = DEFAULT_SLIDES.map((s, idx) => {
        if (idx === 0 && settings) {
            return {
                ...s,
                description: settings.heroSubtitle || s.description,
                image: settings.bannerImages?.[0]?.url || s.image,
            };
        }
        return s;
    });

    const [activeSlide, setActiveSlide] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setActiveSlide((current) => (current + 1) % slides.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [slides.length]);

    const nextSlide = () => setActiveSlide((c) => (c + 1) % slides.length);
    const prevSlide = () => setActiveSlide((c) => (c - 1 + slides.length) % slides.length);

    const slide = slides[activeSlide];

    return (
        <section className="foodhub-hero">
            {slides.map((item, index) => (
                <div
                    key={index}
                    className={`hero-background ${activeSlide === index ? 'active' : ''}`}
                    style={{ backgroundImage: `url(${item.image})` }}
                />
            ))}

            <div className="hero-overlay" />

            <div className="hero-container">
                <div className="hero-content" key={activeSlide}>
                    <div className="hero-welcome">
                        <span className="welcome-dot" />
                        {slide.subtitle}
                    </div>

                    <div className="hero-eyebrow">GOOD FOOD. GREAT MOMENTS.</div>

                    <h1>
                        {slide.title.split(slide.highlight)[0]}
                        <span>{slide.highlight}</span>
                    </h1>

                    <p className="hero-description">{slide.description}</p>

                    <div className="hero-buttons">
                        <Link to="/menu" className="hero-primary-btn">
                            Explore Our Menu
                            <ArrowRight size={20} />
                        </Link>

                        <Link to="/reservations" className="hero-secondary-btn">
                            <CalendarDays size={20} />
                            Reserve a Table
                        </Link>
                    </div>

                    <div className="hero-highlights">
                        <div>
                            <Utensils />
                            <span>Chef-Curated Menu</span>
                        </div>
                        <div>
                            <Clock />
                            <span>{settings?.businessTimings || 'Open Daily 11 AM - 11:30 PM'}</span>
                        </div>
                        <div>
                            <MapPin />
                            <span>{settings?.totalSeatingCapacity || 50}+ Luxury Seats</span>
                        </div>
                    </div>
                </div>

                <div className="hero-floating-card">
                    <div className="floating-icon">
                        <Utensils size={27} />
                    </div>
                    <div>
                        <h4>{slide.tag}</h4>
                        <p>
                            <Star size={13} fill="currentColor" />
                            4.9 Rated Fine Dining • Live Table Booking
                        </p>
                    </div>
                </div>
            </div>

            <div className="hero-slider-controls">
                <button type="button" onClick={prevSlide} aria-label="Previous slide">
                    <ChevronLeft />
                </button>

                <div className="hero-dots">
                    {slides.map((_, index) => (
                        <button
                            type="button"
                            key={index}
                            className={activeSlide === index ? 'active' : ''}
                            onClick={() => setActiveSlide(index)}
                            aria-label={`Go to slide ${index + 1}`}
                        />
                    ))}
                </div>

                <button type="button" onClick={nextSlide} aria-label="Next slide">
                    <ChevronRight />
                </button>
            </div>

            <div className="hero-slide-number">
                0{activeSlide + 1} <span>/ 0{slides.length}</span>
            </div>
        </section>
    );
}
