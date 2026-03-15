import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ChevronLeft, Plus, Trash2, CheckCircle2, Circle, Loader2,
    ChevronDown, ChevronRight, Sparkles, Target, X, ArrowRight, ArrowLeft,
    Trophy, Star, RotateCcw, TrendingUp
} from 'lucide-react';
import { useGlowly } from '../context/GlowlyContext';

/* ── Theme config ─────────────────────────────────────────────────────── */
const THEMES = {
    coding:    { label: 'Coding',    emoji: '💻', light: 'bg-blue-50   text-blue-700   ring-1 ring-blue-200'   },
    belajar:   { label: 'Belajar',   emoji: '📚', light: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200' },
    personal:  { label: 'Personal',  emoji: '🧘', light: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' },
    kesehatan: { label: 'Kesehatan', emoji: '❤️', light: 'bg-rose-50   text-rose-700   ring-1 ring-rose-200'   },
    keuangan:  { label: 'Keuangan',  emoji: '💰', light: 'bg-amber-50  text-amber-700  ring-1 ring-amber-200'  },
    general:   { label: 'Umum',      emoji: '📌', light: 'bg-slate-50  text-slate-600  ring-1 ring-slate-200'  },
};

const COLUMNS = [
    { status: 'todo',  label: 'Rencana',    emoji: '📋', accentBorder: 'border-t-slate-400',   badge: 'bg-slate-200 text-slate-700'   },
    { status: 'doing', label: 'Lagi Jalan', emoji: '🔥', accentBorder: 'border-t-amber-400',   badge: 'bg-amber-200 text-amber-800'   },
    { status: 'done',  label: 'Selesai',    emoji: '✅', accentBorder: 'border-t-emerald-400', badge: 'bg-emerald-200 text-emerald-800' },
];

const STATUS_ORDER = ['todo', 'doing', 'done'];

/* ── Subtask progress mini-bar ────────────────────────────────────────── */
const SubtaskBar = ({ subtasks }) => {
    if (!subtasks?.length) return null;
    const done = subtasks.filter(s => s.done).length;
    const pct = Math.round((done / subtasks.length) * 100);
    return (
        <div className="flex items-center gap-2 mt-2">
            <div className="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-500 ${pct === 100 ? 'bg-emerald-500' : 'bg-indigo-400'}`}
                    style={{ width: `${pct}%` }} />
            </div>
            <span className="text-[10px] font-bold text-slate-400 tabular-nums">{done}/{subtasks.length}</span>
        </div>
    );
};

/* ── Task Card ────────────────────────────────────────────────────────── */
const TaskCard = ({ task, col, updateCareerTask, updateCareerTaskData, deleteCareerTask }) => {
    const [expanded, setExpanded] = useState(false);
    const [newSub, setNewSub] = useState('');
    const [saving, setSaving] = useState(false);
    const subInputRef = useRef(null);

    const theme = THEMES[task.theme] || THEMES.general;
    const subtasks = task.subtasks || [];
    const colIdx = STATUS_ORDER.indexOf(col.status);
    const isDone = col.status === 'done';

    const addSubtask = () => {
        if (!newSub.trim()) return;
        const sub = { id: Date.now().toString(), text: newSub.trim(), done: false };
        updateCareerTaskData(task.id, { subtasks: [...subtasks, sub] });
        setNewSub('');
    };

    const toggleSubtask = (id) => {
        const updated = subtasks.map(s => s.id === id ? { ...s, done: !s.done } : s);
        updateCareerTaskData(task.id, { subtasks: updated });
    };

    const deleteSubtask = (id) => {
        updateCareerTaskData(task.id, { subtasks: subtasks.filter(s => s.id !== id) });
    };

    const handleExpand = () => {
        setExpanded(v => !v);
        if (!expanded) setTimeout(() => subInputRef.current?.focus(), 150);
    };

    const saveAsAchievement = async () => {
        setSaving(true);
        await updateCareerTaskData(task.id, {
            achieved: true,
            achievedDate: new Date().toISOString(),
        });
        setSaving(false);
    };

    return (
        <div className={`bg-white rounded-2xl border shadow-sm transition-all duration-200 overflow-hidden
            ${isDone ? 'border-emerald-100' : 'border-slate-100 hover:border-indigo-100 hover:shadow-md'}`}>

            {/* Card Body */}
            <div className="p-4">
                <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full mb-2 ${theme.light}`}>
                    {theme.emoji} {theme.label}
                </span>
                <p className={`text-sm font-semibold leading-snug ${isDone ? 'text-slate-500' : 'text-slate-800'}`}>
                    {task.text}
                </p>
                <SubtaskBar subtasks={subtasks} />
            </div>

            {/* ── Action bar ── */}
            <div className="flex items-center gap-1 px-3 pb-3 flex-wrap">
                {/* Move back */}
                {colIdx > 0 && (
                    <button onClick={() => updateCareerTask(task.id, STATUS_ORDER[colIdx - 1])}
                        title={`Kembali ke ${COLUMNS[colIdx - 1].label}`}
                        className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-slate-700 bg-slate-50 hover:bg-slate-100 px-2.5 py-1.5 rounded-lg transition-all">
                        <ArrowLeft size={11} /> {COLUMNS[colIdx - 1].label}
                    </button>
                )}

                {/* Sub-tasks toggle */}
                <button onClick={handleExpand}
                    className={`flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg transition-all
                        ${expanded ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:text-slate-700 bg-slate-50 hover:bg-slate-100'}`}>
                    {expanded ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
                    Ceklis {subtasks.length > 0 && `(${subtasks.filter(s => s.done).length}/${subtasks.length})`}
                </button>

                <div className="flex-1" />

                {/* Move forward OR Save Achievement */}
                {isDone ? (
                    <button onClick={saveAsAchievement} disabled={saving}
                        className="flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-500 text-white shadow-sm shadow-amber-400/30 transition-all disabled:opacity-60">
                        {saving ? <Loader2 size={11} className="animate-spin" /> : <Trophy size={11} />}
                        Simpan Pencapaian
                    </button>
                ) : (
                    colIdx < STATUS_ORDER.length - 1 && (
                        <button onClick={() => updateCareerTask(task.id, STATUS_ORDER[colIdx + 1])}
                            title={`Pindah ke ${COLUMNS[colIdx + 1].label}`}
                            className={`flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg transition-all
                                ${colIdx === 0
                                    ? 'text-amber-600 bg-amber-50 hover:bg-amber-100'
                                    : 'text-emerald-600 bg-emerald-50 hover:bg-emerald-100'
                                }`}>
                            {COLUMNS[colIdx + 1].label} <ArrowRight size={11} />
                        </button>
                    )
                )}

                {/* Delete */}
                <button onClick={() => { if (confirm('Hapus langkah ini?')) deleteCareerTask(task.id); }}
                    className="p-1.5 rounded-lg text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-all ml-0.5">
                    <Trash2 size={12} />
                </button>
            </div>

            {/* ── Sub-task Panel ── */}
            {expanded && (
                <div className="border-t border-slate-50 px-4 pt-3 pb-4 space-y-2 animate-fade-in">
                    {subtasks.length === 0 && (
                        <p className="text-xs text-slate-300 text-center py-2">Belum ada ceklis. Tambahin dulu!</p>
                    )}
                    {subtasks.map(sub => (
                        <div key={sub.id} className="flex items-center gap-2 group/sub">
                            <button onClick={() => toggleSubtask(sub.id)} className="shrink-0">
                                {sub.done
                                    ? <CheckCircle2 size={15} className="text-emerald-500" />
                                    : <Circle size={15} className="text-slate-300 hover:text-indigo-400 transition-colors" />}
                            </button>
                            <span className={`text-xs flex-1 ${sub.done ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                                {sub.text}
                            </span>
                            <button onClick={() => deleteSubtask(sub.id)}
                                className="shrink-0 p-0.5 text-slate-200 hover:text-rose-500 opacity-0 group-hover/sub:opacity-100 transition-all">
                                <X size={10} />
                            </button>
                        </div>
                    ))}
                    {!isDone && (
                        <div className="flex gap-1.5 pt-1">
                            <input ref={subInputRef} value={newSub} onChange={e => setNewSub(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && addSubtask()}
                                placeholder="Tambahin ceklis kecil..."
                                className="flex-1 text-xs px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-300 focus:border-indigo-300 placeholder:text-slate-300 transition-all" />
                            <button onClick={addSubtask} disabled={!newSub.trim()}
                                className="px-2 py-1.5 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 disabled:opacity-30 transition-colors">
                                <Plus size={12} />
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

/* ── Achievement Card ─────────────────────────────────────────────────── */
const AchievementCard = ({ task, updateCareerTaskData, deleteCareerTask }) => {
    const theme = THEMES[task.theme] || THEMES.general;
    const subtasks = task.subtasks || [];
    const doneCount = subtasks.filter(s => s.done).length;
    const achievedDate = task.achievedDate
        ? new Date(task.achievedDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
        : '—';

    return (
        <div className="relative bg-gradient-to-br from-amber-50 to-yellow-50 border border-amber-100 rounded-2xl p-4 shadow-sm overflow-hidden group">
            {/* Glow accent */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-200/20 rounded-full blur-2xl pointer-events-none" />

            <div className="relative">
                <div className="flex items-start justify-between gap-2 mb-2">
                    <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${theme.light}`}>
                        {theme.emoji} {theme.label}
                    </span>
                    <div className="flex items-center gap-1">
                        <Star size={10} className="text-amber-400" fill="currentColor" />
                        <span className="text-[10px] font-bold text-amber-500">{achievedDate}</span>
                    </div>
                </div>

                <p className="text-sm font-bold text-slate-800 leading-snug mb-2">{task.text}</p>

                {subtasks.length > 0 && (
                    <p className="text-[11px] text-slate-500 mb-3">
                        ✅ {doneCount}/{subtasks.length} sub-tugas selesai
                    </p>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => updateCareerTaskData(task.id, { achieved: false, achievedDate: null })}
                        className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 bg-white hover:bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200 transition-all">
                        <RotateCcw size={10} /> Kembalikan
                    </button>
                    <button onClick={() => { if (confirm('Hapus pencapaian ini?')) deleteCareerTask(task.id); }}
                        className="flex items-center gap-1 text-[11px] font-semibold text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 rounded-lg transition-all">
                        <Trash2 size={10} /> Hapus
                    </button>
                </div>
            </div>
        </div>
    );
};

/* ── Main Page ────────────────────────────────────────────────────────── */
const Career = () => {
    const navigate = useNavigate();
    const { careerTasks, addCareerTask, updateCareerTask, updateCareerTaskData, deleteCareerTask } = useGlowly();
    const [newTask, setNewTask] = useState('');
    const [selectedTheme, setSelectedTheme] = useState('general');
    const [adding, setAdding] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [showAchievements, setShowAchievements] = useState(true);

    // Split tasks: achievements vs active kanban
    const activeTasks = careerTasks?.filter(t => !t.achieved) || [];
    const achievements = careerTasks?.filter(t => t.achieved) || [];

    const total = activeTasks.length;
    const done = activeTasks.filter(t => t.status === 'done').length;
    const doing = activeTasks.filter(t => t.status === 'doing').length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;

    useEffect(() => {
        const handler = (e) => { if (e.key === 'Escape') setShowForm(false); };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, []);

    const handleAdd = async () => {
        if (!newTask.trim()) return;
        setAdding(true);
        await addCareerTask(newTask.trim(), selectedTheme);
        setNewTask('');
        setSelectedTheme('general');
        setAdding(false);
        setShowForm(false);
    };

    return (
        <section className="animate-fade-in flex flex-col gap-5">

            {/* ── Header ── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <div className="p-1.5 bg-indigo-50 rounded-xl">
                            <Target size={16} className="text-indigo-500" />
                        </div>
                        <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest">Kanban Board</span>
                    </div>
                    <h1 className="text-2xl font-display font-bold text-slate-900">Peta Masa Depan</h1>
                    <p className="text-slate-500 text-sm mt-0.5">Pecah mimpi besar jadi langkah kecil. Lacak & rayakan progresnya.</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => setShowForm(v => !v)}
                        className={`btn flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold shadow-lg transition-all
                            ${showForm ? 'bg-slate-200 text-slate-600 shadow-none' : 'bg-slate-900 text-white shadow-slate-900/20 hover:bg-slate-800'}`}>
                        <Plus size={16} />
                        <span className="hidden sm:inline">Langkah Baru</span>
                    </button>
                    <button onClick={() => navigate('/app/home')}
                        className="btn btn-ghost border border-slate-200 text-sm hidden sm:flex items-center gap-1.5 px-3 py-2.5 rounded-xl">
                        <ChevronLeft size={14} /> Kembali
                    </button>
                </div>
            </div>

            {/* ── Add Task Form ── */}
            {showForm && (
                <div className="card p-5 animate-fade-in border-indigo-100">
                    <div className="flex items-center justify-between mb-3">
                        <p className="font-bold text-slate-800 text-sm">Tambah Langkah Baru</p>
                        <button onClick={() => setShowForm(false)} className="p-1 text-slate-300 hover:text-slate-600 transition-colors">
                            <X size={16} />
                        </button>
                    </div>
                    <div className="space-y-3">
                        <input value={newTask} onChange={e => setNewTask(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleAdd()}
                            placeholder="Misal: Belajar React, Daftar magang, Buat portofolio..."
                            className="input-modern bg-slate-50" autoFocus />
                        <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Kategori</p>
                            <div className="flex flex-wrap gap-1.5">
                                {Object.entries(THEMES).map(([key, t]) => (
                                    <button key={key} onClick={() => setSelectedTheme(key)}
                                        className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-all
                                            ${selectedTheme === key ? `${t.light} scale-[1.03]` : 'bg-slate-50 text-slate-500 hover:bg-white hover:ring-1 hover:ring-slate-200'}`}>
                                        {t.emoji} {t.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="flex justify-end gap-2">
                            <button onClick={() => setShowForm(false)}
                                className="px-4 py-2 text-sm text-slate-500 hover:bg-slate-100 rounded-xl transition-colors">Batal</button>
                            <button onClick={handleAdd} disabled={adding || !newTask.trim()}
                                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 disabled:opacity-40 shadow-lg shadow-indigo-500/20 transition-all">
                                {adding ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Tambah
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Stats ── */}
            <div className="grid grid-cols-4 gap-3">
                <div className="card p-3.5">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Rencana</p>
                    <p className="text-2xl font-black text-slate-700">{total - doing - done}</p>
                </div>
                <div className="card p-3.5">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Jalan</p>
                    <p className="text-2xl font-black text-amber-500">{doing}</p>
                </div>
                <div className="card p-3.5">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Selesai</p>
                    <p className="text-2xl font-black text-emerald-500">{done}</p>
                </div>
                <div className="card p-3.5">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Progress</p>
                    <p className="text-2xl font-black text-indigo-600">{pct}%</p>
                    <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden mt-1.5">
                        <div className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-700"
                            style={{ width: `${pct}%` }} />
                    </div>
                </div>
            </div>

            {/* ── Kanban Columns ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {COLUMNS.map(col => {
                    const tasks = activeTasks.filter(t => t.status === col.status);
                    return (
                        <div key={col.status}
                            className={`rounded-2xl border border-slate-100 border-t-[3px] ${col.accentBorder} flex flex-col min-h-[200px] bg-slate-50/60`}>
                            <div className="flex items-center justify-between px-4 pt-4 pb-3">
                                <div className="flex items-center gap-2">
                                    <span className="text-base">{col.emoji}</span>
                                    <h3 className="font-bold text-sm text-slate-700">{col.label}</h3>
                                </div>
                                <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${col.badge}`}>
                                    {tasks.length}
                                </span>
                            </div>
                            <div className="px-3 pb-4 space-y-3 flex-1">
                                {tasks.map(t => (
                                    <TaskCard key={t.id} task={t} col={col}
                                        updateCareerTask={updateCareerTask}
                                        updateCareerTaskData={updateCareerTaskData}
                                        deleteCareerTask={deleteCareerTask} />
                                ))}
                                {tasks.length === 0 && (
                                    <div className="flex flex-col items-center justify-center py-10 border-2 border-dashed border-slate-100 rounded-xl text-slate-300">
                                        <Sparkles size={18} className="mb-2 opacity-50" />
                                        <p className="text-xs font-medium text-center">
                                            {col.status === 'todo' ? 'Tambahin rencana pertama!' :
                                                col.status === 'doing' ? 'Belum ada yang dikerjakan' :
                                                    'Selesaikan lalu simpan sebagai pencapaian!'}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* ── Achievements Section ── */}
            <div className="border-t border-slate-100 pt-5">
                <button onClick={() => setShowAchievements(v => !v)}
                    className="w-full flex items-center justify-between group mb-4">
                    <div className="flex items-center gap-2.5">
                        <div className="p-1.5 bg-amber-50 rounded-xl">
                            <Trophy size={16} className="text-amber-500" />
                        </div>
                        <div className="text-left">
                            <h2 className="font-bold text-slate-900 text-base">Hall of Achievements</h2>
                            <p className="text-xs text-slate-400">Yang udah berhasil kamu lakukan 🎉</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-bold bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full">
                            {achievements.length} pencapaian
                        </span>
                        {showAchievements ? <ChevronDown size={16} className="text-slate-400" /> : <ChevronRight size={16} className="text-slate-400" />}
                    </div>
                </button>

                {showAchievements && (
                    <div className="animate-fade-in">
                        {achievements.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-amber-100 rounded-2xl bg-amber-50/30 text-slate-400">
                                <Trophy size={28} className="text-amber-300 mb-3" />
                                <p className="text-sm font-semibold text-center">Belum ada pencapaian tersimpan.</p>
                                <p className="text-xs text-slate-400 mt-1 text-center">
                                    Selesaikan tugas di Kanban, lalu klik <strong>"Simpan Pencapaian"</strong> 🏆
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {achievements.map(t => (
                                    <AchievementCard key={t.id} task={t}
                                        updateCareerTaskData={updateCareerTaskData}
                                        deleteCareerTask={deleteCareerTask} />
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

        </section>
    );
};

export default Career;
