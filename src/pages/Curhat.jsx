import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Trash2, Sparkles, ChevronLeft, Brain, Coffee, Heart, Target, X, BookOpen, Loader2, Lock } from 'lucide-react';
import { useGlowly } from '../context/GlowlyContext';
import StickerPicker from '../components/StickerPicker';

// ─── Template Config ───────────────────────────────────────────────────────────
const TEMPLATE_CONFIG = {
    kepikiran: {
        label: 'Aku lagi kepikiran…',
        icon: Brain,
        gradient: 'from-blue-400 to-indigo-500',
        cardBg: '#EEF2FF',
        tape: '#818CF8',
        accent: '#4F46E5',
        light: '#C7D2FE',
    },
    capek: {
        label: 'Aku capek karena…',
        icon: Coffee,
        gradient: 'from-orange-400 to-red-500',
        cardBg: '#FFF7ED',
        tape: '#FB923C',
        accent: '#EA580C',
        light: '#FED7AA',
    },
    syukur: {
        label: 'Hari ini aku bersyukur…',
        icon: Heart,
        gradient: 'from-green-400 to-emerald-500',
        cardBg: '#F0FDF4',
        tape: '#4ADE80',
        accent: '#16A34A',
        light: '#BBF7D0',
    },
    fokus: {
        label: 'Aku pengen fokus ke…',
        icon: Target,
        gradient: 'from-purple-400 to-pink-500',
        cardBg: '#FAF5FF',
        tape: '#C084FC',
        accent: '#9333EA',
        light: '#E9D5FF',
    },
};

// ─── Helpers ───────────────────────────────────────────────────────────────────
const getJournalText = (j) => j.text || j.content || '';

const formatDate = (j) => {
    try {
        if (j.createdAt?.toDate) return j.createdAt.toDate().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
        if (j.date) {
            const d = new Date(j.date);
            if (!isNaN(d)) return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
        }
    } catch { }
    return 'Baru saja';
};

// ─── Journal Card (Scrapbook Style) ───────────────────────────────────────────
const JournalCard = ({ journal, onView }) => {
    const cfg = TEMPLATE_CONFIG[journal.template] || TEMPLATE_CONFIG.kepikiran;
    const Icon = cfg.icon;
    const txt = getJournalText(journal);

    return (
        <div className="relative mb-5 cursor-pointer group" onClick={() => onView(journal)}>
            {/* Washi tape strips */}
            <div className="absolute -top-2 left-5 w-14 h-4 rounded-sm z-10 opacity-80"
                style={{ backgroundColor: cfg.tape, transform: 'rotate(-2deg)' }} />
            <div className="absolute -top-2 right-8 w-9 h-4 rounded-sm z-10 opacity-55"
                style={{ backgroundColor: cfg.accent, transform: 'rotate(3deg)' }} />

            {/* Card body */}
            <div className="rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 border border-white/70"
                style={{ backgroundColor: cfg.cardBg }}>

                {/* Top meta */}
                <div className="flex items-center justify-between px-4 pt-5 pb-1">
                    <div className="flex items-center gap-1.5">
                        <Icon size={13} style={{ color: cfg.accent }} />
                        <span className="text-[11px] font-bold" style={{ color: cfg.accent }}>{cfg.label}</span>
                    </div>
                    <span className="text-[10px] text-slate-400">{formatDate(journal)}</span>
                </div>

                {/* Text preview */}
                <div className="px-4 pb-3">
                    <p className="text-sm text-slate-700 leading-relaxed line-clamp-3 whitespace-pre-line"
                        style={{ fontFamily: 'Georgia, serif' }}>
                        {txt || <span className="italic text-slate-400">Tidak ada teks</span>}
                    </p>

                    {/* Stickers inline */}
                    {journal.stickers?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                            {journal.stickers.slice(0, 5).map((s, i) => (
                                <span key={i} className="text-lg"
                                    style={{ display: 'inline-block', transform: `rotate(${((i * 17) % 20) - 10}deg)` }}>
                                    {s}
                                </span>
                            ))}
                        </div>
                    )}

                    {/* Image thumbnail */}
                    {(journal.imageUrl || journal.imagePreview) && (
                        journal.imageUrl ? (
                            <img
                                src={journal.imageUrl}
                                alt="foto curhat"
                                className="w-full h-28 object-cover rounded-xl mt-2 shadow-sm border border-white"
                                onError={(e) => { e.target.style.display = 'none'; }}
                            />
                        ) : (
                            <span className="inline-flex items-center gap-1 mt-2 text-[10px] px-2 py-0.5 rounded-full font-medium"
                                style={{ backgroundColor: cfg.light, color: cfg.accent }}>
                                📷 Foto
                            </span>
                        )
                    )}
                </div>

                {/* Tags */}
                {journal.tags?.length > 0 && (
                    <div className="px-4 pb-3 flex flex-wrap gap-1">
                        {journal.tags.slice(0, 3).map(t => (
                            <span key={t} className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                                style={{ backgroundColor: cfg.accent + '18', color: cfg.accent }}>
                                #{t}
                            </span>
                        ))}
                    </div>
                )}

                {/* Hover hint */}
                <div className="absolute inset-0 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-xs font-bold text-slate-700 bg-white/90 px-3 py-1.5 rounded-full shadow-sm">
                        Buka →
                    </span>
                </div>
            </div>
        </div>
    );
};

