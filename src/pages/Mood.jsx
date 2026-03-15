import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCcw, Sparkles, Heart, Clock, ChevronLeft, Send, TrendingUp } from 'lucide-react';
import { useGlowly } from '../context/GlowlyContext';

// ── Recommendations per mood ──────────────────────────────────────────────
const REC_BANK = {
    Seneng: [
        { title: 'Share kabar baik', desc: "Chat 1 teman: 'Hari ini aku seneng karena…'" },
        { title: 'Dokumentasi kecil', desc: 'Catat apa yang bikin hari ini enak di jurnal.' },
        { title: 'Rayakan diri', desc: 'Kasih diri sendiri reward kecil — kopi, jalan, atau istirahat.' },
        { title: 'Spread positivity', desc: 'Kirim pesan apresiasi ke seseorang yang berarti.' },
        { title: 'Manfaatkan energi', desc: 'Selesaikan 1 task yang selama ini ditunda.' },
        { title: 'Tulis gratitude', desc: 'Tulis 5 hal yang kamu syukuri saat ini.' },
        { title: 'Ajak orang lain', desc: 'Ajak teman makan siang atau ngopi bareng.' },
        { title: 'Eksplorasi hobi', desc: 'Luangkan 30 menit untuk hobi yang kamu suka.' },
    ],
    Tenang: [
        { title: 'Deep work 25 menit', desc: 'Pilih 1 task, timer 25 menit, fokus penuh.' },
        { title: 'Syukuri 3 hal', desc: 'Tulis 3 hal yang kamu syukuri hari ini.' },
        { title: 'Baca buku', desc: 'Baca 10 halaman buku yang kamu suka.' },
        { title: 'Meditasi singkat', desc: '5 menit duduk tenang, fokus pada napas.' },
        { title: 'Journaling', desc: 'Tulis apa yang ada di pikiran tanpa sensor.' },
        { title: 'Stretching ringan', desc: '10 menit stretching untuk relaksasi tubuh.' },
        { title: 'Rencanakan esok', desc: 'Tulis 3 prioritas untuk hari esok.' },
        { title: 'Rapikan ruang', desc: 'Rapikan meja atau kamar — lingkungan tenang = pikiran tenang.' },
    ],
    Overthinking: [
        { title: 'Napas 4-7-8', desc: 'Tarik 4 detik, tahan 7 detik, hembus 8 detik. Ulang 3x.' },
        { title: 'Brain dump', desc: 'Tulis semua pikiran di kertas, tanpa sensor, lalu tutup.' },
        { title: 'Grounding 5-4-3-2-1', desc: '5 hal dilihat, 4 disentuh, 3 didengar, 2 dicium, 1 dirasa.' },
        { title: 'Tanya: bisa dikontrol?', desc: 'Pisahkan hal yang bisa & tidak bisa kamu kontrol.' },
        { title: 'Gerak fisik', desc: 'Jalan kaki 10 menit — pikiran ikut bergerak.' },
        { title: 'Batasi info', desc: 'Tutup media sosial 1 jam. Otak butuh jeda.' },
        { title: 'Fokus sekarang', desc: 'Tanya: "Apa 1 hal yang bisa aku lakukan SEKARANG?"' },
        { title: 'Timer worry', desc: 'Izinkan diri khawatir 10 menit, lalu stop dan lanjut.' },
    ],
    Sedih: [
        { title: 'Basic dulu', desc: 'Makan, minum air, dan istirahat. Pelan-pelan.' },
        { title: 'Nangis itu boleh', desc: 'Emosi perlu keluar. Nangis bukan tanda lemah.' },
        { title: 'Hubungi seseorang', desc: 'Chat atau telepon orang yang kamu percaya.' },
        { title: 'Tulis surat ke diri', desc: 'Tulis surat ke diri sendiri dengan penuh kasih sayang.' },
        { title: 'Keluar sebentar', desc: 'Udara segar dan sinar matahari bantu mood.' },
        { title: 'Peluk diri sendiri', desc: 'Literally peluk diri sendiri — ini terbukti menenangkan.' },
        { title: 'Dengarkan musik', desc: 'Putar lagu yang relate — kadang divalidasi itu cukup.' },
        { title: 'Ingat: ini sementara', desc: 'Tulis: "Perasaan ini nyata, tapi tidak permanen."' },
    ],
    Capek: [
        { title: 'Prioritas 1 hal', desc: 'Hari ini cukup selesaikan 1 hal penting. Sisanya bonus.' },
        { title: 'Power nap', desc: 'Tidur 15–20 menit. Set alarm biar nggak kebablasan.' },
        { title: 'Minum air', desc: 'Dehidrasi sering bikin capek. Minum 1 gelas sekarang.' },
        { title: 'Stretch 5 menit', desc: 'Leher, bahu, punggung — bagian yang paling tegang.' },
        { title: 'Kurangi layar', desc: 'Mata capek = otak capek. Istirahat dari layar 20 menit.' },
        { title: 'Makan bergizi', desc: 'Tubuh butuh bahan bakar. Makan sesuatu yang bergizi.' },
        { title: 'Evaluasi beban', desc: 'Tulis semua yang kamu kerjakan — mungkin terlalu banyak.' },
        { title: 'Tidur lebih awal', desc: 'Rencanakan tidur 30 menit lebih awal malam ini.' },
    ],
    Kesel: [
        { title: 'Tulis surat (nggak dikirim)', desc: 'Lepas semua emosi lewat tulisan, lalu simpan atau hapus.' },
        { title: 'Gerak 5 menit', desc: 'Jalan cepat, lompat, atau push-up — energi marah perlu keluar.' },
        { title: 'Napas dalam', desc: 'Tarik napas dalam 4 detik, tahan 4 detik, hembus 6 detik.' },
        { title: 'Tunggu 10 menit', desc: 'Jangan ambil keputusan atau kirim pesan saat marah.' },
        { title: 'Identifikasi penyebab', desc: 'Tulis: "Aku kesel karena…" — kejelasan membantu.' },
        { title: 'Minum air dingin', desc: 'Sensasi fisik membantu reset sistem saraf.' },
        { title: 'Tanya perspektif', desc: '"Apakah ini masih penting 1 tahun lagi?" — sering membantu.' },
        { title: 'Cuci muka', desc: 'Air dingin di wajah membantu menenangkan sistem saraf.' },
    ],
};

