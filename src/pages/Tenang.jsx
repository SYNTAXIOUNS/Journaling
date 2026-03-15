import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Wind, Play, Pause, RefreshCcw, Heart, Star, Sparkles } from 'lucide-react';

// ── Breathing techniques ──────────────────────────────────────────────────────
const TECHNIQUES = [
    {
        id: '478',
        name: '4-7-8',
        desc: 'Reset sistem saraf. Terbaik sebelum tidur.',
        phases: [
            { label: 'Tarik Napas', duration: 4, color: 'text-cyan-700', bg: 'bg-cyan-100', scale: 'scale-125' },
            { label: 'Tahan', duration: 7, color: 'text-violet-700', bg: 'bg-violet-100', scale: 'scale-110' },
            { label: 'Hembuskan', duration: 8, color: 'text-slate-600', bg: 'bg-slate-100', scale: 'scale-75' },
        ],
    },
    {
        id: 'box',
        name: 'Box Breathing',
        desc: 'Teknik militer untuk fokus & tenang.',
        phases: [
            { label: 'Tarik Napas', duration: 4, color: 'text-cyan-700', bg: 'bg-cyan-100', scale: 'scale-125' },
            { label: 'Tahan', duration: 4, color: 'text-violet-700', bg: 'bg-violet-100', scale: 'scale-110' },
            { label: 'Hembuskan', duration: 4, color: 'text-slate-600', bg: 'bg-slate-100', scale: 'scale-75' },
            { label: 'Tahan Lagi', duration: 4, color: 'text-indigo-700', bg: 'bg-indigo-100', scale: 'scale-90' },
        ],
    },
    {
        id: '44',
        name: 'Napas 4-4',
        desc: 'Cepat & simpel. Untuk saat overthinking.',
        phases: [
            { label: 'Tarik Napas', duration: 4, color: 'text-cyan-700', bg: 'bg-cyan-100', scale: 'scale-125' },
            { label: 'Hembuskan', duration: 4, color: 'text-slate-600', bg: 'bg-slate-100', scale: 'scale-75' },
        ],
    },
];

// ── Affirmations ──────────────────────────────────────────────────────────────
const AFFIRMATIONS = [
    'Kamu sudah cukup. Kamu sudah berusaha.',
    'Perasaan ini nyata, tapi tidak permanen.',
    'Kamu boleh istirahat. Itu bukan menyerah.',
    'Satu langkah kecil hari ini sudah berarti.',
    'Kamu lebih kuat dari yang kamu kira.',
    'Nggak semua hal perlu diselesaikan sekarang.',
    'Kamu layak untuk bahagia dan tenang.',
    'Istirahat adalah bagian dari proses, bukan hambatan.',
    'Kamu tidak sendirian dalam perjalanan ini.',
    'Setiap hari adalah kesempatan baru untuk mulai lagi.',
    'Kamu sudah melewati hari-hari berat sebelumnya.',
    'Pikiran negatif bukan fakta — hanya pikiran.',
    'Kamu berhak untuk menetapkan batasan.',
    'Progress kecil tetap progress.',
    'Tubuhmu butuh didengarkan, bukan dipaksa.',
];

// ── Grounding 5-4-3-2-1 ───────────────────────────────────────────────────────
const GROUNDING_STEPS = [
    { count: 5, sense: 'Lihat', icon: '👁️', desc: 'Sebutkan 5 benda yang bisa kamu lihat sekarang.' },
    { count: 4, sense: 'Sentuh', icon: '✋', desc: 'Sentuh 4 benda di sekitarmu. Rasakan teksturnya.' },
    { count: 3, sense: 'Dengar', icon: '👂', desc: 'Dengarkan 3 suara di sekitarmu.' },
    { count: 2, sense: 'Cium', icon: '👃', desc: 'Cium 2 aroma di sekitarmu.' },
    { count: 1, sense: 'Rasa', icon: '👅', desc: 'Rasakan 1 rasa di mulutmu sekarang.' },
];

