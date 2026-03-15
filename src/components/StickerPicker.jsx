import React, { useState } from 'react';
import { Smile, Heart, Zap, Sparkles } from 'lucide-react';

const StickerPicker = ({ onSelect }) => {
    const [activeCategory, setActiveCategory] = useState('emotions');

    const stickers = {
        emotions: {
            name: 'Emotions',
            icon: Smile,
            items: ['😊', '😢', '😡', '😰', '😴', '🤔', '😍', '😤', '🥺', '😌', '🤗', '😎']
        },
        activities: {
            name: 'Activities',
            icon: Zap,
            items: ['📚', '💼', '🏃', '🎵', '☕', '🍕', '✈️', '🎮', '🎨', '💪', '🧘', '🛌']
        },
        nature: {
            name: 'Nature',
            icon: Sparkles,
            items: ['🌸', '🌙', '⭐', '🌈', '🌊', '🌳', '🍃', '☀️', '🌧️', '❄️', '🔥', '💧']
        },
        objects: {
            name: 'Objects',
            icon: Heart,
            items: ['💡', '📝', '🎯', '💖', '⚡', '🎁', '🔑', '🏆', '💎', '🌟', '✨', '🎪']
        }
    };

    return (
        <div className="rounded-2xl border border-slate-200 bg-white/90 p-4">
            <p className="text-xs font-bold text-slate-700 mb-3">✨ Tambah Sticker</p>

            {/* Category Tabs */}
            <div className="flex gap-2 mb-3 overflow-x-auto no-scrollbar">
                {Object.entries(stickers).map(([key, category]) => {
                    const Icon = category.icon;
                    return (
                        <button
                            key={key}
                            onClick={() => setActiveCategory(key)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1 whitespace-nowrap ${activeCategory === key
                                    ? 'bg-indigo-100 text-indigo-700 border border-indigo-200'
                                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                                }`}
                        >
                            <Icon size={12} />
                            {category.name}
                        </button>
                    );
                })}
            </div>

            {/* Sticker Grid */}
            <div className="grid grid-cols-6 gap-2">
                {stickers[activeCategory].items.map((sticker, i) => (
                    <button
                        key={i}
                        onClick={() => onSelect(sticker)}
                        className="text-2xl hover:scale-125 active:scale-110 transition-transform p-2 rounded-lg hover:bg-slate-50"
                        title="Click to add"
                    >
                        {sticker}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default StickerPicker;
