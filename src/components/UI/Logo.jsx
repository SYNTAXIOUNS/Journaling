import React from 'react';
import { Sparkles, Zap } from 'lucide-react';

export const Logo = ({ size = 'md', className = '', showText = true, variant = 'color' }) => {
    // Sizes
    const sizes = {
        sm: { icon: 20, text: 'text-lg', box: 'w-8 h-8' },
        md: { icon: 24, text: 'text-xl', box: 'w-10 h-10' },
        lg: { icon: 32, text: 'text-2xl', box: 'w-14 h-14' },
        xl: { icon: 48, text: 'text-4xl', box: 'w-20 h-20' },
    };

    const s = sizes[size] || sizes.md;

    // Variants
    const isWhite = variant === 'white';

    return (
        <div className={`flex items-center gap-2.5 ${className}`}>
            <div className={`relative flex items-center justify-center rounded-xl transition-transform hover:scale-105 duration-300 shadow-lg ${s.box} 
                ${isWhite
                    ? 'bg-white text-indigo-600 shadow-white/20'
                    : 'bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-indigo-500/30'
                }`}>

                {/* Glow effect */}
                {!isWhite && <div className="absolute inset-0 bg-white/20 blur-lg rounded-full opacity-50" />}

                <Sparkles size={s.icon * 0.7} className="relative z-10" fill="currentColor" />
                <div className="absolute -top-1 -right-1">
                    <Zap size={s.icon * 0.4} className={isWhite ? 'text-amber-400' : 'text-amber-300'} fill="currentColor" />
                </div>
            </div>

            {showText && (
                <span className={`font-display font-black tracking-tight leading-none ${s.text} ${isWhite ? 'text-white' : 'text-slate-900'}`}>
                    Glowly<span className={isWhite ? 'text-indigo-200' : 'text-indigo-600'}>.</span>
                </span>
            )}
        </div>
    );
};

export default Logo;
