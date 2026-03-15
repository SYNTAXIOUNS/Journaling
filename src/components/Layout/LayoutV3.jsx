import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Home, MessageCircle, Heart, Compass, PenTool, Briefcase, Coffee, RotateCcw, Menu, X, User, Zap, LogOut, Wallet } from 'lucide-react';
import { GlowlyProvider, useGlowly } from '../../context/GlowlyContext';
import { FinanceProvider } from '../../context/FinanceContext';
import { ToastContainer } from '../UI/Toast';
import Logo from '../UI/Logo';

// Profile Modal Component
const ProfileModal = ({ onClose }) => {
    const { user, logout } = useGlowly();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
        onClose();
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-6 max-w-sm w-full mx-4 animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-4 mb-6">
                {user?.photoURL ? (
                    <img src={user.photoURL} alt="Profile" className="w-16 h-16 rounded-full border-2 border-indigo-100" />
                ) : (
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-indigo-500/20">
                        {user?.displayName?.charAt(0) || 'U'}
                    </div>
                )}
                <div className="min-w-0 flex-1">
                    <h3 className="font-display font-bold text-lg text-slate-900 truncate">{user?.displayName || 'User'}</h3>
                    <p className="text-sm text-slate-500 truncate">{user?.email}</p>
                </div>
            </div>

            <div className="space-y-3 mb-6">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center">
                    <span className="text-sm text-slate-600">Status</span>
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900">Teman Glowly</span>
                        {user?.emailVerified && (
                            <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-bold">Verified</span>
                        )}
                    </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="text-xs text-slate-500 mb-0.5">Cloud Sync</p>
                    <p className="text-sm font-medium text-slate-700 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                        Data tersimpan aman
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <button
                    className="btn btn-secondary w-full"
                    onClick={onClose}
                >
                    Tutup
                </button>
                <button
                    className="btn bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-100 w-full flex items-center justify-center gap-2"
                    onClick={handleLogout}
                >
                    <LogOut size={16} />
                    Logout
                </button>
            </div>
        </div>
    );
};

