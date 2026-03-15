import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Plus, Zap, History, Trophy, Flame, Trash2 } from 'lucide-react';
import { useGlowly } from '../context/GlowlyContext';

// ── Daily XP log storage ──────────────────────────────────────────────────────
const XP_LOG_KEY = 'glowly_skill_xp_log';

const loadXpLog = () => {
    try { return JSON.parse(localStorage.getItem(XP_LOG_KEY) || '[]'); } catch { return []; }
};

const appendXpLog = (skillName, amount, newLevel, leveledUp) => {
    const log = loadXpLog();
    const entry = {
        id: Date.now(),
        date: new Date().toISOString(),
        skillName,
        amount,
        newLevel,
        leveledUp,
    };
    const updated = [entry, ...log].slice(0, 100); // keep last 100 entries
    localStorage.setItem(XP_LOG_KEY, JSON.stringify(updated));
    return updated;
};

// ── Helpers ───────────────────────────────────────────────────────────────────
const SKILL_COLORS = [
    'bg-indigo-500', 'bg-emerald-500', 'bg-amber-500',
    'bg-pink-500', 'bg-cyan-500', 'bg-violet-500',
];

const LEVEL_TITLES = [
    '', 'Pemula', 'Belajar', 'Berkembang', 'Mahir', 'Ahli',
    'Pakar', 'Master', 'Grandmaster', 'Legend', 'Dewa',
];

const getLevelTitle = (level) => LEVEL_TITLES[Math.min(level, LEVEL_TITLES.length - 1)] || `Lv ${level}`;

