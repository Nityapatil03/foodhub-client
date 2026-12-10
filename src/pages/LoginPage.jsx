import { useState } from 'react';
import {
    ArrowRight,
    CalendarDays,
    Eye,
    EyeOff,
    Lock,
    LogIn,
    LogOut,
    Mail,
    MapPin,
    ShieldCheck,
    User,
    UserPlus,
    UtensilsCrossed,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

export default function LoginPage({ initialMode = 'login' }) {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, isAuthenticated, submitting, login, register, logout } = useAuth();

    const defaultMode =
        location.pathname === '/register' || location.search.includes('mode=register')
            ? 'register'
            : initialMode;

    const [mode, setMode] = useState(defaultMode);
    const [showPassword, setShowPassword] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        address: '',
    });

    const redirectTo = location.state?.from || '/';

    const handleChange = (e) => {
        const { name, value } = e.target;
        setErrorMessage('');
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSwitchMode = (nextMode) => {
        setMode(nextMode);
        setErrorMessage('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage('');

        if (mode === 'register') {
            if (!form.name.trim() || !form.email.trim() || !form.password) {
                setErrorMessage('Please enter your name, email address, and password.');
                return;
            }
            if (form.password.length < 6) {
                setErrorMessage('Password must be at least 6 characters.');
                return;
            }
            const res = await register(form);
            if (res.ok) {
                navigate(redirectTo, { replace: true });
            } else if (res.message) {
                setErrorMessage(res.message);
            }
            return;
        }

        if (!form.email.trim() || !form.password) {
            setErrorMessage('Please enter both your email address and password.');
            return;
        }

        const res = await login({ email: form.email, password: form.password });
        if (res.ok) {
            if (res.user?.role === 'admin') {
                navigate('/admin', { replace: true });
                return;
            }
            navigate(redirectTo, { replace: true });
        } else if (res.message) {
            setErrorMessage(res.message);
        }
    };

    if (isAuthenticated && user) {
        return (
            <section className="min-h-[calc(100vh-140px)] bg-[#faf6f0] px-4 py-14 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-xl shadow-neutral-900/5">
                    <div className="bg-neutral-950 px-8 py-8 text-white">
                        <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/40 bg-orange-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-orange-300">
                            <ShieldCheck size={14} />
                            <span>Signed In</span>
                        </div>
                        <h1 className="mt-4 text-3xl font-extrabold tracking-tight">
                            Welcome, {user.name}
                        </h1>
                        <p className="mt-2 text-sm text-neutral-300">
                            Your FoodHub customer account is active on this device.
                        </p>
                    </div>

                    <div className="space-y-6 p-8">
                        <div className="grid gap-4 rounded-2xl border border-neutral-200 bg-[#faf6f0] p-5 sm:grid-cols-2">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                                    Full Name
                                </p>
                                <p className="mt-1 font-bold text-neutral-900">{user.name}</p>
                            </div>
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                                    Email Address
                                </p>
                                <p className="mt-1 font-semibold text-neutral-800">{user.email}</p>
                            </div>
                            {user.address ? (
                                <div className="sm:col-span-2">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                                        Saved Address
                                    </p>
                                    <p className="mt-1 text-sm text-neutral-700">{user.address}</p>
                                </div>
                            ) : null}
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            {user.role === 'admin' ? (
                                <Link
                                    to="/admin"
                                    className="inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-orange-500"
                                >
                                    <ShieldCheck size={16} />
                                    <span>Open Admin Dashboard</span>
                                </Link>
                            ) : null}
                            <Link
                                to="/reservations"
                                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition hover:bg-orange-600"
                            >
                                <CalendarDays size={16} />
                                <span>Book or Manage Table</span>
                            </Link>
                            <Link
                                to="/menu"
                                className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 bg-white px-5 py-3 text-sm font-bold text-neutral-900 transition hover:border-orange-400 hover:text-orange-600"
                            >
                                <UtensilsCrossed size={16} />
                                <span>Explore Menu</span>
                            </Link>
                            <button
                                type="button"
                                onClick={logout}
                                className="ml-auto inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700 transition hover:bg-red-100"
                            >
                                <LogOut size={16} />
                                <span>Sign Out</span>
                            </button>
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="min-h-[calc(100vh-140px)] bg-[#faf6f0] px-4 py-12 sm:px-6 lg:px-8">
            <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-2xl shadow-neutral-900/10 lg:grid-cols-12">
                <div className="flex flex-col justify-between bg-neutral-950 p-8 text-white sm:p-10 lg:col-span-5">
                    <div>
                        <span className="inline-flex items-center gap-2 rounded-full border border-orange-500/40 bg-orange-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-orange-300">
                            <UtensilsCrossed size={14} />
                            <span>FoodHub Account</span>
                        </span>
                        <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                            Good Food. <span className="text-orange-400">Great Moments.</span>
                        </h1>
                        <p className="mt-4 text-sm leading-relaxed text-neutral-300">
                            Sign in to your FoodHub customer account or register in seconds to
                            manage your dining preferences and bookings seamlessly.
                        </p>
                    </div>

                    <div className="mt-8 space-y-3 rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5 text-xs text-neutral-300">
                        <div className="flex items-start gap-2.5">
                            <ShieldCheck size={16} className="mt-0.5 shrink-0 text-orange-400" />
                            <span>Fast sign-in backed by secure JWT authentication.</span>
                        </div>
                        <div className="flex items-start gap-2.5">
                            <CalendarDays size={16} className="mt-0.5 shrink-0 text-orange-400" />
                            <span>
                                Want to book a table right away? You can also{' '}
                                <Link
                                    to="/reservations"
                                    className="font-semibold text-orange-400 underline underline-offset-4 hover:text-orange-300"
                                >
                                    reserve without signing in
                                </Link>
                                .
                            </span>
                        </div>
                        <div className="flex items-start gap-2.5">
                            <Lock size={16} className="mt-0.5 shrink-0 text-orange-400" />
                            <span>
                                Restaurant administrator?{' '}
                                <Link
                                    to="/admin/login"
                                    className="font-semibold text-orange-400 underline underline-offset-4 hover:text-orange-300"
                                >
                                    Open Admin Dashboard Login
                                </Link>
                            </span>
                        </div>
                    </div>
                </div>

                <div className="p-8 sm:p-10 lg:col-span-7">
                    <div className="inline-flex w-full rounded-2xl border border-neutral-200 bg-[#faf6f0] p-1">
                        <button
                            type="button"
                            onClick={() => handleSwitchMode('login')}
                            className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                                mode === 'login'
                                    ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                                    : 'text-neutral-600 hover:text-neutral-900'
                            }`}
                        >
                            <LogIn size={16} />
                            <span>Sign In</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => handleSwitchMode('register')}
                            className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                                mode === 'register'
                                    ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                                    : 'text-neutral-600 hover:text-neutral-900'
                            }`}
                        >
                            <UserPlus size={16} />
                            <span>Create Account</span>
                        </button>
                    </div>

                    <div className="mt-6">
                        <h2 className="text-2xl font-extrabold text-neutral-950">
                            {mode === 'login' ? 'Sign in to FoodHub' : 'Create your account'}
                        </h2>
                        <p className="mt-1 text-sm text-neutral-500">
                            {mode === 'login'
                                ? 'Enter your registered email and password below.'
                                : 'Fill in your details to get started with FoodHub.'}
                        </p>
                    </div>

                    {errorMessage ? (
                        <div
                            role="alert"
                            className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                        >
                            {errorMessage}
                        </div>
                    ) : null}

                    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                        {mode === 'register' ? (
                            <div>
                                <label
                                    htmlFor="auth-name"
                                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700"
                                >
                                    Full Name
                                </label>
                                <div className="relative">
                                    <User
                                        size={17}
                                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                                    />
                                    <input
                                        id="auth-name"
                                        name="name"
                                        type="text"
                                        autoComplete="name"
                                        required
                                        value={form.name}
                                        onChange={handleChange}
                                        placeholder="Aarav Sharma"
                                        className="w-full rounded-xl border border-neutral-200 bg-[#faf6f0]/60 py-3 pl-10 pr-4 text-sm text-neutral-950 outline-none transition focus:border-orange-500 focus:bg-white focus:ring-2 focus:ring-orange-500/20"
                                    />
                                </div>
                            </div>
                        ) : null}

                        <div>
                            <label
                                htmlFor="auth-email"
                                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700"
                            >
                                Email Address
                            </label>
                            <div className="relative">
                                <Mail
                                    size={17}
                                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                                />
                                <input
                                    id="auth-email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="you@example.com"
                                    className="w-full rounded-xl border border-neutral-200 bg-[#faf6f0]/60 py-3 pl-10 pr-4 text-sm text-neutral-950 outline-none transition focus:border-orange-500 focus:bg-white focus:ring-2 focus:ring-orange-500/20"
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="auth-password"
                                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700"
                            >
                                Password
                            </label>
                            <div className="relative">
                                <Lock
                                    size={17}
                                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                                />
                                <input
                                    id="auth-password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete={
                                        mode === 'login' ? 'current-password' : 'new-password'
                                    }
                                    required
                                    value={form.password}
                                    onChange={handleChange}
                                    placeholder={
                                        mode === 'login'
                                            ? 'Enter your password'
                                            : 'Minimum 6 characters'
                                    }
                                    className="w-full rounded-xl border border-neutral-200 bg-[#faf6f0]/60 py-3 pl-10 pr-11 text-sm text-neutral-950 outline-none transition focus:border-orange-500 focus:bg-white focus:ring-2 focus:ring-orange-500/20"
                                />
                                <button
                                    type="button"
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-neutral-400 transition hover:text-neutral-700"
                                >
                                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                </button>
                            </div>
                        </div>

                        {mode === 'register' ? (
                            <div>
                                <label
                                    htmlFor="auth-address"
                                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700"
                                >
                                    Address <span className="font-normal text-neutral-400">(Optional)</span>
                                </label>
                                <div className="relative">
                                    <MapPin
                                        size={17}
                                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                                    />
                                    <input
                                        id="auth-address"
                                        name="address"
                                        type="text"
                                        autoComplete="street-address"
                                        value={form.address}
                                        onChange={handleChange}
                                        placeholder="City, Street or Landmark"
                                        className="w-full rounded-xl border border-neutral-200 bg-[#faf6f0]/60 py-3 pl-10 pr-4 text-sm text-neutral-950 outline-none transition focus:border-orange-500 focus:bg-white focus:ring-2 focus:ring-orange-500/20"
                                    />
                                </div>
                            </div>
                        ) : null}

                        <button
                            type="submit"
                            disabled={submitting}
                            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <span>
                                {submitting
                                    ? mode === 'login'
                                        ? 'Signing In...'
                                        : 'Creating Account...'
                                    : mode === 'login'
                                      ? 'Sign In'
                                      : 'Create Account'}
                            </span>
                            <ArrowRight size={17} />
                        </button>
                    </form>
                </div>
            </div>
        </section>
    );
}