// Quick Actions Modal Component
const QuickActionsModal = ({ onClose, onNavigate }) => {
    const quickActions = [
        { icon: MessageCircle, label: 'Curhat', path: '/app/curhat', color: 'bg-indigo-100 text-indigo-600' },
        { icon: Heart, label: 'Mood', path: '/app/mood', color: 'bg-pink-100 text-pink-600' },
        { icon: Compass, label: 'Arah', path: '/app/arah', color: 'bg-emerald-100 text-emerald-600' },
        { icon: PenTool, label: 'Skill', path: '/app/skill', color: 'bg-amber-100 text-amber-600' },
    ];

    const handleAction = (path) => {
        onNavigate(path);
        onClose();
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-6 max-w-sm w-full mx-4 animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
                <h3 className="font-display font-bold text-lg text-slate-900">⚡ Akses Cepat</h3>
                <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 text-slate-500"><X size={20} /></button>
            </div>

            <div className="grid grid-cols-2 gap-3">
                {quickActions.map((action, i) => (
                    <button
                        key={i}
                        onClick={() => handleAction(action.path)}
                        className="p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all group text-left"
                    >
                        <div className={`w-10 h-10 rounded-lg ${action.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                            <action.icon size={20} />
                        </div>
                        <p className="font-semibold text-slate-900">{action.label}</p>
                    </button>
                ))}
            </div>
        </div>
    );
};

const LayoutContent = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
    const [isQuickModalOpen, setIsQuickModalOpen] = useState(false);


    const menuItems = [
        { id: 'home', label: 'Beranda', icon: Home, path: '/app/home' },
        { id: 'curhat', label: 'Ruang Curhat', icon: MessageCircle, path: '/app/curhat' },
        { id: 'mood', label: 'Perasaan', icon: Heart, path: '/app/mood' },
        { id: 'arah', label: 'Arah Hidup', icon: Compass, path: '/app/arah' },
        { id: 'skill', label: 'Skill Kamu', icon: PenTool, path: '/app/skill' },
        { id: 'career', label: 'Masa Depan', icon: Briefcase, path: '/app/career' },
        { id: 'tenang', label: 'Ruang Tenang', icon: Coffee, path: '/app/tenang' },
        { id: 'refleksi', label: 'Refleksi', icon: RotateCcw, path: '/app/refleksi' },
        { id: 'finance', label: 'Keuangan', icon: Wallet, path: '/app/finance' },
    ];

    const handleNav = (path) => {
        navigate(path);
        setMobileNavOpen(false);
    };

    const isActive = (path) => location.pathname === path;

    // Verification Banner Component
    const VerificationBanner = () => {
        const { user, resendVerificationEmail, addToast } = useGlowly();
        const [sending, setSending] = useState(false);

        if (!user || user.emailVerified || user.providerData[0]?.providerId !== 'password') return null;

        const handleResend = async () => {
            setSending(true);
            const res = await resendVerificationEmail();
            if (res.success) {
                addToast('Email dikirim ulang!', 'success');
            } else {
                addToast('Gagal kirim ulang.', 'warning');
            }
            setSending(false);
        };

        return (
            <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 flex items-center justify-between text-amber-900 text-sm">
                <span className="font-medium">⚠️ Verifikasi email kamu agar akun lebih aman.</span>
                <button
                    onClick={handleResend}
                    disabled={sending}
                    className="font-bold underline hover:text-amber-700 disabled:opacity-50"
                >
                    {sending ? '...' : 'Kirim'}
                </button>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans relative">
            <VerificationBanner />

            {/* Mobile Header - Cleaner */}
            <header className="lg:hidden sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200">
                <div className="px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setMobileNavOpen(true)} className="p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                            <Menu size={24} />
                        </button>
                        <Logo size="sm" showText={true} />
                    </div>
                    <button onClick={() => setIsProfileModalOpen(true)} className="p-2 -mr-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                        <User size={24} />
                    </button>
                </div>
            </header>

            <div className="mx-auto max-w-7xl lg:px-8">
                <div className="grid lg:grid-cols-[260px_1fr] flex-1 min-h-screen">

                    {/* Sidebar (Desktop) - Modern & Clean */}
                    <aside className="hidden lg:block py-8 pr-8 sticky top-0 h-screen overflow-y-auto no-scrollbar border-r border-slate-200/50">
                        <div className="px-1 mb-10">
                            <Logo size="md" />
                        </div>

                        <nav className="space-y-1 mb-8">
                            <p className="px-3 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Menu</p>
                            {menuItems.map((item) => {
                                const active = isActive(item.path);
                                return (
                                    <button
                                        key={item.id}
                                        onClick={() => handleNav(item.path)}
                                        className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-3 transition-all duration-200 group ${active
                                            ? 'bg-slate-900 text-white shadow-md shadow-slate-900/10'
                                            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                                            }`}
                                    >
                                        <item.icon size={20} className={active ? 'text-indigo-300' : 'text-slate-400 group-hover:text-slate-600'} />
                                        <span className="font-medium text-sm">{item.label}</span>
                                        {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400"></div>}
                                    </button>
                                );
                            })}
                        </nav>

                        {/* Mini Stats Card */}
                        <div className="mt-auto px-3">
                            <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-xl shadow-slate-900/10 relative overflow-hidden group cursor-pointer" onClick={() => setIsQuickModalOpen(true)}>
                                <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
                                <div className="relative z-10 flex items-center justify-between mb-3">
                                    <Zap size={20} className="text-yellow-400" />
                                    <span className="text-xs font-medium text-slate-400 bg-white/10 px-2 py-0.5 rounded-full">Proress</span>
                                </div>
                                <p className="text-sm text-slate-300 mb-0.5">Semangat hari ini!</p>
                                <p className="font-bold text-lg">Lanjut 🔥</p>
                            </div>

                            <div className="mt-4 flex items-center justify-between px-1">
                                <button
                                    onClick={() => setIsProfileModalOpen(true)}
                                    className="text-xs font-medium text-slate-500 hover:text-slate-900 flex items-center gap-2 transition-colors"
                                >
                                    <User size={14} /> My Profile
                                </button>
                                <span className="text-[10px] text-slate-300">v3.1</span>
                            </div>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <main className="py-6 lg:py-8 lg:px-8 w-full max-w-5xl mx-auto animate-fade-in">
                        <Outlet />
                    </main>
                </div>
            </div>

            {/* Mobile Nav Drawer */}
            {mobileNavOpen && (
                <div className="fixed inset-0 z-50 bg-slate-900/20 backdrop-blur-sm lg:hidden animate-fade-in" onClick={() => setMobileNavOpen(false)}>
                    <div
                        className="bg-white h-full w-[280px] p-6 shadow-2xl animate-slide-in-right transform transition-transform"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between mb-8">
                            <Logo size="sm" />
                            <button onClick={() => setMobileNavOpen(false)} className="text-slate-400 hover:text-slate-900">
                                <X size={24} />
                            </button>
                        </div>

                        <nav className="space-y-1">
                            {menuItems.map((item) => {
                                const active = isActive(item.path);
                                return (
                                    <button
                                        key={item.id}
                                        onClick={() => handleNav(item.path)}
                                        className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-all ${active ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-600 hover:bg-slate-50'
                                            }`}
                                    >
                                        <item.icon size={20} className={active ? 'text-indigo-600' : 'text-slate-400'} />
                                        {item.label}
                                    </button>
                                );
                            })}
                        </nav>
                    </div>
                </div>
            )}

            {isQuickModalOpen && (
                <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-4 bg-slate-900/20 backdrop-blur-sm animate-fade-in" onClick={() => setIsQuickModalOpen(false)}>
                    <QuickActionsModal onClose={() => setIsQuickModalOpen(false)} onNavigate={handleNav} />
                </div>
            )}

            {isProfileModalOpen && (
                <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-4 bg-slate-900/20 backdrop-blur-sm animate-fade-in" onClick={() => setIsProfileModalOpen(false)}>
                    <ProfileModal onClose={() => setIsProfileModalOpen(false)} />
                </div>
            )}

        </div>
    );
};

// Wrap the content with the Provider
const LayoutV3 = () => {
    return (
        <GlowlyProvider>
            <FinanceProvider>
                <LayoutContent />
                <ToastContainer />
            </FinanceProvider>
        </GlowlyProvider>
    );
};

export default LayoutV3;