const AddSkillModal = ({ onAdd, onClose }) => {
    const [name, setName] = useState('');
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name.trim()) return;
        onAdd(name.trim());
        onClose();
    };
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 w-full max-w-sm mx-4">
                <h3 className="font-black text-slate-900 mb-4">⚡ Tambah Skill Baru</h3>
                <form onSubmit={handleSubmit} className="space-y-3">
                    <input autoFocus value={name} onChange={e => setName(e.target.value)}
                        placeholder="Misal: Masak, Bahasa Inggris, Coding…"
                        className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-4 focus:ring-indigo-100" />
                    <div className="flex gap-2">
                        <button type="button" onClick={onClose}
                            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50">
                            Batal
                        </button>
                        <button type="submit"
                            className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700">
                            Tambah
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const Skill = () => {
    const navigate = useNavigate();
    const { skills, addSkill, addSkillXp, deleteSkill, addToast } = useGlowly();
    const [showModal, setShowModal] = useState(false);
    const [showLog, setShowLog] = useState(false);
    const [xpLog, setXpLog] = useState([]);

    useEffect(() => {
        setXpLog(loadXpLog());
    }, []);

    const handleAddSkill = (name) => {
        addSkill(name);
    };

    const handleXp = (skill, amount) => {
        addSkillXp(skill.id, amount);
        const willLevelUp = (skill.xp + amount) >= skill.maxXp;
        const newLevel = willLevelUp ? skill.level + 1 : skill.level;
        const updated = appendXpLog(skill.name, amount, newLevel, willLevelUp);
        setXpLog(updated);
    };

    // Today's total XP
    const todayStr = new Date().toISOString().slice(0, 10);
    const todayXp = xpLog.filter(e => e.date.startsWith(todayStr)).reduce((s, e) => s + e.amount, 0);
    const todayStreak = (() => {
        const days = new Set(xpLog.map(e => e.date.slice(0, 10)));
        let streak = 0;
        const d = new Date();
        while (days.has(d.toISOString().slice(0, 10))) {
            streak++;
            d.setDate(d.getDate() - 1);
        }
        return streak;
    })();

    return (
        <section className="animate-fade-in space-y-6">
            {showModal && <AddSkillModal onAdd={handleAddSkill} onClose={() => setShowModal(false)} />}

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-display font-bold text-slate-900">⚡ Skill Kamu</h1>
                    <p className="text-slate-500">Upgrade diri pelan-pelan. Kayak main RPG.</p>
                </div>
                <div className="flex gap-2 flex-wrap">
                    <button onClick={() => navigate('/app/home')}
                        className="btn btn-ghost border border-slate-200 text-sm hidden sm:flex">
                        <ChevronLeft size={16} className="mr-1" /> Kembali
                    </button>
                    <button onClick={() => setShowLog(l => !l)}
                        className={`btn border border-slate-200 text-sm flex items-center gap-2 ${showLog ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>
                        <History size={16} /> Log Aktivitas
                    </button>
                    <button onClick={() => setShowModal(true)}
                        className="btn bg-slate-900 text-white hover:bg-slate-800 text-sm flex items-center gap-2 shadow-lg shadow-slate-900/20">
                        <Plus size={16} /> Skill Baru
                    </button>
                </div>
            </div>

            {/* Stats bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="card p-4 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-bold text-amber-500 uppercase tracking-widest mb-1">XP Hari Ini</p>
                        <p className="text-2xl font-display font-black text-slate-900">{todayXp}</p>
                    </div>
                    <div className="p-3 bg-amber-50 rounded-xl text-amber-500">
                        <Zap size={24} fill="currentColor" />
                    </div>
                </div>
                <div className="card p-4 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-bold text-rose-500 uppercase tracking-widest mb-1">Hari Beruntun</p>
                        <p className="text-2xl font-display font-black text-slate-900">{todayStreak}</p>
                    </div>
                    <div className="p-3 bg-rose-50 rounded-xl text-rose-500">
                        <Flame size={24} fill="currentColor" />
                    </div>
                </div>
                <div className="card p-4 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-1">Total Level</p>
                        <p className="text-2xl font-display font-black text-slate-900">{skills.reduce((s, sk) => s + sk.level, 0)}</p>
                    </div>
                    <div className="p-3 bg-indigo-50 rounded-xl text-indigo-500">
                        <Trophy size={24} fill="currentColor" />
                    </div>
                </div>
            </div>

            <div className="grid lg:grid-cols-[1fr_320px] gap-6 items-start">
                {/* Skill Cards */}
                <div className="grid sm:grid-cols-2 gap-4 content-start">
                    {skills?.map((skill, idx) => (
                        <div key={skill.id}
                            className="card p-5 hover:border-indigo-200 hover:shadow-md transition-all group relative flex flex-col gap-4">

                            {/* Delete button */}
                            <button
                                onClick={() => {
                                    if (window.confirm(`Hapus skill "${skill.name}"? Data XP dan level akan hilang.`)) {
                                        deleteSkill(skill.id);
                                    }
                                }}
                                title="Hapus skill"
                                className="absolute top-3 right-3 p-2 rounded-lg text-slate-300 hover:bg-rose-50 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-all z-10">
                                <Trash2 size={14} />
                            </button>

                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-bold text-slate-900 text-lg">{skill.name}</h3>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md tracking-wide">LVL {skill.level}</span>
                                        <span className="text-xs font-medium text-slate-400">{getLevelTitle(skill.level)}</span>
                                    </div>
                                </div>
                                <div className={`w-8 h-8 rounded-lg ${skill.color || SKILL_COLORS[idx % SKILL_COLORS.length]} opacity-20`} />
                            </div>

                            {/* XP Bar */}
                            <div>
                                <div className="flex justify-between text-[11px] font-medium text-slate-400 mb-1.5">
                                    <span>{skill.xp} <span className="text-slate-300">/ {skill.maxXp} XP</span></span>
                                    <span>{Math.round((skill.xp / skill.maxXp) * 100)}%</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                                    <div className={`h-full ${skill.color || SKILL_COLORS[idx % SKILL_COLORS.length]} transition-all duration-700 ease-out rounded-full`}
                                        style={{ width: `${Math.min((skill.xp / skill.maxXp) * 100, 100)}%` }} />
                                </div>
                            </div>

                            {/* XP Buttons */}
                            <div className="grid grid-cols-3 gap-2 mt-auto pt-2 border-t border-slate-50">
                                <button onClick={() => handleXp(skill, 10)}
                                    className="py-2 rounded-lg border border-slate-200 hover:bg-amber-50 hover:border-amber-200 hover:text-amber-700 text-xs font-bold text-slate-600 transition-colors flex items-center justify-center gap-1">
                                    <Zap size={12} className="text-amber-400 fill-amber-400" /> +10
                                </button>
                                <button onClick={() => handleXp(skill, 25)}
                                    className="py-2 rounded-lg border border-slate-200 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700 text-xs font-bold text-slate-600 transition-colors flex items-center justify-center gap-1">
                                    <Zap size={12} className="text-indigo-400 fill-indigo-400" /> +25
                                </button>
                                <button onClick={() => handleXp(skill, 50)}
                                    className="py-2 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-700 transition-colors flex items-center justify-center gap-1 shadow-sm">
                                    <Trophy size={12} /> +50
                                </button>
                            </div>
                        </div>
                    ))}

                    {/* Add new card */}
                    <button onClick={() => setShowModal(true)}
                        className="rounded-2xl border-2 border-dashed border-slate-200 bg-transparent p-4 flex flex-col items-center justify-center gap-3 text-slate-400 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all min-h-[180px] group">
                        <div className="p-3 rounded-full bg-slate-50 group-hover:bg-indigo-100 transition-colors">
                            <Plus size={24} />
                        </div>
                        <span className="font-bold text-xs">Tambah Skill Baru</span>
                    </button>
                </div>

                {/* Activity Log */}
                {(showLog || true) && (
                    <div className="card p-5 max-h-[600px] overflow-auto sticky top-6">
                        <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
                            <History size={16} className="text-slate-400" />
                            <p className="font-bold text-slate-900 text-sm">Aktivitas Terkini</p>
                        </div>

                        {xpLog.length === 0 ? (
                            <div className="text-center py-8">
                                <p className="text-xs text-slate-400 italic">Belum ada aktivitas.</p>
                            </div>
                        ) : (
                            <div className="space-y-3 pr-1">
                                {xpLog.map(entry => (
                                    <div key={entry.id}
                                        className={`rounded-xl border px-3 py-2.5 flex items-center justify-between transition-colors ${entry.leveledUp ? 'bg-amber-50 border-amber-100' : 'bg-white border-slate-100 hover:border-slate-200'}`}>
                                        <div>
                                            <p className="text-xs font-bold text-slate-800 flex items-center gap-1">
                                                {entry.leveledUp && '🎉 '}{entry.skillName}
                                            </p>
                                            <p className="text-[10px] text-slate-400 mt-0.5">
                                                {entry.leveledUp ? `Naik Level → Lv ${entry.newLevel}` : `Progress ke Lv ${entry.newLevel}`}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs font-black text-amber-500">+{entry.amount}</p>
                                            <p className="text-[10px] text-slate-300">
                                                {new Date(entry.date).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
};

export default Skill;
