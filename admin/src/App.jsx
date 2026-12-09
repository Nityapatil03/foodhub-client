import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import useAuth from './hooks/useAuth';
import AdminLayout from './layouts/AdminLayout';
import CustomersPage from './pages/CustomersPage';
import GalleryPage from './pages/GalleryPage';
import LoginPage from './pages/LoginPage';
import OverviewPage from './pages/OverviewPage';
import ReservationsPage from './pages/ReservationsPage';
import ReviewsPage from './pages/ReviewsPage';
import SeatsPage from './pages/SeatsPage';
import ServicesPage from './pages/ServicesPage';
import WebsiteControlPage from './pages/WebsiteControlPage';

function ProtectedAdminRoute({ children }) {
    const { admin, checking } = useAuth();
    if (checking) {
        return (
            <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
                Verifying admin session...
            </div>
        );
    }
    if (!admin) {
        return <Navigate to="/login" replace />;
    }
    return children;
}

export default function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <BrowserRouter>
                    <Routes>
                        <Route path="/login" element={<LoginPage />} />
                        <Route
                            path="/"
                            element={
                                <ProtectedAdminRoute>
                                    <AdminLayout />
                                </ProtectedAdminRoute>
                            }
                        >
                            <Route index element={<OverviewPage />} />
                            <Route path="reservations" element={<ReservationsPage />} />
                            <Route path="seats" element={<SeatsPage />} />
                            <Route path="customers" element={<CustomersPage />} />
                            <Route path="website" element={<WebsiteControlPage />} />
                            <Route path="services" element={<ServicesPage />} />
                            <Route path="gallery" element={<GalleryPage />} />
                            <Route path="reviews" element={<ReviewsPage />} />
                        </Route>
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </BrowserRouter>
            </AuthProvider>
        </ThemeProvider>
    );
}

