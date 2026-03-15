import React, { useState } from 'react';
import { Smile, Frown, Meh, Sun, BarChart } from 'lucide-react';

const EmoCheck = () => {
    const [selectedMood, setSelectedMood] = useState(null);

    const moods = [
        { label: 'Energized', icon: Sun, color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-400/30' },
        { label: 'Calm', icon: Smile, color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/30' },
        { label: 'Neutral', icon: Meh, color: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-400/30' },
        { label: 'Drained', icon: Frown, color: 'text-rose-400', bg: 'bg-rose-400/10', border: 'border-rose-400/30' },
    ];

    return (
        <div className="max-w-4xl mx-auto space-y-8 pt-8">
            <div className="space-y-2">
                <h1 className="text-3xl font-bold text-white">Emotional Baseline</h1>
                <p className="text-neuro-muted">Accurate tracking leads to better self-regulation.</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {moods.map((mood) => {
                    const isSelected = selectedMood === mood.label;
                    const Icon = mood.icon;

                    return (
                        <button
                            key={mood.label}
                            onClick={() => setSelectedMood(mood.label)}
                            className={`
                card-pro p-6 flex flex-col items-center gap-4 group hover:bg-neuro-card
                ${isSelected
                                    ? `${mood.bg} ${mood.border} ring-1 ring-brand-500 shadow-lg`
                                    : ''
                                }
              `}
                        >
                            <div className={`p-3 rounded-full bg-white/5 transition-transform duration-300 ${isSelected ? 'scale-110' : 'group-hover:scale-110'}`}>
                                <Icon size={32} className={mood.color} />
                            </div>
                            <span className={`text-base font-medium ${isSelected ? 'text-white' : 'text-neuro-muted group-hover:text-white'}`}>
                                {mood.label}
                            </span>
                        </button>
                    );
                })}
            </div>

            {selectedMood && (
                <div className="animate-fade-in card-pro p-8 border-l-4 border-brand-500 mt-8">
                    <h3 className="text-xl font-semibold text-white mb-2">
                        Logged: <span className="text-brand-400">{selectedMood}</span>
                    </h3>
                    <p className="text-neuro-muted mb-6">
                        Your data has been recorded. This contributes to your weekly psychological profile.
                    </p>
                    <div className="flex gap-4">
                        <button className="btn-primary flex items-center gap-2">
                            <BarChart size={18} />
                            View Analysis
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EmoCheck;
