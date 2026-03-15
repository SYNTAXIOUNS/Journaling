import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, RotateCcw, ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import { useGlowly } from '../context/GlowlyContext';

const HomeV3 = () => {
    const navigate = useNavigate();
    const { user, moods, journals } = useGlowly();

    // Derived State
    const currentMood = moods[0]; // Newest mood
    const journalCount = journals.length;

    const [affirmation, setAffirmation] = useState("Kamu nggak malas. Kamu cuma capek.");
    const [todos, setTodos] = useState([]);
    const [challenges, setChallenges] = useState([]);

    useEffect(() => {
        const defaultTodos = [
            { id: 1, text: "Tulis 1 kalimat curhat", done: false },
            { id: 2, text: "Cek perasaan (mood)", done: false },
        ];
        const savedTodos = JSON.parse(localStorage.getItem('glowly_todos') || JSON.stringify(defaultTodos));
        setTodos(savedTodos);
        refreshChallenges();
    }, []);

    const refreshChallenges = () => {
        const pool = [
            { title: "Rapihin meja 2 menit", desc: "Biar otak ikut rapi." },
            { title: "Minum air dulu", desc: "Kadang kita cuma dehidrasi." },
            { title: "Jalan 10 menit", desc: "Biar pikiran turun volumenya." },
            { title: "No scroll 30 menit", desc: "Kasih ruang buat napas." },
        ];
        setChallenges(pool.sort(() => 0.5 - Math.random()).slice(0, 4));
    };

    const toggleTodo = (id) => {
        const newTodos = todos.map(t => t.id === id ? { ...t, done: !t.done } : t);
        setTodos(newTodos);
        localStorage.setItem('glowly_todos', JSON.stringify(newTodos));
    };

    const addTodo = () => {
        const text = prompt("Tambah to-do kecil:");
        if (!text) return;
        const newTodos = [{ id: Date.now(), text, done: false }, ...todos];
        setTodos(newTodos);
        localStorage.setItem('glowly_todos', JSON.stringify(newTodos));
    };

    const randomAffirmation = () => {
        const affirmations = [
            "Istirahat itu produktif.",
            "Satu hal kecil tetaplah satu langkah.",
            "Perasaan kamu valid, apapun itu.",
            "Nggak harus sempurna, yang penting jalan."
        ];
        setAffirmation(affirmations[Math.floor(Math.random() * affirmations.length)]);
    };

    return (
        <section className="animate-fade-in space-y-8">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl lg:text-4xl font-display font-bold text-slate-900 tracking-tight">
                        Hai, <span className="text-indigo-600">{user?.displayName?.split(' ')[0] || 'Teman'}</span> 👋
                    </h1>
                    <p className="mt-2 text-slate-500 max-w-lg text-lg">
                        Siap untuk tumbuh pelan-pelan hari ini?
                    </p>
                </div>

                <div className="flex gap-2">
                    <button onClick={() => navigate('/app/curhat')} className="btn btn-primary px-6">
                        Tulis Curhat
                    </button>
                    <button onClick={() => navigate('/app/mood')} className="btn btn-secondary">
                        Cek Mood
                    </button>
                </div>
            </div>

            {/* Main Stats Grid - 3 Columns */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* Mood Card */}
                <div className="card p-6 flex flex-col justify-between group cursor-pointer" onClick={() => navigate('/app/mood')}>
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Mood Terakhir</span>
                            <ArrowRight size={16} className="text-slate-300 group-hover:text-indigo-500 transition-colors" />
                        </div>
                        {currentMood ? (
                            <>
                                <p className="text-3xl font-display font-bold text-slate-900 mb-1">{currentMood.mood}</p>
                                <p className="text-sm text-slate-500 line-clamp-2">{currentMood.note || 'Tanpa catatan'}</p>
                            </>
                        ) : (
                            <p className="text-xl font-medium text-slate-400 py-2">Belum ada data</p>
                        )}
                    </div>
                </div>

                {/* Journal Card */}
                <div className="card p-6 flex flex-col justify-between group cursor-pointer" onClick={() => navigate('/app/curhat')}>
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Jurnal</span>
                            <ArrowRight size={16} className="text-slate-300 group-hover:text-indigo-500 transition-colors" />
                        </div>
                        <p className="text-3xl font-display font-bold text-slate-900 mb-1">{journalCount}</p>
                        <p className="text-sm text-slate-500">Cerita tersimpan</p>
                    </div>
                </div>

                {/* Affirmation Card (Special Style) */}
                <div className="card bg-gradient-to-br from-indigo-600 to-purple-700 text-white border-none p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10">
                        <Zap size={100} />
                    </div>
                    <div className="relative z-10 h-full flex flex-col justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-200">Quote Hari Ini</span>
                        <p className="text-xl font-display font-medium leading-relaxed my-4">"{affirmation}"</p>
                        <button onClick={(e) => { e.stopPropagation(); randomAffirmation(); }} className="self-start text-xs font-bold bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-2">
                            <RotateCcw size={12} /> Acak
                        </button>
                    </div>
                </div>
            </div>

            {/* Dashboard Lower Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                {/* Todo List */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="font-display font-bold text-xl text-slate-900">🎯 Fokus Kecil</h3>
                        <button onClick={addTodo} className="text-sm font-medium text-indigo-600 hover:text-indigo-700 px-3 py-1 rounded-lg hover:bg-indigo-50 transition-colors">+ Tambah</button>
                    </div>
                    <div className="space-y-3">
                        {todos.map(t => (
                            <div
                                key={t.id}
                                onClick={() => toggleTodo(t.id)}
                                className={`group p-4 rounded-xl border transition-all cursor-pointer flex items-center gap-4 ${t.done
                                        ? 'bg-slate-50 border-slate-100'
                                        : 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-sm'
                                    }`}
                            >
                                <div className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${t.done
                                        ? 'border-emerald-500 bg-emerald-500 text-white'
                                        : 'border-slate-300 text-transparent group-hover:border-indigo-400'
                                    }`}>
                                    <CheckCircle2 size={14} fill="currentColor" className={t.done ? 'opacity-100' : 'opacity-0'} />
                                </div>
                                <span className={`flex-1 font-medium transition-colors ${t.done ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                                    {t.text}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Challenges */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="font-display font-bold text-xl text-slate-900">⚡ Tantangan Mini</h3>
                        <button onClick={refreshChallenges} className="text-sm font-medium text-slate-500 hover:text-slate-700 p-2 hover:bg-slate-100 rounded-lg transition-colors"><RotateCcw size={16} /></button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {challenges.map((c, i) => (
                            <div key={i} className="card p-5 hover:-translate-y-1 hover:shadow-lg transition-all cursor-pointer group">
                                <p className="font-display font-bold text-slate-900 group-hover:text-indigo-600 transition-colors mb-2">{c.title}</p>
                                <p className="text-sm text-slate-500 leading-snug">{c.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HomeV3;
