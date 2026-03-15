import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { Shield, Mail, Lock, AlertCircle, CheckCircle, Loader2, ShieldAlert } from 'lucide-react';
import { useGlowly } from '../context/GlowlyContext';
import rateLimiter, { RATE_LIMITS } from '../utils/rateLimiter';
import { logAdminLogin, AdminAuditEventType, logAdminAuditEvent } from '../services/adminAudit';

const AdminLogin = () => {
    const navigate = useNavigate();
    const { loginWithEmail, user, loading } = useGlowly();

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [rateLimited, setRateLimited] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });

    // If already logged in as admin, redirect to admin dashboard
    if (user && !loading) {
        // Check if user has admin claims (will be verified by AdminRoute)
        return <Navigate to="/admin" replace />;
    }

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError(null);
        setRateLimited(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);

        // Check rate limiting
        if (!rateLimiter.isAllowed('ADMIN_LOGIN', RATE_LIMITS.ADMIN_LOGIN.maxAttempts, RATE_LIMITS.ADMIN_LOGIN.windowMs)) {
            setRateLimited(true);
            setError('Terlalu banyak percobaan login. Tunggu 15 menit.');

            // Log rate limit exceeded
            await logAdminAuditEvent({
                adminId: 'anonymous',
                adminEmail: formData.email,
                action: AdminAuditEventType.RATE_LIMIT_EXCEEDED,
                metadata: {
                    reason: 'Admin login rate limit exceeded',
                },
            });

            setSubmitting(false);
            return;
        }

        try {
            const res = await loginWithEmail(formData.email, formData.password);

            if (res.success) {
                // Log successful admin login
                await logAdminLogin(user?.uid, formData.email, true);

                // Navigate to admin dashboard
                navigate('/admin');
            } else {
                // Log failed login attempt
                await logAdminLogin(null, formData.email, false, res.error);

                handleAuthError(res.error, res.code);
            }
        } catch (err) {
            setError('Terjadi kesalahan. Silakan coba lagi.');
            console.error(err);
        } finally {
            setSubmitting(false);
        }
    };

    const handleAuthError = (message, code) => {
        if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
            setError('Email atau password salah, atau akun tidak memiliki akses admin.');
        } else if (code === 'auth/too-many-requests') {
            setError('Terlalu banyak percobaan login. Akun sementara diblokir.');
        } else {
            setError(`Login gagal: ${message}`);
        }
    };

    return (
        <div className="min-h-screen flex bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 font-sans text-white">
            {/* Left Side - Security Branding */}
            <div className="hidden lg:flex w-1/2 relative overflow-hidden items-center justify-center p-12">
                <div className="absolute inset-0 z-0">
                    <div className="absolute top-[-20%] left-[-20%] w-[800px] h-[800px] bg-red-900/20 rounded-full blur-[100px] animate-pulse-slow" />
                    <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-orange-900/20 rounded-full blur-[100px]" />
                </div>

                <div className="relative z-10 max-w-lg">
                    <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-orange-500 rounded-2xl mb-8 shadow-2xl shadow-red-500/30 flex items-center justify-center">
                        <Shield className="w-12 h-12 text-white" />
                    </div>
                    <h1 className="text-5xl font-black tracking-tight mb-6 leading-tight">
                        Admin Portal <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-orange-400">Secure Access Only</span>
                    </h1>
                    <p className="text-xl text-slate-300 leading-relaxed max-w-md mb-8">
                        Area terbatas untuk administrator. Semua aktivitas dimonitor dan dicatat.
                    </p>

                    <div className="space-y-3 text-sm">
                        <div className="flex items-center gap-3 text-slate-400">
                            <ShieldAlert className="w-5 h-5 text-red-400" />
                            <span>Rate limiting aktif (3 percobaan per 15 menit)</span>
                        </div>
                        <div className="flex items-center gap-3 text-slate-400">
                            <ShieldAlert className="w-5 h-5 text-orange-400" />
                            <span>Audit logging untuk semua aktivitas</span>
                        </div>
                        <div className="flex items-center gap-3 text-slate-400">
                            <ShieldAlert className="w-5 h-5 text-yellow-400" />
                            <span>Session timeout 30 menit</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-24 relative">
                <div className="max-w-md w-full">
                    <div className="text-center lg:text-left mb-10">
                        <div className="flex items-center gap-3 mb-4">
                            <Shield className="w-8 h-8 text-red-400" />
                            <h2 className="text-3xl font-black text-white">Admin Login</h2>
                        </div>
                        <p className="text-slate-400">Masukkan kredensial admin untuk melanjutkan.</p>
                    </div>

                    {/* Alerts */}
                    {error && (
                        <div className={`mb-6 p-4 ${rateLimited ? 'bg-orange-900/30 border-orange-500' : 'bg-red-900/30 border-red-500'} border rounded-xl flex items-start gap-3 text-white`}>
                            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                            <div>
                                <p className="text-sm font-bold mb-1">{rateLimited ? 'Rate Limit Exceeded' : 'Login Failed'}</p>
                                <p className="text-sm opacity-90">{error}</p>
                            </div>
                        </div>
                    )}

                    {/* Security Warning */}
                    <div className="mb-6 p-4 bg-yellow-900/20 border border-yellow-500/30 rounded-xl">
                        <p className="text-xs text-yellow-200 flex items-center gap-2">
                            <ShieldAlert className="w-4 h-4" />
                            <span>Unauthorized access attempts will be logged and reported.</span>
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1">
                            <label className="text-sm font-bold text-slate-300">Admin Email</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="admin@glowly.app"
                                    className="w-full pl-12 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 transition-all font-medium text-white placeholder-slate-500"
                                    required
                                    disabled={rateLimited}
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-bold text-slate-300">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    className="w-full pl-12 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 transition-all font-medium text-white placeholder-slate-500"
                                    required
                                    disabled={rateLimited}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={submitting || loading || rateLimited}
                            className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-red-600 to-orange-600 text-white font-bold text-lg hover:from-red-700 hover:to-orange-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-red-500/30 disabled:opacity-50 disabled:cursor-not-allowed mt-6"
                        >
                            {submitting || loading ? (
                                <Loader2 className="animate-spin w-6 h-6" />
                            ) : (
                                <>
                                    <Shield className="w-5 h-5" />
                                    Secure Login
                                </>
                            )}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-xs text-slate-500">
                        Bukan admin? <a href="/login" className="text-red-400 hover:text-red-300 font-semibold">Kembali ke login user</a>
                    </p>

                    <p className="mt-4 text-center text-xs text-slate-600">
                        Protected by advanced security measures including rate limiting, audit logging, and session management.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default AdminLogin;
