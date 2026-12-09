import { Outlet } from 'react-router-dom';
import Footer from '../Models/components/Home/Footer';
import Navbar from '../Models/components/Home/Navbar';

export default function MainLayout() {
    return (
        <div className="flex min-h-screen flex-col bg-[#faf6f0] text-neutral-900">
            <Navbar />
            <main className="flex-1">
                <Outlet />
            </main>
            <Footer />
        </div>
    );
}
