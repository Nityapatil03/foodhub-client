import { Toaster } from 'react-hot-toast';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SiteProvider } from './context/SiteContext';
import MainLayout from './layouts/MainLayout';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import Home from './pages/Home';
import LoginPage from './pages/LoginPage';
import MenuPage from './pages/MenuPage';
import ReservationsPage from './pages/ReservationsPage';
import AdminApp from './admin/src/App';

export default function App() {
    return (
        <SiteProvider>
            <AuthProvider>
                <BrowserRouter>
                    <Toaster position="top-right" />
                    <Routes>
                        <Route element={<MainLayout />}>
                            <Route path="/" element={<Home />} />
                            <Route path="/home" element={<Home />} />
                            <Route path="/menu" element={<MenuPage />} />
                            <Route path="/reservations" element={<ReservationsPage />} />
                            <Route path="/about" element={<AboutPage />} />
                            <Route path="/contact" element={<ContactPage />} />
                            <Route path="/login" element={<LoginPage />} />
                            <Route path="/register" element={<LoginPage initialMode="register" />} />
                        </Route>
                        <Route path="/admin/*" element={<AdminApp embedded basePath="/admin" />} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </BrowserRouter>
            </AuthProvider>
        </SiteProvider>
    );
}
