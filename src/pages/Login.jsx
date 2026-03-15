import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, ShieldCheck, Loader2, Mail, Lock, User, CheckCircle } from 'lucide-react';
import { useGlowly } from '../context/GlowlyContext';

const Login = () => {
    const navigate = useNavigate();
    const { loginWithGoogle, loginWithEmail, registerWithEmail, resetPassword, user, loading, addToast } = useGlowly();

    const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    const [formData, setFormData] = useState({
        email: '',
        password: '',
        name: ''
    });

    // If already logged in, redirect to home
    if (user && !loading) {
        return <Navigate to="/app/home" replace />;
    }

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);
        setSuccess(null);

        try {
            if (mode === 'login') {
                const res = await loginWithEmail(formData.email, formData.password);
                if (res.success) {
                    addToast('Login berhasil! Selamat datang ✨', 'success');
                    navigate('/app/home');
                } else {
                    handleAuthError(res.error, res.code);
                }
            } else if (mode === 'register') {
                if (formData.password.length < 6) {
                    setError('Password minimal 6 karakter');
                    setSubmitting(false);
                    return;
                }
                const res = await registerWithEmail(formData.email, formData.password, formData.name);
                if (res.success) {
                    setSuccess('Akun berhasil dibuat! Silakan cek email untuk verifikasi.');
                    setMode('login');
                    setFormData({ email: '', password: '', name: '' });
                } else {
                    handleAuthError(res.error, res.code);
                }
            } else if (mode === 'forgot') {
                const res = await resetPassword(formData.email);
                if (res.success) {
                    setSuccess('Link reset password telah dikirim ke email kamu.');
                    setMode('login');
                } else {
                    setError('Gagal mengirim link reset password. Pastikan email terdaftar.');
                }
            }
        } catch (err) {
            setError('Terjadi kesalahan. Silakan coba lagi.');
            console.error(err);
        } finally {
            setSubmitting(false);
        }
    };

    const handleGoogleLogin = async () => {
        const success = await loginWithGoogle();
        if (success) {
            addToast('Login berhasil! Selamat datang ✨', 'success');
            navigate('/app/home');
        }
    };

    const handleAuthError = (message, code) => {
        if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
            setError('Email atau password salah.');
        } else if (code === 'auth/email-already-in-use') {
            setError('Email ini sudah terdaftar. Silakan login.');
        } else if (code === 'auth/weak-password') {
            setError('Password terlalu lemah.');
        } else if (code === 'auth/invalid-email') {
            setError('Format email tidak valid.');
        } else {
            setError(`Gagal: ${message}`);
        }
    };

    return (
        <div className="min-h-screen flex bg-white font-sans text-slate-900">
            {/* Left Side - Visual / Brand */}
            <div className="hidden lg:flex w-1/2 bg-slate-50 relative overflow-hidden items-center justify-center p-12">
                <div className="absolute inset-0 z-0">
                    <div className="absolute top-[-20%] left-[-20%] w-[800px] h-[800px] bg-indigo-200/40 rounded-full blur-[100px] animate-pulse-slow" />
                    <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-pink-200/40 rounded-full blur-[100px]" />
                </div>

                <div className="relative z-10 max-w-lg">
                    <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-pink-500 rounded-2xl mb-8 shadow-xl shadow-indigo-500/20" />
                    <h1 className="text-5xl font-black tracking-tight mb-6 leading-tight text-slate-900">
                        Teman Tumbuh <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-pink-500">Yang Nggak Ribet.</span>
                    </h1>
                    <p className="text-xl text-slate-600 leading-relaxed max-w-md">
                        Rapihin pikiran, rawat perasaan, dan cicil masa depan kamu. Mulai dari satu langkah kecil hari ini.
                    </p>

                    <div className="mt-12 flex items-center gap-4 text-sm font-medium text-slate-500">
                        <div className="flex -space-x-3">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="w-10 h-10 rounded-full bg-indigo-100 border-2 border-white" />
                            ))}
                        </div>
                        <p>Bergabung dengan 10.000+ pengguna</p>
                    </div>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-24 relative overflow-y-auto">
                <div className="max-w-md w-full">
                    <div className="text-center lg:text-left mb-8">
                        <h2 className="text-3xl font-black mb-3 text-slate-900">
                            {mode === 'login' && 'Selamat Datang 👋'}
                            {mode === 'register' && 'Buat Akun Baru ✨'}
                            {mode === 'forgot' && 'Reset Password 🔑'}
                        </h2>
                        <p className="text-slate-600">
                            {mode === 'login' && 'Masuk untuk melanjutkan perjalananmu.'}
                            {mode === 'register' && 'Mulai perjalanan tumbuh kembangmu.'}
                            {mode === 'forgot' && 'Masukkan email untuk reset password.'}
                        </p>
                    </div>

                    {/* Alerts */}
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-700">
                            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                            <p className="text-sm font-medium">{error}</p>
                        </div>
                    )}

                    {success && (
                        <div className="mb-6 p-4 bg-green-50 border border-green-100 rounded-xl flex items-start gap-3 text-green-700">
                            <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" />
                            <p className="text-sm font-medium">{success}</p>
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {mode === 'register' && (
                            <div className="space-y-1">
                                <label className="text-sm font-bold text-slate-700">Nama</label>
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="Nama Panggilan"
                                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                                        required
                                    />
                                </div>
                            </div>
                        )}

                        <div className="space-y-1">
                            <label className="text-sm font-bold text-slate-700">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="nama@email.com"
                                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                                    required
                                />
                            </div>
                        </div>

                        {mode !== 'forgot' && (
                            <div className="space-y-1">
                                <div className="flex justify-between">
                                    <label className="text-sm font-bold text-slate-700">Password</label>
                                    {mode === 'login' && (
                                        <button
                                            type="button"
                                            onClick={() => setMode('forgot')}
                                            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                                        >
                                            Lupa Password?
                                        </button>
                                    )}
                                </div>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                                    <input
                                        type="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="••••••••"
                                        minLength={6}
                                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                                        required
                                    />
                                </div>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={submitting || loading}
                            className="w-full py-4 px-6 rounded-2xl bg-indigo-600 text-white font-bold text-lg hover:bg-indigo-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/30 disabled:opacity-70 disabled:cursor-not-allowed mt-6"
                        >
                            {submitting || loading ? (
                                <Loader2 className="animate-spin w-6 h-6" />
                            ) : (
                                <>
                                    {mode === 'login' && 'Masuk Sekarang'}
                                    {mode === 'register' && 'Buat Akun'}
                                    {mode === 'forgot' && 'Kirim Link Reset'}
                                    <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="my-8 flex items-center gap-4">
                        <div className="h-px bg-slate-200 flex-1" />
                        <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Atau masuk dengan</span>
                        <div className="h-px bg-slate-200 flex-1" />
                    </div>

                    {/* Google Login */}
                    <button
                        onClick={handleGoogleLogin}
                        disabled={loading || submitting}
                        className="w-full py-3 px-6 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center justify-center gap-3 disabled:opacity-70"
                    >
                        <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5 shrink-0" alt="Google" />
                        <span>Google</span>
                    </button>

                    {/* Switch Mode */}
                    <p className="mt-8 text-center text-slate-600">
                        {mode === 'login' ? 'Belum punya akun? ' : 'Sudah punya akun? '}
                        <button
                            onClick={() => {
                                setMode(mode === 'login' ? 'register' : 'login');
                                setError(null);
                                setSuccess(null);
                            }}
                            className="font-bold text-indigo-600 hover:text-indigo-700 hover:underline"
                        >
                            {mode === 'login' ? 'Daftar sekarang' : 'Masuk disini'}
                        </button>
                    </p>

                    {mode === 'forgot' && (
                        <p className="mt-4 text-center">
                            <button
                                onClick={() => {
                                    setMode('login');
                                    setError(null);
                                    setSuccess(null);
                                }}
                                className="text-sm font-semibold text-slate-500 hover:text-slate-700"
                            >
                                ← Kembali ke Login
                            </button>
                        </p>
                    )}

                    <div className="mt-10 p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex gap-4">
                        <ShieldCheck className="shrink-0 text-emerald-600" size={24} />
                        <div>
                            <p className="text-sm font-bold text-emerald-900 mb-1">Aman & Terenkripsi</p>
                            <p className="text-sm text-emerald-800/80 leading-relaxed">
                                Data kamu aman bersama kami. Enkripsi standar industri melindungi privasimu.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