// ── Component: Breathing ──────────────────────────────────────────────────────
const BreathingExercise = ({ technique }) => {
    const [active, setActive] = useState(false);
    const [phaseIdx, setPhaseIdx] = useState(0);
    const [countdown, setCountdown] = useState(technique.phases[0].duration);
    const [round, setRound] = useState(0);
    const intervalRef = useRef(null);

    const phases = technique.phases;
    const currentPhase = phases[phaseIdx];

    useEffect(() => {
        // Reset when technique changes
        setActive(false);
        setPhaseIdx(0);
        setCountdown(phases[0].duration);
        setRound(0);
    }, [technique.id]);

    useEffect(() => {
        if (!active) { clearInterval(intervalRef.current); return; }
        intervalRef.current = setInterval(() => {
            setCountdown(c => {
                if (c <= 1) {
                    setPhaseIdx(prev => {
                        const next = (prev + 1) % phases.length;
                        if (next === 0) setRound(r => r + 1);
                        setCountdown(phases[next].duration);
                        return next;
                    });
                    return phases[(phaseIdx + 1) % phases.length].duration;
                }
                return c - 1;
            });
        }, 1000);
        return () => clearInterval(intervalRef.current);
    }, [active, phaseIdx, phases]);

    const toggle = () => {
        if (!active) {
            setPhaseIdx(0);
            setCountdown(phases[0].duration);
            setRound(1);
        }
        setActive(a => !a);
    };

    const reset = () => {
        setActive(false);
        setPhaseIdx(0);
        setCountdown(phases[0].duration);
        setRound(0);
    };

    return (
        <div className="flex flex-col items-center">
            {/* Circle */}
            <div className="relative w-52 h-52 flex items-center justify-center mb-6">
                <div className={`absolute inset-0 rounded-full bg-cyan-200 blur-3xl transition-all duration-[3000ms] ease-in-out opacity-40
                    ${active ? currentPhase.scale : 'scale-90'}`} />
                <div className={`w-44 h-44 rounded-full border-4 border-cyan-400/30 flex flex-col items-center justify-center bg-white/50 backdrop-blur-sm shadow-xl transition-all duration-[3000ms] ease-in-out
                    ${active ? currentPhase.scale : 'scale-100'}`}>
                    {active ? (
                        <>
                            <p className={`text-sm font-bold ${currentPhase.color} text-center px-2`}>{currentPhase.label}</p>
                            <p className="text-4xl font-black text-slate-900 mt-1">{countdown}</p>
                            <p className="text-[10px] text-slate-400 mt-1">detik</p>
                        </>
                    ) : (
                        <>
                            <Wind size={28} className="text-cyan-400 mb-1" />
                            <p className="text-xs text-slate-500 text-center px-4">Siap untuk mulai?</p>
                        </>
                    )}
                </div>
            </div>

            {/* Phase indicators */}
            {active && (
                <div className="flex gap-2 mb-4">
                    {phases.map((p, i) => (
                        <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === phaseIdx ? `w-8 ${p.bg.replace('bg-', 'bg-')}` : 'w-4 bg-slate-200'}`} />
                    ))}
                </div>
            )}

            <div className="flex gap-2">
                <button onClick={toggle}
                    className={`px-6 py-2.5 rounded-full font-bold text-sm shadow-lg transition-all hover:scale-105 active:scale-95 flex items-center gap-2
                            ${active ? 'bg-slate-100 text-slate-600' : 'bg-cyan-600 text-white shadow-cyan-200'}`}>
                    {active ? <><Pause size={15} fill="currentColor" /> Stop</> : <><Play size={15} fill="currentColor" /> Mulai</>}
                </button>
                {round > 0 && (
                    <button onClick={reset} className="px-3 py-2.5 rounded-full bg-white border border-slate-200 text-slate-500 hover:bg-slate-50">
                        <RefreshCcw size={14} />
                    </button>
                )}
            </div>
            {round > 0 && <p className="text-xs text-slate-400 font-mono mt-2">Siklus ke-{round}</p>}
        </div>
    );
};

// ── Main Component ────────────────────────────────────────────────────────────
const Tenang = () => {
    const navigate = useNavigate();
    const [tab, setTab] = useState('napas');
    const [techIdx, setTechIdx] = useState(0);
    const [affIdx, setAffIdx] = useState(() => Math.floor(Math.random() * AFFIRMATIONS.length));
    const [groundStep, setGroundStep] = useState(0);
    const [groundDone, setGroundDone] = useState(false);

    const technique = TECHNIQUES[techIdx];

    const nextAff = () => setAffIdx(i => (i + 1) % AFFIRMATIONS.length);
    const prevAff = () => setAffIdx(i => (i - 1 + AFFIRMATIONS.length) % AFFIRMATIONS.length);

    const TABS = [
        { id: 'napas', label: '🌬️ Napas', },
        { id: 'afirmasi', label: '💛 Afirmasi', },
        { id: 'grounding', label: '🌿 Grounding', },
    ];

    return (
        <section className="animate-fade-in relative overflow-hidden min-h-[calc(100vh-100px)]">
            {/* Ambient bg */}
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-50/40 to-blue-50/20 pointer-events-none rounded-3xl" />

            <div className="relative z-10 p-1">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                        <h1 className="text-2xl font-display font-bold text-slate-900">☕ Ruang Tenang</h1>
                        <p className="text-slate-500">Tempat kamu recharge. Nggak ada yang buru-buru.</p>
                    </div>
                    <button onClick={() => navigate('/app/home')}
                        className="btn btn-ghost border border-slate-200 text-sm hidden sm:flex">
                        <ChevronLeft size={16} className="mr-1" /> Keluar
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex gap-1.5 mb-8 bg-white border border-slate-200 p-1.5 rounded-xl w-fit shadow-sm">
                    {TABS.map(t => (
                        <button key={t.id} onClick={() => setTab(t.id)}
                            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${tab === t.id ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}>
                            {t.label}
                        </button>
                    ))}
                </div>

                {/* ── Tab: Napas ── */}
                {tab === 'napas' && (
                    <div className="flex flex-col lg:flex-row gap-8 items-start">
                        {/* Technique selector */}
                        <div className="w-full lg:w-64 space-y-3 shrink-0">
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 pl-1">Pilih Teknik</p>
                            {TECHNIQUES.map((t, i) => (
                                <button key={t.id} onClick={() => setTechIdx(i)}
                                    className={`w-full text-left p-4 rounded-2xl border transition-all group ${techIdx === i ? 'bg-cyan-50/50 border-cyan-200 shadow-sm ring-1 ring-cyan-100' : 'bg-white border-slate-100 hover:border-cyan-200 hover:shadow-md'}`}>
                                    <p className={`font-bold text-sm mb-1 ${techIdx === i ? 'text-cyan-800' : 'text-slate-800 group-hover:text-cyan-700'}`}>{t.name}</p>
                                    <p className="text-xs text-slate-500 leading-relaxed max-w-[90%]">{t.desc}</p>
                                    <div className="flex gap-1.5 mt-3">
                                        {t.phases.map((p, pi) => (
                                            <span key={pi} className={`text-[9px] px-2 py-1 rounded-md ${p.bg} ${p.color} font-bold`}>
                                                {p.duration}s
                                            </span>
                                        ))}
                                    </div>
                                </button>
                            ))}
                        </div>

                        {/* Breathing circle */}
                        <div className="flex-1 w-full flex flex-col items-center justify-center py-8 min-h-[400px] bg-white/40 rounded-3xl border border-white/50 shadow-sm backdrop-blur-sm">
                            <BreathingExercise key={technique.id} technique={technique} />
                        </div>
                    </div>
                )}

                {/* ── Tab: Afirmasi ── */}
                {tab === 'afirmasi' && (
                    <div className="flex flex-col items-center justify-center min-h-[500px] text-center animate-fade-in relative">
                        <div className="relative max-w-xl w-full">
                            <div className="absolute -top-6 -left-6 text-8xl text-indigo-100 font-serif opacity-50 select-none">"</div>
                            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl shadow-indigo-100/50 p-12 relative z-10 transition-all hover:shadow-2xl hover:shadow-indigo-100/60 duration-500">
                                <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <Sparkles size={24} className="text-amber-400" />
                                </div>
                                <p className="text-2xl font-display font-bold text-slate-800 leading-relaxed mb-8">
                                    {AFFIRMATIONS[affIdx]}
                                </p>
                                <div className="flex items-center justify-center gap-4">
                                    <button onClick={prevAff}
                                        className="w-10 h-10 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 transition-colors">
                                        <ChevronLeft size={18} />
                                    </button>
                                    <span className="text-xs font-mono text-slate-400">{affIdx + 1} / {AFFIRMATIONS.length}</span>
                                    <button onClick={nextAff}
                                        className="w-10 h-10 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 transition-colors">
                                        <ChevronLeft size={18} className="rotate-180" />
                                    </button>
                                </div>
                            </div>
                            <div className="absolute -bottom-6 -right-6 text-8xl text-indigo-100 font-serif opacity-50 select-none rotate-180">"</div>
                        </div>

                        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-xl w-full">
                            {[...Array(3)].map((_, i) => {
                                const idx = (affIdx + i + 1) % AFFIRMATIONS.length;
                                return (
                                    <button key={i} onClick={() => setAffIdx(idx)}
                                        className="bg-white/60 border border-slate-200 rounded-2xl p-4 text-left hover:bg-white hover:border-indigo-100 hover:shadow-md transition-all group">
                                        <Heart size={14} className="text-rose-300 mb-2 group-hover:text-rose-500 transition-colors" />
                                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 font-medium">{AFFIRMATIONS[idx]}</p>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* ── Tab: Grounding ── */}
                {tab === 'grounding' && (
                    <div className="max-w-xl mx-auto animate-fade-in py-8">
                        <div className="text-center mb-8">
                            <h2 className="text-lg font-bold text-slate-900">Teknik 5-4-3-2-1</h2>
                            <p className="text-sm text-slate-500 mt-1">Kembali tapak bumi saat pikiran melayang.</p>
                        </div>

                        {!groundDone ? (
                            <>
                                {/* Progress */}
                                <div className="flex gap-2 mb-8 justify-center">
                                    {GROUNDING_STEPS.map((s, i) => (
                                        <div key={i} className={`h-2 rounded-full transition-all duration-500 ${i < groundStep ? 'bg-emerald-400 w-10' : i === groundStep ? 'bg-indigo-500 w-12' : 'bg-slate-200 w-4'}`} />
                                    ))}
                                </div>

                                {/* Current step */}
                                <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl shadow-slate-200/50 p-8 sm:p-12 text-center transition-all">
                                    <div className="text-6xl mb-6 transform transition-transform hover:scale-110 duration-300 inline-block">{GROUNDING_STEPS[groundStep].icon}</div>
                                    <p className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-3">
                                        Langkah {groundStep + 1}
                                    </p>
                                    <h3 className="text-3xl sm:text-4xl font-black text-slate-900 mb-4">
                                        {GROUNDING_STEPS[groundStep].count} Hal <span className="text-indigo-600">{GROUNDING_STEPS[groundStep].sense}</span>
                                    </h3>
                                    <p className="text-base text-slate-600 leading-relaxed mb-8 max-w-sm mx-auto">
                                        {GROUNDING_STEPS[groundStep].desc}
                                    </p>
                                    <button onClick={() => {
                                        if (groundStep < GROUNDING_STEPS.length - 1) setGroundStep(s => s + 1);
                                        else setGroundDone(true);
                                    }} className="px-10 py-3.5 rounded-full bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-600/20 transition-all transform hover:-translate-y-0.5">
                                        {groundStep < GROUNDING_STEPS.length - 1 ? 'Lanjut' : 'Selesai'}
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="bg-emerald-50 rounded-[2.5rem] border border-emerald-200 p-12 text-center animate-fade-in">
                                <div className="text-6xl mb-4 animate-bounce">🌿</div>
                                <h3 className="text-2xl font-black text-emerald-800 mb-2">Kamu Aman Sekaran</h3>
                                <p className="text-emerald-700 mb-8 max-w-sm mx-auto leading-relaxed">
                                    Tarik napas panjang... dan hembuskan.
                                    Kamu sudah berhasil menguasai kembali fokusmu.
                                </p>
                                <button onClick={() => { setGroundStep(0); setGroundDone(false); }}
                                    className="px-8 py-3 rounded-full bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 transition-colors flex items-center gap-2 mx-auto shadow-lg shadow-emerald-600/20">
                                    <RefreshCcw size={16} /> Ulangi Latihan
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
};

export default Tenang;