// ── Mood config ───────────────────────────────────────────────────────────
const MOODS = [
    { label: 'Seneng',       emoji: '😊', gradient: 'from-amber-400 to-yellow-300',   selectedBg: 'bg-amber-50',   selectedBorder: 'border-amber-300',  selectedText: 'text-amber-800',  dot: 'bg-amber-400' },
    { label: 'Tenang',       emoji: '😌', gradient: 'from-teal-400 to-cyan-300',      selectedBg: 'bg-teal-50',    selectedBorder: 'border-teal-300',   selectedText: 'text-teal-800',   dot: 'bg-teal-400' },
    { label: 'Overthinking', emoji: '😵‍💫', gradient: 'from-violet-400 to-purple-300',  selectedBg: 'bg-violet-50',  selectedBorder: 'border-violet-300', selectedText: 'text-violet-800', dot: 'bg-violet-400' },
    { label: 'Sedih',        emoji: '😔', gradient: 'from-blue-400 to-indigo-300',    selectedBg: 'bg-blue-50',    selectedBorder: 'border-blue-300',   selectedText: 'text-blue-800',   dot: 'bg-blue-400' },
    { label: 'Capek',        emoji: '🥱', gradient: 'from-orange-400 to-rose-300',    selectedBg: 'bg-orange-50',  selectedBorder: 'border-orange-300', selectedText: 'text-orange-800', dot: 'bg-orange-400' },
    { label: 'Kesel',        emoji: '😤', gradient: 'from-rose-400 to-pink-300',      selectedBg: 'bg-rose-50',    selectedBorder: 'border-rose-300',   selectedText: 'text-rose-800',   dot: 'bg-rose-400' },
];

const MOOD_MAP = Object.fromEntries(MOODS.map(m => [m.label, m]));

const pickRecs = (label) => {
    const pool = REC_BANK[label] || REC_BANK['Tenang'];
    return [...pool].sort(() => 0.5 - Math.random()).slice(0, 4);
};

const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diffH = (now - d) / 3600000;
    if (diffH < 1) return `${Math.round(diffH * 60)}m lalu`;
    if (diffH < 24) return `${Math.round(diffH)}j lalu`;
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
};

