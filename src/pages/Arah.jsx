import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Save, Settings, Plus, X, History, TrendingUp, Trash2 } from 'lucide-react';
import { useGlowly } from '../context/GlowlyContext';

// ── Daily snapshot storage ────────────────────────────────────────────────────
const HISTORY_KEY = 'glowly_arah_history';

const loadHistory = () => {
    try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); } catch { return []; }
};

const saveSnapshot = (areas) => {
    const today = new Date().toISOString().slice(0, 10);
    const history = loadHistory().filter(h => h.date !== today); // replace today's
    const snapshot = { date: today, areas: areas.map(a => ({ id: a.id, label: a.label, value: a.value })) };
    const updated = [snapshot, ...history].slice(0, 30); // keep 30 days
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return updated;
};

// ── Color map ─────────────────────────────────────────────────────────────────
const COLOR_OPTIONS = [
    { key: 'accent-indigo-500', label: 'Indigo', hex: '#6366f1' },
    { key: 'accent-pink-500', label: 'Pink', hex: '#ec4899' },
    { key: 'accent-emerald-500', label: 'Hijau', hex: '#10b981' },
    { key: 'accent-amber-500', label: 'Amber', hex: '#f59e0b' },
    { key: 'accent-cyan-500', label: 'Cyan', hex: '#06b6d4' },
    { key: 'accent-violet-500', label: 'Violet', hex: '#8b5cf6' },
];

const hexOf = (colorKey) => COLOR_OPTIONS.find(c => c.key === colorKey)?.hex || '#6366f1';

