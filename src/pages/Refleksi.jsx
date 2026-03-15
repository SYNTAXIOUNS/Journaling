import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ChevronLeft, BookOpen, Smile, Zap, Target, TrendingUp,
    Calendar, Award, Flame, BarChart2
} from 'lucide-react';
import {
    AreaChart, Area, BarChart, Bar, RadarChart, Radar, PolarGrid,
    PolarAngleAxis, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend
} from 'recharts';
import { useGlowly } from '../context/GlowlyContext';

// ── Color palette ─────────────────────────────────────────────────────────────
const MOOD_COLORS = {
    Seneng: '#f59e0b', Tenang: '#06b6d4', Overthinking: '#8b5cf6',
    Sedih: '#6366f1', Capek: '#f97316', Kesel: '#f43f5e',
};
const MOOD_EMOJI = {
    Seneng: '😊', Tenang: '😌', Overthinking: '😵‍💫',
    Sedih: '😔', Capek: '🥱', Kesel: '😤',
};
const MOOD_SCORE = { Seneng: 5, Tenang: 4, Overthinking: 2, Sedih: 1, Capek: 2, Kesel: 1 };

// ── Helpers ───────────────────────────────────────────────────────────────────
const dayLabel = (iso) => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

const getLast7Days = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        days.push(d.toISOString().slice(0, 10));
    }
    return days;
};

const getLast30Days = () => {
    const days = [];
    for (let i = 29; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        days.push(d.toISOString().slice(0, 10));
    }
    return days;
};

// ── Stat Card ─────────────────────────────────────────────────────────────────
const StatCard = ({ icon: Icon, value, label, sub, color, bg }) => (
    <div className={`${bg} rounded-2xl border p-4 flex flex-col justify-between`}>
        <Icon size={18} className={color} />
        <div className="mt-3">
            <p className={`text-3xl font-black ${color}`}>{value}</p>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mt-0.5">{label}</p>
            {sub && <p className="text-[10px] text-slate-400 mt-0.5">{sub}</p>}
        </div>
    </div>
);

// ── Custom Tooltip ────────────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-3 py-2 text-xs">
            <p className="font-bold text-slate-700 mb-1">{label}</p>
            {payload.map((p, i) => (
                <p key={i} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>
            ))}
        </div>
    );
};

