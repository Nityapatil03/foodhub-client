import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import useAuth from './hooks/useAuth';
import AdminLayout from './layouts/AdminLayout';
import CustomersPage from './pages/CustomersPage';
import GalleryPage from './pages/GalleryPage';
import LoginPage from './pages/LoginPage';
import MenuPage from './pages/MenuPage';
import OverviewPage from './pages/OverviewPage';
import ReservationsPage from './pages/ReservationsPage';
import ReviewsPage from './pages/ReviewsPage';
import SeatsPage from './pages/SeatsPage';
import ServicesPage from './pages/ServicesPage';
import WebsiteControlPage from './pages/WebsiteControlPage';

function ProtectedAdminRoute({ children, basePath = '' }) {
    const { admin, checking } = useAuth();
    if (checking) {
        return (
            <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
                Verifying admin session...
            </div>
        );
    }
    if (!admin) {
        return <Navigate to={`${basePath}/login`} replace />;
    }
    return children;
}

export default function App({ embedded = false, basePath = '' }) {
    const routeTree = (
        <Routes>
            <Route path="login" element={<LoginPage basePath={basePath} />} />
            <Route
                path="/"
                element={
                    <ProtectedAdminRoute basePath={basePath}>
                        <AdminLayout basePath={basePath} />
                    </ProtectedAdminRoute>
                }
            >
                <Route index element={<OverviewPage basePath={basePath} />} />
                <Route path="reservations" element={<ReservationsPage />} />
                <Route path="menu" element={<MenuPage />} />
                <Route path="seats" element={<SeatsPage />} />
                <Route path="customers" element={<CustomersPage />} />
                <Route path="website" element={<WebsiteControlPage />} />
                <Route path="services" element={<ServicesPage />} />
                <Route path="gallery" element={<GalleryPage />} />
                <Route path="reviews" element={<ReviewsPage />} />
            </Route>
            <Route path="*" element={<Navigate to={basePath || '/'} replace />} />
        </Routes>
    );

    return (
        <ThemeProvider>
            <AuthProvider>
                {embedded ? routeTree : <BrowserRouter>{routeTree}</BrowserRouter>}
            </AuthProvider>
        </ThemeProvider>
    );
}