const Arah = () => {
    const navigate = useNavigate();
    const { areas, updateArea, updateAreaConfig, deleteArea, addToast } = useGlowly();

    const [isEditing, setIsEditing] = useState(false);
    const [localAreas, setLocalAreas] = useState([]);
    const [showHistory, setShowHistory] = useState(false);
    const [history, setHistory] = useState([]);

    useEffect(() => {
        setHistory(loadHistory());
    }, []);

    const toggleEdit = () => {
        if (!isEditing) {
            setLocalAreas([...areas]);
            setIsEditing(true);
        } else {
            updateAreaConfig(localAreas);
            // Save daily snapshot on config save
            const updated = saveSnapshot(localAreas);
            setHistory(updated);
            setIsEditing(false);
        }
    };

    // Save snapshot when slider changes (debounced via blur / on any area change)
    const handleSlider = (id, value) => {
        updateArea(id, value);
    };

    // Save snapshot button
    const handleSaveSnapshot = () => {
        const updated = saveSnapshot(areas);
        setHistory(updated);
        addToast('Snapshot hari ini disimpan 📸', 'success');
    };

    const handleLocalChange = (id, key, val) => {
        setLocalAreas(localAreas.map(a => a.id === id ? { ...a, [key]: val } : a));
    };

    const addNewArea = () => {
        if (localAreas.length >= 6) return addToast('Maksimal 6 area.', 'warning');
        const colors = COLOR_OPTIONS.map(c => c.key);
        setLocalAreas([...localAreas, {
            id: Date.now().toString(),
            label: 'Area Baru',
            value: 50,
            color: colors[localAreas.length % colors.length],
        }]);
    };

    const deleteLocalArea = (id) => {
        if (localAreas.length <= 1) return addToast('Minimal 1 area.', 'warning');
        setLocalAreas(localAreas.filter(a => a.id !== id));
    };

    // Insight
    const lowest = areas.length > 0 ? areas.reduce((a, b) => a.value < b.value ? a : b) : null;
    const avg = areas.length > 0 ? Math.round(areas.reduce((s, a) => s + a.value, 0) / areas.length) : 0;

    return (
        <section className="animate-fade-in space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-display font-bold text-slate-900">🧭 Arah Hidup</h1>
                    <p className="text-slate-500">Evaluasi kepuasan di berbagai area hidupmu.</p>
                </div>
                <div className="flex gap-2 flex-wrap">
                    <button onClick={() => navigate('/app/home')}
                        className="btn btn-ghost border border-slate-200 text-sm hidden sm:flex">
                        <ChevronLeft size={16} className="mr-1" /> Kembali
                    </button>
                    <button onClick={() => setShowHistory(h => !h)}
                        className={`btn border border-slate-200 text-sm flex items-center gap-2 ${showHistory ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>
                        <History size={16} /> Riwayat
                    </button>
                    <button onClick={handleSaveSnapshot}
                        className="btn bg-slate-900 text-white hover:bg-slate-800 text-sm flex items-center gap-2 shadow-lg shadow-slate-900/20">
                        <TrendingUp size={16} /> Simpan Hari Ini
                    </button>
                </div>
            </div>

            {/* Edit Mode Banner */}
            {isEditing && (
                <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-between animate-fade-in">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                            <Settings size={18} />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-indigo-900">Mode Edit Aktif</p>
                            <p className="text-xs text-indigo-700">Ubah nama area, ganti warna, atau tambah kategori baru.</p>
                        </div>
                    </div>
                    <button onClick={addNewArea}
                        className="btn bg-indigo-200 text-indigo-900 hover:bg-indigo-300 text-xs px-3 py-1.5 flex items-center gap-1">
                        <Plus size={14} /> Tambah Area
                    </button>
                </div>
            )}

            <div className="grid lg:grid-cols-[1fr_350px] gap-6 items-start">

                {/* Sliders Card */}
                <div className="card p-6 relative">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-bold text-slate-900">Level Kepuasan Saat Ini</h3>
                        <button onClick={toggleEdit}
                            className={`text-xs font-medium flex items-center gap-1 px-2 py-1 rounded-lg transition-colors ${isEditing ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'}`}>
                            {isEditing ? <><Save size={12} /> Selesai</> : <><Settings size={12} /> Edit Area</>}
                        </button>
                    </div>

                    <div className="space-y-6">
                        {(isEditing ? localAreas : areas).map(area => (
                            <div key={area.id} className="relative group">
                                <div className="flex justify-between items-end mb-2">
                                    {isEditing ? (
                                        <div className="flex items-center gap-3 flex-1">
                                            <input value={area.label}
                                                onChange={e => handleLocalChange(area.id, 'label', e.target.value)}
                                                className="font-bold text-slate-800 text-sm bg-slate-50 border border-slate-200 hover:border-indigo-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 rounded-lg px-2 py-1 w-full max-w-[150px] transition-all outline-none"
                                            />
                                            <div className="flex gap-1">
                                                {COLOR_OPTIONS.map(c => (
                                                    <button key={c.key} title={c.label}
                                                        onClick={() => handleLocalChange(area.id, 'color', c.key)}
                                                        className={`w-5 h-5 rounded-full border-2 transition-transform hover:scale-110 ${area.color === c.key ? 'border-slate-800 scale-110 shadow-sm' : 'border-transparent'}`}
                                                        style={{ backgroundColor: c.hex }} />
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <label className="font-bold text-slate-700 text-sm">{area.label}</label>
                                    )}

                                    <div className="flex items-center gap-3">
                                        <span className={`text-xl font-display font-black tabular-nums tracking-tight ${area.value < 40 ? 'text-rose-500' : area.value < 70 ? 'text-amber-500' : 'text-emerald-600'}`}>
                                            {area.value}%
                                        </span>
                                        <button
                                            onClick={() => isEditing ? deleteLocalArea(area.id) : deleteArea(area.id)}
                                            title="Hapus area ini"
                                            className={`p-2 rounded-lg text-rose-400 hover:bg-rose-50 hover:text-rose-600 transition-all ${isEditing ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>

                                <div className="h-4 bg-slate-100 rounded-full relative overflow-hidden cursor-pointer group-hover:bg-slate-200 transition-colors">
                                    <div
                                        className={`absolute top-0 left-0 h-full rounded-full opacity-30 ${area.color.replace('accent-', 'bg-')}`}
                                        style={{ width: '100%' }}
                                    ></div>
                                    <input type="range" min="0" max="100"
                                        disabled={isEditing}
                                        value={isEditing ? area.value : area.value}
                                        onChange={e => isEditing
                                            ? handleLocalChange(area.id, 'value', parseInt(e.target.value))
                                            : handleSlider(area.id, parseInt(e.target.value))}
                                        className={`absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10`}
                                    />
                                    <div
                                        className={`h-full rounded-full transition-all duration-300 ease-out shadow-sm ${hexOf(area.color)}`}
                                        style={{ width: `${area.value}%`, backgroundColor: hexOf(area.color) }}
                                    />
                                </div>
                                <div className="flex justify-between mt-1.5 px-0.5 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                                    <span className="opacity-0 group-hover:opacity-100 transition-opacity">Butuh Perhatian</span>
                                    <span className="opacity-0 group-hover:opacity-100 transition-opacity">Seimbang</span>
                                    <span className="opacity-0 group-hover:opacity-100 transition-opacity">Memuaskan</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {areas.length === 0 && !isEditing && (
                        <div className="text-center py-12">
                            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-300">
                                <TrendingUp size={24} />
                            </div>
                            <p className="text-slate-500 font-medium">Belum ada area hidup yang dilacak.</p>
                            <button onClick={toggleEdit} className="text-indigo-600 font-bold hover:underline mt-2 text-sm">Buat Area Baru</button>
                        </div>
                    )}
                </div>

                {/* Right Panel: Insights & History */}
                <div className="space-y-6">
                    {/* Insight Card */}
                    {!isEditing && !showHistory && (
                        <div className="card bg-gradient-to-br from-indigo-600 to-violet-700 text-white border-none p-6 relative overflow-hidden">
                            <div className="absolute -top-4 -right-4 bg-white/10 w-32 h-32 rounded-full blur-2xl"></div>

                            <div className="relative z-10">
                                <p className="text-[10px] font-bold text-indigo-200 uppercase tracking-widest mb-4">💡 Insight Kilat</p>

                                <div className="flex items-end gap-2 mb-6">
                                    <span className="text-5xl font-display font-bold">{avg}%</span>
                                    <span className="text-indigo-200 font-medium mb-1.5">Rata-rata</span>
                                </div>

                                {lowest && (
                                    <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 mb-4">
                                        <p className="text-indigo-200 text-xs mb-1">Perlu perhatian:</p>
                                        <div className="flex items-center justify-between">
                                            <span className="font-bold text-white">{lowest.label}</span>
                                            <span className="font-bold text-rose-300">{lowest.value}%</span>
                                        </div>
                                    </div>
                                )}

                                <p className="text-sm font-medium leading-relaxed text-indigo-100">
                                    {areas.every(a => a.value > 80) && areas.length > 0
                                        ? 'Hidup lagi stabil banget! Pertahanin momentum ini. 💪'
                                        : lowest && lowest.value < 40
                                            ? `Coba fokus perbaiki satu hal kecil di area "${lowest.label}" minggu ini.`
                                            : 'Cukup seimbang. Pilih satu area untuk ditingkatkan bulan ini.'}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* History Panel */}
                    {(showHistory || isEditing) && (
                        <div className="card p-5 max-h-[500px] overflow-auto">
                            <div className="flex items-center gap-2 mb-4 sticky top-0 bg-white z-10 pb-2 border-b border-slate-100">
                                <History size={16} className="text-slate-400" />
                                <p className="font-bold text-slate-900 text-sm">Riwayat Snapshot</p>
                            </div>

                            {history.length === 0 ? (
                                <div className="text-center py-8">
                                    <p className="text-xs text-slate-400 italic">
                                        Belum ada riwayat. <br />Klik "Simpan Hari Ini" untuk mulai.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {history.map(snap => (
                                        <div key={snap.date} className="relative pl-4 border-l-2 border-slate-100 pb-1 last:pb-0">
                                            <div className="absolute -left-[5px] top-0 w-2.5 h-2.5 rounded-full bg-slate-200 ring-4 ring-white"></div>
                                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                                                {new Date(snap.date).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })}
                                            </p>
                                            <div className="space-y-1.5">
                                                {snap.areas.map(a => (
                                                    <div key={a.id} className="flex items-center gap-2 text-xs">
                                                        <span className="text-slate-600 w-24 truncate">{a.label}</span>
                                                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                            <div className="h-full bg-indigo-400 rounded-full"
                                                                style={{ width: `${a.value}%` }} />
                                                        </div>
                                                        <span className="font-bold text-slate-700 w-8 text-right">
                                                            {a.value}%
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default Arah;