// ─── Journal View Modal (Scrapbook Page) ──────────────────────────────────────
const JournalModal = ({ journal, onClose, onDelete }) => {
    const cfg = TEMPLATE_CONFIG[journal.template] || TEMPLATE_CONFIG.kepikiran;
    const Icon = cfg.icon;
    const txt = getJournalText(journal);

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
            onClick={onClose}>
            <div className="relative max-w-lg w-full max-h-[88vh] overflow-hidden rounded-3xl shadow-2xl animate-scale-in"
                style={{ backgroundColor: cfg.cardBg }}
                onClick={e => e.stopPropagation()}>

                {/* Washi tapes */}
                <div className="absolute top-0 left-8 w-20 h-6 rounded-b-sm opacity-75 z-20"
                    style={{ backgroundColor: cfg.tape, transform: 'rotate(-1deg)' }} />
                <div className="absolute top-0 right-14 w-12 h-6 rounded-b-sm opacity-50 z-20"
                    style={{ backgroundColor: cfg.accent, transform: 'rotate(2deg)' }} />

                {/* Close */}
                <button onClick={onClose}
                    className="absolute top-3 right-3 z-30 w-8 h-8 rounded-full bg-white/80 hover:bg-white flex items-center justify-center shadow-md transition-all">
                    <X size={15} className="text-slate-600" />
                </button>

                {/* Scrollable body */}
                <div className="overflow-y-auto max-h-[88vh] p-6 pt-10">
                    {/* Header */}
                    <div className="flex items-center gap-3 mb-5">
                        <div className="w-9 h-9 rounded-full flex items-center justify-center"
                            style={{ backgroundColor: cfg.light }}>
                            <Icon size={18} style={{ color: cfg.accent }} />
                        </div>
                        <div>
                            <p className="text-[11px] font-black uppercase tracking-widest" style={{ color: cfg.accent }}>
                                {cfg.label}
                            </p>
                            <p className="text-xs text-slate-500">{formatDate(journal)}</p>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="border-b-2 border-dashed mb-5" style={{ borderColor: cfg.light }} />

                    {/* Main text */}
                    <p className="text-slate-800 text-sm leading-8 whitespace-pre-line mb-5"
                        style={{ fontFamily: 'Georgia, serif' }}>
                        {txt || <span className="italic text-slate-400">Tidak ada teks</span>}
                    </p>

                    {/* Stickers */}
                    {journal.stickers?.length > 0 && (
                        <div className="mb-5">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Stickers</p>
                            <div className="flex flex-wrap gap-3">
                                {journal.stickers.map((s, i) => (
                                    <span key={i} className="text-3xl drop-shadow-sm"
                                        style={{ display: 'inline-block', transform: `rotate(${((i * 23) % 24) - 12}deg)` }}>
                                        {s}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Image */}
                    {(journal.imageUrl || journal.imagePreview) && (
                        <div className="mb-5">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Foto</p>
                            {journal.imageUrl ? (
                                <div className="rounded-2xl overflow-hidden border-4 border-white shadow-md">
                                    <img
                                        src={journal.imageUrl}
                                        alt="foto curhat"
                                        className="w-full h-auto max-h-72 object-cover"
                                        onError={(e) => { e.target.parentElement.innerHTML = '<p class="text-xs text-slate-400 text-center py-6">Foto tidak dapat dimuat</p>'; }}
                                    />
                                </div>
                            ) : (
                                <div className="rounded-2xl p-5 text-center border-2 border-dashed" style={{ borderColor: cfg.light }}>
                                    <span className="text-4xl">📷</span>
                                    <p className="text-xs mt-1 font-medium" style={{ color: cfg.accent }}>Foto tersimpan (URL tidak tersedia)</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tags */}
                    {journal.tags?.length > 0 && (
                        <div className="mb-5">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Tags</p>
                            <div className="flex flex-wrap gap-2">
                                {journal.tags.map(t => (
                                    <span key={t} className="px-3 py-1 rounded-full text-xs font-semibold"
                                        style={{ backgroundColor: cfg.light, color: cfg.accent }}>
                                        #{t}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Divider */}
                    <div className="border-b border-dashed mb-5" style={{ borderColor: cfg.light }} />

                    {/* Actions */}
                    <div className="flex gap-3">
                        <button onClick={onClose}
                            className="flex-1 px-4 py-2.5 rounded-xl border-2 font-semibold text-sm text-slate-600 hover:bg-white/60 transition-all"
                            style={{ borderColor: cfg.light }}>
                            Tutup
                        </button>
                        <button onClick={() => onDelete(journal.id, txt)}
                            className="px-5 py-2.5 rounded-xl text-white font-semibold text-sm flex items-center gap-2 transition-all hover:opacity-90"
                            style={{ background: 'linear-gradient(135deg,#f43f5e,#e11d48)' }}>
                            <Trash2 size={15} /> Hapus
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ─── Delete Confirm Modal ──────────────────────────────────────────────────────
const DeleteModal = ({ modal, onCancel, onConfirm }) => (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
        <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 animate-scale-in">
            <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-full bg-rose-100 flex items-center justify-center">
                    <Trash2 className="text-rose-600" size={22} />
                </div>
                <div>
                    <h3 className="text-base font-bold text-slate-900">Hapus Curhat?</h3>
                    <p className="text-xs text-slate-500">Ini nggak bisa dibalikin ya</p>
                </div>
            </div>
            <div className="bg-slate-50 rounded-2xl p-3 mb-5 max-h-24 overflow-y-auto">
                <p className="text-xs text-slate-600 line-clamp-4">{modal.text}</p>
            </div>
            <div className="flex gap-3">
                <button onClick={onCancel}
                    className="flex-1 px-4 py-2.5 rounded-2xl border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors">
                    Batal
                </button>
                <button onClick={onConfirm}
                    className="flex-1 px-4 py-2.5 rounded-2xl bg-rose-500 text-white text-sm font-medium hover:bg-rose-600 transition-colors flex items-center justify-center gap-2">
                    <Trash2 size={15} /> Hapus
                </button>
            </div>
        </div>
    </div>
);

// ─── Main Component ────────────────────────────────────────────────────────────
const Curhat = () => {
    const navigate = useNavigate();
    const { journals, addJournal, deleteJournal, addToast } = useGlowly();
    const textareaRef = useRef(null);
    const fileInputRef = useRef(null);

    const [text, setText] = useState('');
    const [template, setTemplate] = useState('kepikiran');
    const [tags, setTags] = useState('');
    const [insight, setInsight] = useState(null);
    const [stickers, setStickers] = useState([]);
    const [imageFile, setImageFile] = useState(null);
    const [viewModal, setViewModal] = useState(null);
    const [deleteModal, setDeleteModal] = useState(null);

    const cfg = TEMPLATE_CONFIG[template];
    const TemplateIcon = cfg.icon;

    // Insert sticker at cursor
    const insertSticker = (sticker) => {
        const ta = textareaRef.current;
        if (!ta) { setText(t => t + sticker); setStickers(s => [...s, sticker]); return; }
        const start = ta.selectionStart;
        const end = ta.selectionEnd;
        const next = text.substring(0, start) + sticker + text.substring(end);
        setText(next);
        setStickers(s => [...s, sticker]);
        setTimeout(() => { ta.focus(); ta.setSelectionRange(start + sticker.length, start + sticker.length); }, 0);
    };

    // Image upload (simple, no compressor dependency)
    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) return addToast('Pilih file gambar ya.', 'warning');
        if (file.size > 5 * 1024 * 1024) return addToast('Gambar max 5MB ya.', 'warning');
        setImageFile(file);
        addToast('Gambar siap! 📷', 'success');
    };

    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        if (!text.trim()) return addToast('Tulis dulu ya isi curhatnya.', 'warning');
        setSaving(true);
        try {
            const tagList = tags.split(',').map(t => t.trim()).filter(Boolean);
            await addJournal({ template, text, tags: tagList, stickers, imageUrl: null });
            setText(''); setTags(''); setInsight(null); setStickers([]);
        } catch {
            addToast('Gagal menyimpan. Coba lagi.', 'error');
        } finally {
            setSaving(false);
        }
    };

    const confirmDelete = (id, txt) => { setDeleteModal({ id, text: txt }); setViewModal(null); };
    const handleDelete = () => { if (!deleteModal) return; deleteJournal(deleteModal.id); addToast('Curhat dihapus.', 'info'); setDeleteModal(null); };

    const insertPrompt = () => {
        const prompts = {
            kepikiran: 'Aku lagi kepikiran soal…\nYang bikin aku kepikiran gini karena…\nHal kecil yang bisa aku lakukan hari ini…',
            capek: 'Aku capek karena…\nYang aku butuhin sekarang…\nSatu hal kecil yang bisa aku lepas dulu…',
            syukur: '3 hal yang aku syukuri hari ini:\n1)\n2)\n3)\nKenapa itu penting buat aku…',
            fokus: 'Fokusku minggu ini adalah…\nKarena…\nHambatan yang mungkin muncul…\nCara ngatasinnya…',
        };
        setText(t => (t ? t + '\n\n' : '') + prompts[template]);
    };

    const analyzeJournal = () => {
        if (!text.trim()) return addToast('Tulis dulu ya.', 'warning');
        const lower = text.toLowerCase();
        let theme = 'campur-campur (normal)', tip = 'Tutup curhat dengan 1 langkah kecil untuk besok.';
        if (lower.includes('capek') || lower.includes('burnout') || lower.includes('lelah')) {
            theme = 'capek / burnout'; tip = 'Turunin target jadi 1 hal penting. Sisanya bonus. Istirahat itu strategi, bukan gagal.';
        } else if (lower.includes('takut') || lower.includes('cemas') || lower.includes('overthink')) {
            theme = 'overthinking'; tip = 'Tulis 3 hal yang bisa kamu kontrol hari ini. Pilih 1 yang paling kecil buat dieksekusi.';
        }
        setInsight(`Tema: ${theme}. Saran Glowly: ${tip}`);
    };

    return (
        <>
            <section className="page glass soft rounded-3xl border border-slate-200 p-5 lg:p-6 animate-fade-in relative overflow-hidden">
                {/* Ambient bg */}
                <div className={`absolute top-0 right-0 w-56 h-56 bg-gradient-to-br ${cfg.gradient} opacity-5 rounded-full blur-3xl -z-10`} />

                {/* Header */}
                <div className="flex items-center justify-between mb-5">
                    <div>
                        <h2 className="text-xl font-black text-slate-900">💬 Ruang Curhat</h2>
                        <p className="text-xs text-slate-500 mt-0.5">Nggak harus rapi. Tulis aja dulu.</p>
                    </div>
                    <button onClick={() => navigate('/app/home')}
                        className="btn btn-ghost bg-white/50 border border-slate-200 flex items-center gap-1.5 text-sm hover:scale-105 transition-transform">
                        <ChevronLeft size={15} /> Kembali
                    </button>
                </div>

                <div className="grid lg:grid-cols-[1fr_340px] gap-5">
                    {/* ── Editor ── */}
                    <div className="space-y-4">
                        <div className="rounded-2xl border border-slate-200 bg-white/70 p-4 backdrop-blur-sm">
                            {/* Template + Prompt */}
                            <div className="flex flex-wrap items-center gap-2 justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-slate-500 font-semibold">Template:</span>
                                    <select value={template} onChange={e => setTemplate(e.target.value)}
                                        className="rounded-xl border border-slate-200 px-2.5 py-1.5 bg-white/80 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all">
                                        {Object.entries(TEMPLATE_CONFIG).map(([k, v]) => (
                                            <option key={k} value={k}>{v.label}</option>
                                        ))}
                                    </select>
                                </div>
                                <button onClick={insertPrompt}
                                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors">
                                    <TemplateIcon size={12} /> Bantu mulai
                                </button>
                            </div>

                            {/* Textarea */}
                            <textarea ref={textareaRef} value={text} onChange={e => setText(e.target.value)} rows={10}
                                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 bg-white/85 text-sm focus:outline-none focus:ring-4 focus:ring-indigo-100 transition-shadow resize-none"
                                placeholder="Nggak usah pinter. Nggak usah rapi. Tulis aja…" />

                            {/* Tags + Actions */}
                            <div className="mt-3 flex flex-col sm:flex-row gap-2 sm:items-center justify-between">
                                <input value={tags} onChange={e => setTags(e.target.value)}
                                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 bg-white/85 text-xs"
                                    placeholder="Tag: kuliah, kerja, keluarga" />
                                <div className="flex gap-2 shrink-0">
                                    <button onClick={handleSave} disabled={saving}
                                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:brightness-110 disabled:opacity-60 transition-all">
                                        {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                                        {saving ? 'Menyimpan...' : 'Simpan'}
                                    </button>
                                    <button onClick={analyzeJournal}
                                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-sm font-semibold hover:bg-indigo-100 transition-colors">
                                        <Sparkles size={14} /> Insight
                                    </button>
                                </div>
                            </div>

                            {/* Insight */}
                            {insight && (
                                <div className="mt-3 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/50 p-3 animate-fade-in">
                                    <p className="text-[10px] font-black text-indigo-700 uppercase tracking-widest mb-1">🧠 Glowly Insight</p>
                                    <p className="text-xs text-indigo-900 leading-relaxed">{insight}</p>
                                </div>
                            )}
                        </div>

                        {/* Sticker + Image row */}
                        <div className="grid sm:grid-cols-2 gap-3">
                            <div className="rounded-2xl border border-slate-200 bg-white/70 p-3 backdrop-blur-sm">
                                <p className="text-xs font-bold text-slate-700 mb-2">🎭 Sticker <span className="font-normal text-slate-400">(klik di teks dulu)</span></p>
                                <StickerPicker onSelect={insertSticker} />
                            </div>
                            <div className="rounded-2xl border border-slate-200 bg-white/70 p-3 backdrop-blur-sm">
                                {/* Coming Soon - Photo Feature */}
                                <div className="relative rounded-xl overflow-hidden border-2 border-dashed border-slate-200 p-5 text-center bg-slate-50/50">
                                    {/* Lock overlay */}
                                    <div className="absolute top-2 right-2">
                                        <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 uppercase tracking-wide">
                                            ✨ Premium
                                        </span>
                                    </div>
                                    <div className="flex flex-col items-center gap-2 py-1">
                                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
                                            <Lock size={18} className="text-slate-400" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-600">📷 Tambah Foto</p>
                                            <p className="text-[10px] text-slate-400 mt-0.5">Coming Soon — segera hadir!</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ── Journal History (Scrapbook) ── */}
                    <div className="rounded-2xl border border-slate-200 bg-white/60 p-4 flex flex-col h-[680px] backdrop-blur-sm">
                        <div className="flex items-center gap-2 mb-0.5">
                            <BookOpen size={16} className="text-slate-600" />
                            <p className="font-bold text-slate-900 text-sm">Jurnal Kamu</p>
                        </div>
                        <p className="text-[11px] text-slate-400 mb-4">Klik untuk buka halaman</p>

                        <div className="overflow-y-auto flex-1 pr-1 no-scrollbar" style={{ paddingTop: '0.75rem' }}>
                            {(!journals || journals.length === 0) && (
                                <div className="text-center py-10">
                                    <span className="text-4xl">📖</span>
                                    <p className="text-xs text-slate-400 italic mt-3">Belum ada curhat.<br />Mulai tulis yuk!</p>
                                </div>
                            )}
                            {journals?.map(j => (
                                <JournalCard key={j.id} journal={j} onView={setViewModal} />
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Modals */}
            {viewModal && (
                <JournalModal
                    journal={viewModal}
                    onClose={() => setViewModal(null)}
                    onDelete={confirmDelete}
                />
            )}
            {deleteModal && (
                <DeleteModal
                    modal={deleteModal}
                    onCancel={() => setDeleteModal(null)}
                    onConfirm={handleDelete}
                />
            )}
        </>
    );
};

export default Curhat;
