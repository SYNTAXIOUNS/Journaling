import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useTheme, THEMES } from '../context/ThemeContext';
import Logo from '../components/UI/Logo';

const Onboarding = () => {
    const navigate = useNavigate();
    const { changeTheme } = useTheme();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        name: '',
        goals: [],
        time: '',
        theme: 'light'
    });

    const handleNext = async () => {
        if (step < 4) {
            setStep(step + 1);
        } else {
            // Save theme selection
            await changeTheme(formData.theme);

            // Save to localStorage (simulated backend)
            localStorage.setItem('glowly_user', JSON.stringify(formData));
            localStorage.setItem('glowly_onboarded', 'true');
            navigate('/app');
        }
    };

    const toggleGoal = (goal) => {
        setFormData(prev => ({
            ...prev,
            goals: prev.goals.includes(goal)
                ? prev.goals.filter(g => g !== goal)
                : [...prev.goals, goal]
        }));
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 animate-fade-in relative overflow-hidden font-sans selection:bg-indigo-100 selection:text-indigo-900">
            {/* Background Decorations */}
            <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-indigo-100/50 rounded-full blur-[100px] animate-pulse-slow pointer-events-none" />
            <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-slate-200/50 rounded-full blur-[100px] animate-pulse pointer-events-none" />

            <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
                <div className="text-center mb-10">
                    <div className="flex justify-center mb-6">
                        <Logo size="xl" showText={false} />
                    </div>
                    <h2 className="text-3xl font-black tracking-tight text-slate-900 mb-3">
                        {step === 1 && "Hi there! 👋"}
                        {step === 2 && "Apa yang lagi dirasain?"}
                        {step === 3 && "Kapan waktu santaimu?"}
                        {step === 4 && "Pilih vibe kamu ✨"}
                    </h2>
                    <p className="text-slate-500 text-lg">
                        {step === 1 && "Kenalan dulu yuk. Kamu mau dipanggil apa?"}
                        {step === 2 && "Pilih yang paling relate sama kamu sekarang."}
                        {step === 3 && "Biar Glowly tau kapan harus nemenin kamu."}
                        {step === 4 && "Tampilan yang bikin kamu nyaman."}
                    </p>
                </div>

                <div className="bg-white/80 backdrop-blur-xl py-10 px-6 shadow-2xl shadow-slate-200/50 sm:rounded-[2rem] sm:px-12 border border-white/50 ring-1 ring-slate-100">
                    <div className="space-y-8">
                        {/* Step 1: Name */}
                        {step === 1 && (
                            <div className="animate-fade-in">
                                <label htmlFor="name" className="block text-sm font-bold text-slate-700 mb-3 uppercase tracking-wider">Nama Panggilan</label>
                                <input
                                    type="text"
                                    id="name"
                                    className="block w-full rounded-2xl border-0 py-4 px-5 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-lg sm:leading-6 bg-slate-50/50 transition-all focus:bg-white"
                                    placeholder="Misal: Alex"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    autoFocus
                                    onKeyDown={e => e.key === 'Enter' && formData.name && handleNext()}
                                />
                            </div>
                        )}

                        {/* Step 2: Goals */}
                        {step === 2 && (
                            <div className="grid grid-cols-1 gap-3 animate-fade-in">
                                {['Overthinking 🤯', 'Burnout 😫', 'Cari Tujuan 🧭', 'Bangun Habit 💪', 'Kenal Diri 🤔'].map((goal) => (
                                    <button
                                        key={goal}
                                        onClick={() => toggleGoal(goal)}
                                        className={`flex items-center justify-between p-4 rounded-xl border-2 text-left transition-all duration-200 group ${formData.goals.includes(goal)
                                            ? 'border-indigo-500 bg-indigo-50/50 text-indigo-900 shadow-sm'
                                            : 'border-transparent bg-slate-50 hover:bg-white hover:border-slate-200 text-slate-600 hover:shadow-sm'
                                            }`}
                                    >
                                        <span className={`font-bold ${formData.goals.includes(goal) ? 'text-indigo-700' : 'group-hover:text-slate-900'}`}>{goal}</span>
                                        {formData.goals.includes(goal) && <div className="bg-indigo-500 text-white rounded-full p-0.5"><Check size={14} strokeWidth={3} /></div>}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Step 3: Time */}
                        {step === 3 && (
                            <div className="space-y-3 animate-fade-in">
                                {['Pagi (Mulai hari dengan segar)', 'Malam (Refleksi sebelum tidur)', 'Fleksibel (Kapan aja sempat)'].map((time) => (
                                    <button
                                        key={time}
                                        onClick={() => setFormData({ ...formData, time })}
                                        className={`w-full p-5 rounded-xl border-2 text-left transition-all ${formData.time === time
                                            ? 'border-indigo-500 bg-indigo-50/50 text-indigo-900 shadow-sm'
                                            : 'border-transparent bg-slate-50 hover:bg-white hover:border-slate-200 text-slate-600 hover:shadow-sm'
                                            }`}
                                    >
                                        <span className="font-bold block text-lg mb-1">{time.split(' (')[0]}</span>
                                        <span className="block text-sm opacity-70 font-medium">{time.split(' (')[1].replace(')', '')}</span>
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Step 4: Theme Selection */}
                        {step === 4 && (
                            <div className="grid grid-cols-2 gap-4 animate-fade-in">
                                {Object.entries(THEMES).map(([key, theme]) => (
                                    <button
                                        key={key}
                                        onClick={() => setFormData({ ...formData, theme: key })}
                                        className={`p-6 rounded-2xl border-2 text-center transition-all ${formData.theme === key
                                            ? 'border-indigo-500 bg-indigo-50/50 ring-0 shadow-md transform scale-[1.02]'
                                            : 'border-transparent bg-slate-50 hover:bg-white hover:border-slate-200 hover:shadow-sm'
                                            }`}
                                    >
                                        <div className="text-4xl mb-4 transform transition-transform group-hover:scale-110">{theme.emoji}</div>
                                        <div className={`font-bold text-sm mb-3 ${formData.theme === key ? 'text-indigo-900' : 'text-slate-700'}`}>{theme.name}</div>
                                        <div className="flex gap-1.5 justify-center">
                                            <div className="w-3 h-3 rounded-full ring-1 ring-black/5" style={{ backgroundColor: theme.colors.primary }} />
                                            <div className="w-3 h-3 rounded-full ring-1 ring-black/5" style={{ backgroundColor: theme.colors.accent }} />
                                            <div className="w-3 h-3 rounded-full border border-slate-200" style={{ backgroundColor: theme.colors.bg }} />
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}

                        <div className="pt-4 flex gap-4">
                            {step > 1 && (
                                <button
                                    onClick={() => setStep(step - 1)}
                                    className="px-6 py-4 rounded-xl text-slate-500 font-bold hover:bg-slate-100 hover:text-slate-700 transition-colors"
                                >
                                    Kembali
                                </button>
                            )}

                            <button
                                onClick={handleNext}
                                disabled={step === 1 && !formData.name}
                                className="flex-1 btn btn-primary flex items-center justify-center gap-2 py-4 rounded-xl text-lg font-bold bg-slate-900 text-white shadow-xl shadow-slate-900/20 hover:bg-slate-800 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {step === 4 ? "Mulai Glowly" : "Lanjut"}
                                <ArrowRight size={20} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Progress Indicators */}
                <div className="mt-10 flex justify-center gap-2">
                    {[1, 2, 3, 4].map((s) => (
                        <div
                            key={s}
                            className={`h-1.5 rounded-full transition-all duration-500 ${s === step ? 'w-8 bg-indigo-600' : s < step ? 'w-2 bg-indigo-200' : 'w-2 bg-slate-200'
                                }`}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Onboarding;