// ── Main ──────────────────────────────────────────────────────────────────────
const Refleksi = () => {
    const navigate = useNavigate();
    const { moods, journals, skills, careerTasks, areas } = useGlowly();
    const [period, setPeriod] = useState('7'); // '7' or '30'

    const days = period === '7' ? getLast7Days() : getLast30Days();

    // ── Mood trend (area chart) ───────────────────────────────────────────────
    const moodTrend = useMemo(() => {
        return days.map(day => {
            const dayMoods = moods.filter(m => m.date?.startsWith(day));
            const avgScore = dayMoods.length > 0
                ? Math.round(dayMoods.reduce((s, m) => s + (MOOD_SCORE[m.mood] || 3), 0) / dayMoods.length * 10) / 10
                : null;
            return {
                date: new Date(day).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
                skor: avgScore,
                checkins: dayMoods.length,
            };
        });
    }, [moods, period]);

    // ── Mood distribution (pie) ───────────────────────────────────────────────
    const moodDist = useMemo(() => {
        const counts = {};
        moods.forEach(m => { counts[m.mood] = (counts[m.mood] || 0) + 1; });
        return Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .map(([mood, count]) => ({
                name: `${MOOD_EMOJI[mood] || ''} ${mood}`,
                value: count,
                color: MOOD_COLORS[mood] || '#94a3b8',
            }));
    }, [moods]);

    // ── Journal activity (bar chart) ──────────────────────────────────────────
    const journalActivity = useMemo(() => {
        return days.map(day => ({
            date: new Date(day).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
            curhat: journals.filter(j => (j.date || j.createdAt)?.startsWith?.(day)).length,
        }));
    }, [journals, period]);

    // ── Skill radar ───────────────────────────────────────────────────────────
    const skillRadar = useMemo(() => {
        return skills.slice(0, 6).map(s => ({
            skill: s.name.length > 10 ? s.name.slice(0, 10) + '…' : s.name,
            level: s.level,
            xp: Math.round((s.xp / s.maxXp) * 100),
        }));
    }, [skills]);

    // ── Area radar ────────────────────────────────────────────────────────────
    const areaRadar = useMemo(() => {
        return areas.map(a => ({
            area: a.label.length > 12 ? a.label.slice(0, 12) + '…' : a.label,
            nilai: a.value,
        }));
    }, [areas]);

    // ── Summary stats ─────────────────────────────────────────────────────────
    const totalJournals = journals.length;
    const totalMoods = moods.length;
    const careerDone = careerTasks.filter(t => t.status === 'done').length;
    const careerTotal = careerTasks.length;
    const careerPct = careerTotal > 0 ? Math.round((careerDone / careerTotal) * 100) : 0;
    const totalSkillLevels = skills.reduce((s, sk) => s + sk.level, 0);
    const avgArea = areas.length > 0 ? Math.round(areas.reduce((s, a) => s + a.value, 0) / areas.length) : 0;

    // Mood streak
    const moodStreak = useMemo(() => {
        const days = new Set(moods.map(m => m.date?.slice(0, 10)).filter(Boolean));
        let streak = 0;
        const d = new Date();
        while (days.has(d.toISOString().slice(0, 10))) {
            streak++;
            d.setDate(d.getDate() - 1);
        }
        return streak;
    }, [moods]);

    // Dominant mood
    const dominantMood = moodDist[0]?.name || '—';

    return (
        <section className="animate-fade-in space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-display font-bold text-slate-900">📊 Refleksi Diri</h1>
                    <p className="text-slate-500">Data perjalanan kamu. Angka nggak bisa bohong.</p>
                </div>
                <div className="flex flex-wrap gap-2 items-center">
                    <div className="flex bg-white border border-slate-200 rounded-lg p-1 gap-1 shadow-sm">
                        {['7', '30'].map(p => (
                            <button key={p} onClick={() => setPeriod(p)}
                                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${period === p ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}>
                                {p} Hari
                            </button>
                        ))}
                    </div>
                    <button onClick={() => navigate('/app/home')}
                        className="btn btn-ghost border border-slate-200 text-sm hidden sm:flex">
                        <ChevronLeft size={16} className="mr-1" /> Kembali
                    </button>
                </div>
            </div>

            {/* ── Stat Cards ── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon={BookOpen} value={totalJournals} label="Total Curhat"
                    sub={`${journals.filter(j => j.date?.startsWith(new Date().toISOString().slice(0, 7))).length} bulan ini`}
                    color="text-indigo-600" bg="bg-white border-indigo-100 shadow-sm" />
                <StatCard icon={Smile} value={moodStreak} label="Hari Beruntun"
                    sub={`${totalMoods} total check-in`}
                    color="text-amber-600" bg="bg-white border-amber-100 shadow-sm" />
                <StatCard icon={Zap} value={totalSkillLevels} label="Total Level"
                    sub={`${skills.length} skill aktif`}
                    color="text-violet-600" bg="bg-white border-violet-100 shadow-sm" />
                <StatCard icon={Target} value={`${careerPct}%`} label="Langkah Selesai"
                    sub={`${careerDone} dari ${careerTotal} task`}
                    color="text-emerald-600" bg="bg-white border-emerald-100 shadow-sm" />
            </div>

            {/* ── Charts Row 1 ── */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Mood Trend */}
                <div className="card p-5">
                    <div className="flex items-center gap-2 mb-6">
                        <div className="p-1.5 bg-indigo-50 rounded-lg">
                            <TrendingUp size={16} className="text-indigo-600" />
                        </div>
                        <p className="font-bold text-slate-900 text-sm">Tren Mood ({period} Hari Terakhir)</p>
                    </div>
                    <div className="h-[200px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={moodTrend} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                                <defs>
                                    <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} dy={10} />
                                <YAxis domain={[0, 5]} tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                                <Tooltip content={<CustomTooltip />} />
                                <Area type="monotone" dataKey="skor" name="Skor Mood" stroke="#6366f1" strokeWidth={3}
                                    fill="url(#moodGrad)" dot={{ r: 4, fill: '#6366f1', strokeWidth: 2, stroke: '#fff' }} connectNulls />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Journal Activity */}
                <div className="card p-5">
                    <div className="flex items-center gap-2 mb-6">
                        <div className="p-1.5 bg-emerald-50 rounded-lg">
                            <BookOpen size={16} className="text-emerald-600" />
                        </div>
                        <p className="font-bold text-slate-900 text-sm">Frekuensi Curhat</p>
                    </div>
                    <div className="h-[200px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={journalActivity} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} dy={10} />
                                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="curhat" name="Curhat" radius={[6, 6, 6, 6]} maxBarSize={32} fill="#10b981">
                                    {journalActivity.map((entry, i) => (
                                        <Cell key={i} fill={entry.curhat > 0 ? '#10b981' : '#f1f5f9'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* ── Charts Row 2 ── */}
            <div className="grid lg:grid-cols-3 gap-6">
                {/* Mood Distribution Pie */}
                <div className="card p-5">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-1.5 bg-amber-50 rounded-lg">
                            <Smile size={16} className="text-amber-600" />
                        </div>
                        <p className="font-bold text-slate-900 text-sm">Distribusi Mood</p>
                    </div>
                    {moodDist.length > 0 ? (
                        <>
                            <div className="h-[160px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={moodDist} cx="50%" cy="50%" innerRadius={50} outerRadius={70}
                                            dataKey="value" paddingAngle={4} cornerRadius={4}>
                                            {moodDist.map((entry, i) => (
                                                <Cell key={i} fill={entry.color} stroke="none" />
                                            ))}
                                        </Pie>
                                        <Tooltip formatter={(v, n) => [v + 'x', n]} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="space-y-2 mt-4">
                                {moodDist.slice(0, 3).map((m, i) => (
                                    <div key={i} className="flex items-center justify-between text-xs">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: m.color }} />
                                            <span className="text-slate-600 font-medium">{m.name}</span>
                                        </div>
                                        <span className="font-bold text-slate-800">{m.value}x</span>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="flex items-center justify-center h-40 text-slate-400 text-xs italic">Belum ada data check-in mood.</div>
                    )}
                </div>

                {/* Skill Radar */}
                <div className="card p-5">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-1.5 bg-violet-50 rounded-lg">
                            <Zap size={16} className="text-violet-600" />
                        </div>
                        <p className="font-bold text-slate-900 text-sm">Peta Skill</p>
                    </div>
                    {skillRadar.length >= 3 ? (
                        <div className="h-[200px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <RadarChart data={skillRadar}>
                                    <PolarGrid stroke="#e2e8f0" />
                                    <PolarAngleAxis dataKey="skill" tick={{ fontSize: 10, fill: '#64748b' }} />
                                    <Radar name="Level" dataKey="level" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.4} strokeWidth={2} />
                                    <Tooltip content={<CustomTooltip />} />
                                </RadarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="space-y-4 mt-2">
                            <div className="text-center py-4">
                                <p className="text-xs text-slate-400 italic mb-2">Butuh min. 3 skill untuk radar.</p>
                            </div>
                            {skills.slice(0, 4).map(s => (
                                <div key={s.id} className="flex items-center gap-3">
                                    <div className={`w-2 h-2 rounded-full ${s.color || 'bg-violet-500'}`} />
                                    <span className="text-xs text-slate-600 w-24 truncate font-medium">{s.name}</span>
                                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                        <div className={`h-full ${s.color || 'bg-violet-500'} rounded-full`}
                                            style={{ width: `${Math.min(s.level * 10, 100)}%` }} />
                                    </div>
                                    <span className="text-[10px] font-bold text-slate-500">Lv {s.level}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Arah Hidup Radar */}
                <div className="card p-5">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-1.5 bg-cyan-50 rounded-lg">
                            <BarChart2 size={16} className="text-cyan-600" />
                        </div>
                        <p className="font-bold text-slate-900 text-sm">Wheel of Life</p>
                    </div>
                    {areaRadar.length >= 3 ? (
                        <div className="h-[200px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <RadarChart data={areaRadar}>
                                    <PolarGrid stroke="#e2e8f0" />
                                    <PolarAngleAxis dataKey="area" tick={{ fontSize: 10, fill: '#64748b' }} />
                                    <Radar name="Kepuasan" dataKey="nilai" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.4} strokeWidth={2} />
                                    <Tooltip content={<CustomTooltip />} />
                                </RadarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="space-y-4 mt-2">
                            <div className="text-center py-4">
                                <p className="text-xs text-slate-400 italic mb-2">Butuh min. 3 area untuk radar.</p>
                            </div>
                            {areas.slice(0, 4).map(a => (
                                <div key={a.id} className="flex items-center gap-3">
                                    <span className="text-xs text-slate-600 w-24 truncate font-medium">{a.label}</span>
                                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-cyan-400 rounded-full" style={{ width: `${a.value}%` }} />
                                    </div>
                                    <span className={`text-[10px] font-bold ${a.value < 40 ? 'text-rose-500' : a.value < 70 ? 'text-amber-500' : 'text-emerald-600'}`}>
                                        {a.value}%
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                    {areaRadar.length > 0 && (
                        <p className="text-[10px] text-slate-400 text-center mt-4 pt-4 border-t border-slate-50">Rata-rata Kepuasan: <span className="font-bold text-slate-700">{avgArea}%</span></p>
                    )}
                </div>
            </div>

            {/* ── Motivational Footer ── */}
            <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl shadow-indigo-900/10 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                <div className="relative z-10">
                    <p className="font-display font-bold text-lg mb-2">Terus Tumbuh 🌱</p>
                    <p className="text-indigo-200 text-sm leading-relaxed max-w-lg">
                        "Nggak perlu lari kencang. Yang penting jangan berhenti melangkah.
                        Istirahat itu bagian dari jalan, bukan berhenti."
                    </p>
                </div>
                <div className="shrink-0 text-right relative z-10 bg-white/10 backdrop-blur-sm rounded-xl p-3 px-5 border border-white/10">
                    <p className="text-[10px] text-indigo-200 uppercase tracking-widest mb-1">Mood dominan</p>
                    <p className="text-xl font-display font-black">{dominantMood}</p>
                </div>
            </div>
        </section>
    );
};

export default Refleksi;
