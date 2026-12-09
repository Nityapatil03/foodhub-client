import AboutSection from '../Models/components/Home/AboutSection';
import CategoriesSection from '../Models/components/Home/CategoriesSection';
import ChefsSpecialSection from '../Models/components/Home/ChefsSpecialSection';
import FeaturedFoods from '../Models/components/Home/FeaturedFoods';
import FeaturesSection from '../Models/components/Home/FeaturesSection';
import GallerySection from '../Models/components/Home/GallerySection';
import HeroSection from '../Models/components/Home/HeroSection';
import '../Models/components/Home/Home.css';
import OffersSection from '../Models/components/Home/OffersSection';
import ReservationSection from '../Models/components/Home/ReservationSection';
import TestimonialsSection from '../Models/components/Home/TestimonialsSection';

export default function Home() {
    return (
        <div>
            <HeroSection />
            <FeaturesSection />
            <CategoriesSection />
            <FeaturedFoods />
            <OffersSection />
            <AboutSection />
            <ChefsSpecialSection />
            <ReservationSection />
            <TestimonialsSection />
            <GallerySection />
        </div>
    );
}
