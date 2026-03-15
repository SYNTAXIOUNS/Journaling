import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, Shield, Heart, Zap, CheckCircle2, Menu, X, Instagram, Twitter } from 'lucide-react';
import Logo from '../components/UI/Logo';

const Landing = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-200 selection:text-indigo-900 overflow-x-hidden">

            {/* Background Gradients */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-indigo-200/30 rounded-full blur-[120px] animate-pulse-slow" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-pink-200/30 rounded-full blur-[100px] animate-pulse" />
            </div>

            {/* Navbar */}
            <nav className="fixed top-0 inset-x-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/50 transition-all duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-20">
                        {/* Logo */}
                        <div className="flex-shrink-0">
                            <Logo size="md" />
                        </div>

                        {/* Desktop Menu */}
                        <div className="hidden md:flex items-center gap-8">
                            <a href="#fitur" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">Fitur</a>
                            <a href="#cerita" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">Kenapa Glowly?</a>
                            <Link to="/app/home" className="btn btn-primary bg-slate-900 text-white rounded-full px-6 py-2.5 text-sm font-bold hover:bg-slate-800 hover:shadow-lg hover:shadow-slate-900/20 transition-all transform hover:-translate-y-0.5">
                                Buka Aplikasi
                            </Link>
                        </div>

                        {/* Mobile Menu Button */}
                        <div className="md:hidden">
                            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu */}
                {isMenuOpen && (
                    <div className="md:hidden bg-white/95 border-b border-slate-200 animate-fade-in absolute w-full shadow-lg">
                        <div className="px-4 pt-2 pb-6 space-y-2">
                            <a href="#fitur" onClick={() => setIsMenuOpen(false)} className="block px-4 py-3 text-base font-medium text-slate-600 rounded-xl hover:bg-slate-50">Fitur</a>
                            <a href="#cerita" onClick={() => setIsMenuOpen(false)} className="block px-4 py-3 text-base font-medium text-slate-600 rounded-xl hover:bg-slate-50">Kenapa Glowly?</a>
                            <div className="pt-4 px-2">
                                <Link to="/app/home" className="btn btn-primary w-full flex justify-center items-center bg-indigo-600 text-white py-3.5 rounded-xl font-bold hover:bg-indigo-700 transition-colors">
                                    Mulai Sekarang
                                </Link>
                            </div>
                        </div>
                    </div>
                )}
            </nav>

            <main className="relative z-10 pt-20">
                {/* Hero Section */}
                <section className="pt-24 pb-20 sm:pb-32 lg:pb-40 px-4">
                    <div className="max-w-5xl mx-auto text-center">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-slate-200/60 shadow-sm text-slate-600 text-xs font-bold uppercase tracking-widest mb-8 animate-fade-in hover:scale-105 transition-transform cursor-default">
                            <Sparkles size={14} className="text-amber-400" fill="currentColor" />
                            <span>Growth Companion No. 1</span>
                        </div>
                        <h1 className="text-5xl sm:text-6xl lg:text-8xl font-black tracking-tight text-slate-900 mb-8 leading-[1.1] animate-fade-in">
                            Teman Tumbuh yang <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500 animate-pulse-slow">
                                Nggak Ribet.
                            </span>
                        </h1>
                        <p className="text-xl sm:text-2xl text-slate-600 mb-12 max-w-2xl mx-auto leading-relaxed animate-fade-in" style={{ animationDelay: '0.1s' }}>
                            Bantu kamu ngerapihin pikiran, ngerawat perasaan, dan nyicil masa depan — tanpa gaya menggurui.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: '0.2s' }}>
                            <Link to="/app/home" className="btn btn-primary bg-slate-900 text-white py-4 px-10 text-lg rounded-full w-full sm:w-auto hover:bg-slate-800 hover:scale-105 hover:shadow-xl hover:shadow-indigo-500/20 transform transition-all flex items-center justify-center gap-2 font-bold group">
                                Coba Gratis Sekarang <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                            </Link>
                            <a href="#fitur" className="btn btn-secondary bg-white text-slate-700 border border-slate-200 py-4 px-10 text-lg rounded-full w-full sm:w-auto hover:bg-slate-50 hover:border-slate-300 transition-all font-semibold">
                                Lihat Isinya Dulu
                            </a>
                        </div>

                        {/* Social Proof */}
                        <div className="mt-16 flex flex-col items-center gap-4 animate-fade-in" style={{ animationDelay: '0.3s' }}>
                            <div className="flex -space-x-4">
                                {[1, 2, 3, 4, 5].map(i => (
                                    <div key={i} className="w-12 h-12 rounded-full border-4 border-slate-50 overflow-hidden bg-white shadow-sm">
                                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i * 123}`} alt="User" />
                                    </div>
                                ))}
                            </div>
                            <p className="text-sm font-bold text-slate-500">
                                ⭐⭐⭐⭐⭐ Dipakai <span className="text-indigo-600">1.200+</span> orang yang lagi berproses.
                            </p>
                        </div>
                    </div>
                </section>

                {/* UI Preview (Dashboard Mockup) */}
                <section className="px-4 pb-32">
                    <div className="max-w-6xl mx-auto relative group">
                        {/* Glow behind */}
                        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-pink-500 rounded-[2.5rem] blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>

                        <div className="relative rounded-[2rem] p-2 bg-white/50 backdrop-blur-xl border border-white/50 ring-1 ring-slate-900/5 shadow-2xl overflow-hidden">
                            <div className="rounded-[1.5rem] bg-slate-50 overflow-hidden border border-slate-200/50 aspect-[16/10] relative flex flex-col">
                                {/* Fake Browser Header */}
                                <div className="h-8 bg-white border-b border-slate-100 flex items-center px-4 gap-2">
                                    <div className="flex gap-1.5">
                                        <div className="w-2.5 h-2.5 rounded-full bg-rose-400/80"></div>
                                        <div className="w-2.5 h-2.5 rounded-full bg-amber-400/80"></div>
                                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-400/80"></div>
                                    </div>
                                    <div className="flex-1 flex justify-center">
                                        <div className="bg-slate-100 rounded-md px-3 py-0.5 text-[10px] text-slate-400 font-medium flex items-center gap-1">
                                            <Shield size={10} /> glowly.app
                                        </div>
                                    </div>
                                </div>

                                {/* Mockup Content */}
                                <div className="flex-1 p-6 sm:p-8 bg-slate-50/50 overflow-hidden grid grid-cols-12 gap-6 items-start">
                                    {/* Sidebar Mockup */}
                                    <div className="hidden lg:block col-span-2 space-y-4">
                                        <div className="h-8 w-24 bg-slate-200/50 rounded-lg animate-pulse" />
                                        <div className="space-y-2">
                                            {[1, 2, 3, 4].map(i => <div key={i} className="h-8 w-full bg-slate-100 rounded-lg" />)}
                                        </div>
                                    </div>

                                    {/* Main Content Mockup */}
                                    <div className="col-span-12 lg:col-span-10 grid grid-cols-3 gap-6">
                                        {/* Header */}
                                        <div className="col-span-3 flex justify-between items-center mb-2">
                                            <div className="h-10 w-48 bg-slate-200/50 rounded-xl" />
                                            <div className="h-10 w-10 bg-indigo-100 rounded-full" />
                                        </div>

                                        {/* Cards */}
                                        <div className="col-span-3 sm:col-span-2 h-48 bg-white rounded-2xl border border-slate-200/60 shadow-sm p-4 space-y-3">
                                            <div className="h-4 w-24 bg-slate-100 rounded-md" />
                                            <div className="h-24 w-full bg-indigo-50/50 rounded-xl" />
                                        </div>
                                        <div className="col-span-3 sm:col-span-1 h-48 bg-white rounded-2xl border border-slate-200/60 shadow-sm p-4 space-y-3">
                                            <div className="h-4 w-24 bg-slate-100 rounded-md" />
                                            <div className="flex gap-2">
                                                <div className="h-16 w-full bg-pink-50 rounded-xl" />
                                                <div className="h-16 w-full bg-amber-50 rounded-xl" />
                                            </div>
                                        </div>

                                        {/* Row 2 */}
                                        <div className="col-span-1 h-40 bg-white rounded-2xl border border-slate-200/60 shadow-sm" />
                                        <div className="col-span-1 h-40 bg-white rounded-2xl border border-slate-200/60 shadow-sm" />
                                        <div className="col-span-1 h-40 bg-white rounded-2xl border border-slate-200/60 shadow-sm" />
                                    </div>
                                </div>

                                {/* Overlay */}
                                <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent flex items-end justify-center pb-20">
                                    <div className="hidden group-hover:flex flex-col items-center animate-fade-in-up">
                                        <p className="text-slate-900 font-bold mb-4">Lihat Dashboard Full-nya</p>
                                        <Link to="/app/home" className="btn bg-indigo-600 text-white rounded-full px-8 py-3 shadow-lg hover:bg-indigo-700 transition-colors font-bold">
                                            Buka Demo
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features Grid */}
                <section id="fitur" className="py-32 bg-white relative">
                    <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-20 max-w-2xl mx-auto">
                            <span className="text-indigo-600 font-bold tracking-widest text-xs uppercase mb-3 block">Fitur Unggulan</span>
                            <h2 className="text-4xl font-black text-slate-900 mb-6 tracking-tight">Lengkap. Tapi Ringan.</h2>
                            <p className="text-xl text-slate-600 leading-relaxed">Semua tools self-improvement yang kamu butuh, dijadiin satu aplikasi simpel enak dilihat.</p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8">
                            {[
                                { icon: Zap, color: "text-amber-500", bg: "bg-amber-100", title: "Tracker Harian", desc: "Cek mood, tulis curhat singkat, dan atur to-do list harian dalam 2 menit." },
                                { icon: Heart, color: "text-pink-500", bg: "bg-pink-100", title: "Validasi Emosi", desc: "Nggak ada toxic positivity. Kalau capek, ya capek. Glowly kasih saran yang napak bumi." },
                                { icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-100", title: "Progress Nyata", desc: "Level up skill kamu dan pantau life balance pakai data, bukan kira-kira." }
                            ].map((feature, i) => (
                                <div key={i} className="p-10 rounded-[2rem] bg-slate-50 border border-slate-100 hover:bg-white hover:shadow-xl hover:shadow-slate-200/50 hover:border-indigo-100 transition-all duration-300 group">
                                    <div className={`w-14 h-14 rounded-2xl ${feature.bg} ${feature.color} flex items-center justify-center mb-8 transform group-hover:scale-110 transition-transform duration-300 shadow-sm`}>
                                        <feature.icon size={28} />
                                    </div>
                                    <h3 className="text-2xl font-bold text-slate-900 mb-4">{feature.title}</h3>
                                    <p className="text-slate-600 leading-relaxed text-lg">{feature.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* FAQ / Philosophy */}
                <section id="cerita" className="py-32 bg-slate-50/50">
                    <div className="max-w-3xl mx-auto px-4">
                        <h2 className="text-3xl font-black text-center text-slate-900 mb-16">Sering Ditanya</h2>
                        <div className="space-y-6">
                            {[
                                { q: "Ini pengganti psikolog?", a: "Bukan. Glowly itu 'P3K' buat pikiran sehari-hari. Kalau kamu butuh bantuan profesional, please cari psikolog beneran ya." },
                                { q: "Bayar nggak?", a: "Gratis. Bebas pakai sepuasnya." },
                            ].map((item, i) => (
                                <div key={i} className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                                    <h4 className="font-bold text-xl text-slate-900 mb-3">{item.q}</h4>
                                    <p className="text-slate-600 text-lg leading-relaxed">{item.a}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* CTA Footer */}
                <footer className="py-24 text-center px-4 bg-white">
                    <div className="max-w-5xl mx-auto bg-gradient-to-b from-slate-900 to-slate-950 rounded-[3rem] p-12 sm:p-20 relative overflow-hidden text-white shadow-2xl shadow-slate-900/20 group">
                        <div className="relative z-10 flex flex-col items-center">
                            <div className="mb-10 scale-150 origin-bottom">
                                <Logo size="lg" variant="white" showText={false} />
                            </div>
                            <h2 className="text-4xl md:text-6xl font-black mb-8 leading-tight tracking-tight">Mulai aja dulu, <br />sempurnanya nanti.</h2>
                            <p className="text-slate-400 text-xl mb-12 max-w-xl mx-auto leading-relaxed">Versi terbaik dari diri kamu udah nungguin. Yuk, sapa dia sekarang.</p>
                            <Link to="/app/home" className="btn btn-primary bg-white text-slate-900 py-5 px-12 text-lg rounded-full shadow-2xl hover:bg-slate-50 hover:scale-105 transition-all inline-block font-black">
                                Buka Glowly
                            </Link>
                        </div>

                        {/* Subtle Texture/Glow instead of heavy blobs */}
                        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-soft-light pointer-events-none"></div>
                        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
                        <div className="absolute bottom-0 inset-x-0 h-1/2 bg-gradient-to-t from-black/20 to-transparent pointer-events-none"></div>
                    </div>

                    <div className="mt-16 flex flex-col items-center">
                        <Logo size="sm" variant="color" />
                        <p className="mt-4 text-slate-400 text-sm font-medium">© 2026 Glowly. Dibuat dengan 💻 dan ☕ dari kamar.</p>
                    </div>
                </footer>
            </main>
        </div>
    );
};

export default Landing;