// ── Main Component ────────────────────────────────────────────────────────
const Mood = () => {
    const navigate = useNavigate();
    const { moods, addMood, addToast } = useGlowly();
    const [selectedMood, setSelectedMood] = useState(null);
    const [note, setNote] = useState('');
    const [recs, setRecs] = useState([]);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    const activeMood = MOOD_MAP[selectedMood];

    // Update recs when mood selection or history changes
    useEffect(() => {
        const label = selectedMood || moods?.[0]?.mood;
        if (label && REC_BANK[label]) setRecs(pickRecs(label));
        else setRecs(pickRecs('Tenang'));
    }, [selectedMood, moods]);

    const handleSave = async () => {
        if (!selectedMood) return addToast('Pilih dulu mood kamu ya.', 'warning');
        setSaving(true);
        try {
            await addMood(selectedMood, note);
            setNote('');
            setSelectedMood(null);
            setSaved(true);
            setTimeout(() => setSaved(false), 2500);
        } catch {
            addToast('Gagal menyimpan. Coba lagi.', 'error');
        } finally {
            setSaving(false);
        }
    };

    // Streak count (days with at least 1 mood logged)
    const streakDays = (() => {
        if (!moods?.length) return 0;
        const days = new Set(moods.map(m => new Date(m.date).toDateString()));
        let streak = 0;
        const today = new Date();
        for (let i = 0; i < 30; i++) {
            const d = new Date(today);
            d.setDate(today.getDate() - i);
            if (days.has(d.toDateString())) streak++;
            else if (i > 0) break;
        }
        return streak;
    })();

    return (
        <section className="animate-fade-in space-y-6">

            {/* ── Page Header ── */}
            <div className="flex items-start justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <div className="p-1.5 bg-indigo-50 rounded-xl">
                            <Heart size={16} className="text-indigo-500" fill="currentColor" />
                        </div>
                        <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest">Check-in Emosi</span>
                    </div>
                    <h1 className="text-2xl font-display font-bold text-slate-900">Perasaanmu Hari Ini?</h1>
                    <p className="text-slate-500 text-sm mt-0.5">Jujur aja. Semua perasaan valid dan layak didengar.</p>
                </div>
                <button onClick={() => navigate('/app/home')}
                    className="btn btn-ghost border border-slate-200 text-sm hidden sm:flex items-center gap-1.5 shrink-0">
                    <ChevronLeft size={14} /> Kembali
                </button>
            </div>

            {/* ── Quick Stats ── */}
            <div className="grid grid-cols-3 gap-3">
                <div className="card p-3.5">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Total Check-in</p>
                    <p className="text-2xl font-black text-slate-800">{moods?.length || 0}</p>
                </div>
                <div className="card p-3.5">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Streak Hari</p>
                    <p className="text-2xl font-black text-amber-500">{streakDays}🔥</p>
                </div>
                <div className="card p-3.5">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Mood Terbaru</p>
                    <p className="text-2xl">{MOOD_MAP[moods?.[0]?.mood]?.emoji || '—'}</p>
                </div>
            </div>

            {/* ── Main Grid ── */}
            <div className="grid lg:grid-cols-[360px_1fr] gap-6 items-start">

                {/* ── Input Panel ── */}
                <div className="card overflow-hidden sticky top-6">
                    {/* Gradient accent bar based on selected mood */}
                    <div className={`h-1 w-full bg-gradient-to-r transition-all duration-500 ${activeMood ? activeMood.gradient : 'from-slate-200 to-slate-100'}`} />

                    <div className="p-6 space-y-5">
                        {/* Mood Grid */}
                        <div>
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Pilih satu yang paling relate</p>
                            <div className="grid grid-cols-3 gap-2">
                                {MOODS.map(m => (
                                    <button key={m.label} onClick={() => setSelectedMood(m.label)}
                                        className={`group relative flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border-2 text-center transition-all duration-200
                                            ${selectedMood === m.label
                                                ? `${m.selectedBg} ${m.selectedBorder} ${m.selectedText} shadow-sm scale-[1.03]`
                                                : 'bg-slate-50/70 border-transparent text-slate-500 hover:bg-white hover:border-slate-200 hover:shadow-sm hover:scale-[1.02]'
                                            }`}>
                                        <span className={`text-2xl transition-transform duration-200 ${selectedMood === m.label ? 'scale-110' : 'group-hover:scale-105'}`}>
                                            {m.emoji}
                                        </span>
                                        <span className="text-[11px] font-semibold leading-tight">{m.label}</span>
                                        {selectedMood === m.label && (
                                            <div className={`absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full ${m.dot}`} />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Note Input */}
                        <div>
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Catatan <span className="text-slate-300 font-normal normal-case">(opsional)</span></p>
                            <div className="relative">
                                <textarea
                                    value={note}
                                    onChange={e => setNote(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && e.ctrlKey && handleSave()}
                                    rows={3}
                                    maxLength={500}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm text-slate-700 placeholder:text-slate-300 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-transparent focus:bg-white transition-all leading-relaxed"
                                    placeholder="Ceritain dikit penyebabnya, boleh jujur banget..." />
                                <span className="absolute bottom-2 right-3 text-[10px] text-slate-300">{note.length}/500</span>
                            </div>
                        </div>

                        {/* Save Button */}
                        <button
                            onClick={handleSave}
                            disabled={saving || !selectedMood}
                            className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2
                                ${saved
                                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                                    : !selectedMood
                                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                        : 'bg-slate-900 text-white hover:bg-slate-800 shadow-lg shadow-slate-900/20 hover:shadow-xl hover:scale-[1.01] active:scale-[0.99]'
                                }`}>
                            {saved ? (
                                <><Sparkles size={16} /> Tersimpan! Makasih yang jujur 🤍</>
                            ) : saving ? (
                                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Menyimpan...</>
                            ) : (
                                <><Send size={15} /> Simpan Perasaan</>
                            )}
                        </button>
                        {selectedMood && !saved && <p className="text-center text-[10px] text-slate-300">Ctrl+Enter juga bisa</p>}
                    </div>
                </div>

                {/* ── Right Column ── */}
                <div className="space-y-5">

                    {/* Recommendations */}
                    <div className="card p-5">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h3 className="font-bold text-slate-900 text-sm">✨ Rekomendasi untukmu</h3>
                                <p className="text-xs text-slate-400 mt-0.5">
                                    {selectedMood ? `Berdasarkan mood: ${selectedMood}` : moods?.[0]?.mood ? `Berdasarkan mood terakhir: ${moods[0].mood}` : 'Aktivitas self-care ringan'}
                                </p>
                            </div>
                            <button
                                onClick={() => setRecs(pickRecs(selectedMood || moods?.[0]?.mood || 'Tenang'))}
                                className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors">
                                <RefreshCcw size={11} /> Acak
                            </button>
                        </div>
                        <div className="grid sm:grid-cols-2 gap-3">
                            {recs.map((r, i) => (
                                <div key={`${r.title}-${i}`}
                                    className="group p-4 rounded-xl bg-slate-50 border border-slate-100 hover:bg-white hover:border-indigo-100 hover:shadow-sm transition-all cursor-default">
                                    <div className="flex items-start gap-2.5">
                                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0 group-hover:scale-110 transition-transform" />
                                        <div>
                                            <p className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition-colors leading-tight mb-1">{r.title}</p>
                                            <p className="text-xs text-slate-500 leading-relaxed">{r.desc}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Mood History */}
                    <div className="card p-5">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <TrendingUp size={14} className="text-slate-400" />
                                <h3 className="font-bold text-slate-900 text-sm">Riwayat Check-in</h3>
                            </div>
                            <span className="text-xs text-slate-400 flex items-center gap-1">
                                <Clock size={11} /> 10 terakhir
                            </span>
                        </div>

                        {(!moods || moods.length === 0) ? (
                            <div className="flex flex-col items-center justify-center py-10 text-slate-300">
                                <Heart size={28} className="mb-3 opacity-30" />
                                <p className="text-sm font-medium text-center">Belum ada riwayat.<br />Yuk mulai check-in pertama!</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {moods.slice(0, 10).map(m => {
                                    const moodConf = MOOD_MAP[m.mood];
                                    return (
                                        <div key={m.id} className="group flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                                            {/* Emoji circle */}
                                            <div className={`shrink-0 w-9 h-9 rounded-full border flex items-center justify-center text-lg ${moodConf?.selectedBg || 'bg-slate-50'} ${moodConf?.selectedBorder || 'border-slate-100'}`}>
                                                {moodConf?.emoji || '💭'}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between gap-2 mb-0.5">
                                                    <span className="text-sm font-bold text-slate-800">{m.mood}</span>
                                                    <span className="text-[10px] font-medium text-slate-400 shrink-0">
                                                        {formatTime(m.date)}
                                                    </span>
                                                </div>
                                                {m.note ? (
                                                    <p className="text-xs text-slate-500 leading-snug line-clamp-2">"{m.note}"</p>
                                                ) : (
                                                    <p className="text-[10px] text-slate-300 italic">Tanpa catatan</p>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Mood;
