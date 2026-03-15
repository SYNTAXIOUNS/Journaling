import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Book, RotateCcw, Plus, Sparkles, Settings as SettingsIcon, Menu } from 'lucide-react';

const Layout = () => {
    const location = useLocation();
    const [isHovered, setIsHovered] = useState(false);

    // Navigation Items
    const navItems = [
        { icon: Book, label: "Today", path: "/app" },
        { icon: RotateCcw, label: "Past Pages", path: "/app/archive" },
        { icon: Plus, label: "New Page", path: "/app/journal" }, // Direct to journal
        { icon: Sparkles, label: "AI Notes", path: "/app/journal?ai=true" }, // Contextual
        { icon: SettingsIcon, label: "Settings", path: "/app/settings" },
    ];

    return (
        <div className="min-h-screen bg-paper-50 relative overflow-x-hidden selection:bg-brand-100 selection:text-brand-900 transition-colors duration-500">
            {/* Ambient Background Texture */}
            <div className="fixed inset-0 pointer-events-none opacity-40 bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')] mix-blend-multiply z-0" />

            {/* Hidden/Hover Navigation (Desktop: Left Edge, Mobile: Bottom Sheet Trigger) */}
            <div
                className={`fixed left-0 top-0 h-full z-50 flex transition-all duration-500 ease-in-out ${isHovered ? 'w-64 bg-white/95 backdrop-blur-sm shadow-2xl border-r border-brand-100' : 'w-4 hover:w-16 bg-transparent'}`}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                {/* Visual Indicator for "Hidden" state */}
                <div className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 h-32 bg-brand-200/50 rounded-r-full transition-opacity ${isHovered ? 'opacity-0' : 'opacity-100'}`} />

                {/* Nav Content */}
                <div className={`flex flex-col h-full w-full p-6 transition-opacity duration-300 ${isHovered ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
                    <div className="mb-12">
                        <h2 className="font-serif text-2xl text-ink-900 italic">Glowly</h2>
                        <p className="text-xs text-ink-300 font-sans tracking-widest uppercase mt-1">Journal Book</p>
                    </div>

                    <nav className="flex-1 space-y-6">
                        {navItems.map((item) => (
                            <Link
                                key={item.label}
                                to={item.path}
                                className={`flex items-center gap-4 group ${location.pathname === item.path ? 'text-brand-600' : 'text-ink-500 hover:text-ink-900'}`}
                            >
                                <item.icon size={20} className="transition-transform group-hover:scale-110" />
                                <span className={`font-sans text-sm font-medium transition-all duration-300`}>
                                    {item.label}
                                </span>
                            </Link>
                        ))}
                    </nav>

                    <div className="text-xs text-ink-300 font-serif italic">
                        "Quietly yours."
                    </div>
                </div>
            </div>

            {/* Mobile Nav Trigger (Bottom Right - unobtrusive) */}
            <div className="md:hidden fixed bottom-6 right-6 z-50">
                <button className="bg-ink-900 text-white p-4 rounded-full shadow-book active:scale-95 transition-transform">
                    <Menu size={24} />
                </button>
            </div>

            {/* Main Content Area */}
            <main className="relative z-10 min-h-screen p-4 md:p-12 transition-all duration-500">
                <div className="max-w-4xl mx-auto">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default Layout;
