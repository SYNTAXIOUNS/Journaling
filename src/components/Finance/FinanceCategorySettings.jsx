import React, { useState } from 'react';
import { Plus, Edit2, Trash2, RotateCcw, X, Check } from 'lucide-react';
import { useFinance, DEFAULT_CATEGORIES } from '../../context/FinanceContext';
import { useGlowly } from '../../context/GlowlyContext';

const CATEGORY_EMOJIS = ['🍜','🚗','🛍️','💡','🎬','💊','📚','🏦','📈','💰','💻','🏢','📌','🎯','🏠','✈️','🎓','🏋️','🎮','🍕','☕','🎁','🐾','🌱','🏥','💈','🎨','🛒'];
const CATEGORY_COLORS = [
  { bg: 'bg-orange-100 text-orange-600', preview: 'bg-orange-300' },
  { bg: 'bg-blue-100 text-blue-600', preview: 'bg-blue-300' },
  { bg: 'bg-pink-100 text-pink-600', preview: 'bg-pink-300' },
  { bg: 'bg-yellow-100 text-yellow-600', preview: 'bg-yellow-300' },
  { bg: 'bg-purple-100 text-purple-600', preview: 'bg-purple-300' },
  { bg: 'bg-red-100 text-red-600', preview: 'bg-red-300' },
  { bg: 'bg-indigo-100 text-indigo-600', preview: 'bg-indigo-300' },
  { bg: 'bg-emerald-100 text-emerald-600', preview: 'bg-emerald-300' },
  { bg: 'bg-teal-100 text-teal-600', preview: 'bg-teal-300' },
  { bg: 'bg-cyan-100 text-cyan-600', preview: 'bg-cyan-300' },
  { bg: 'bg-violet-100 text-violet-600', preview: 'bg-violet-300' },
  { bg: 'bg-slate-100 text-slate-600', preview: 'bg-slate-300' },
];

const CategoryForm = ({ initial, onSave, onCancel }) => {
  const [label, setLabel] = useState(initial?.label || '');
  const [emoji, setEmoji] = useState(initial?.emoji || '📌');
  const [color, setColor] = useState(initial?.color || CATEGORY_COLORS[0].bg);
  const [type, setType] = useState(initial?.type || 'expense');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!label.trim()) return;
    onSave({ label: label.trim(), emoji, color, type });
  };

  return (
    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
      <div className="flex gap-3">
        <div className="flex-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Nama Kategori</label>
          <input type="text" value={label} onChange={e => setLabel(e.target.value)} placeholder="Contoh: Olahraga" className="input-modern text-sm" maxLength={30} autoFocus />
        </div>
        <div>
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Tipe</label>
          <select value={type} onChange={e => setType(e.target.value)} className="input-modern text-sm h-[46px]">
            <option value="expense">Pengeluaran</option>
            <option value="income">Pemasukan</option>
            <option value="both">Keduanya</option>
          </select>
        </div>
      </div>

      <div>
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Ikon</label>
        <div className="flex flex-wrap gap-2">
          {CATEGORY_EMOJIS.map(e => (
            <button key={e} type="button" onClick={() => setEmoji(e)}
              className={`w-9 h-9 rounded-xl text-lg transition-all ${emoji === e ? 'bg-indigo-100 ring-2 ring-indigo-400' : 'bg-white border border-slate-200 hover:bg-slate-50'}`}>
              {e}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Warna</label>
        <div className="flex gap-2 flex-wrap">
          {CATEGORY_COLORS.map((c, i) => (
            <button key={i} type="button" onClick={() => setColor(c.bg)}
              className={`w-8 h-8 rounded-full ${c.preview} transition-all ${color === c.bg ? 'ring-2 ring-offset-2 ring-indigo-500 scale-110' : 'hover:scale-105'}`} />
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <button type="button" onClick={handleSubmit} disabled={!label.trim()}
          className="flex-1 py-2.5 rounded-xl bg-indigo-500 text-white font-semibold text-sm hover:bg-indigo-600 disabled:opacity-40 transition-colors flex items-center justify-center gap-1.5">
          <Check size={15} /> {initial ? 'Simpan' : 'Tambahkan'}
        </button>
        <button type="button" onClick={onCancel}
          className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm hover:bg-slate-50 transition-colors">
          Batal
        </button>
      </div>
    </div>
  );
};

const FinanceCategorySettings = () => {
  const { categories, addCategory, updateCategory, deleteCategory, resetCategories } = useFinance();
  const { addToast } = useGlowly();
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filterType, setFilterType] = useState('all');

  const handleAdd = (data) => {
    addCategory(data);
    setShowAdd(false);
    addToast('Kategori baru ditambahkan! 🎉', 'success');
  };

  const handleUpdate = (id, data) => {
    updateCategory(id, data);
    setEditingId(null);
    addToast('Kategori diperbarui ✅', 'success');
  };

  const handleDelete = (id) => {
    deleteCategory(id);
    addToast('Kategori dihapus', 'info');
  };

  const handleReset = () => {
    if (window.confirm('Reset semua kategori ke default? Custom kategori akan hilang.')) {
      resetCategories();
      addToast('Kategori direset ke default', 'info');
    }
  };

  const filtered = categories.filter(c => filterType === 'all' || c.type === filterType || c.type === 'both');
  const defaultIds = new Set(DEFAULT_CATEGORIES.map(c => c.id));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-xl text-slate-900">Pengaturan Kategori</h2>
          <p className="text-sm text-slate-500">Kelola dan kustomisasi kategori transaksimu.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleReset} className="btn btn-secondary flex items-center gap-1.5 text-sm">
            <RotateCcw size={14} /> Reset
          </button>
          <button onClick={() => setShowAdd(true)} className="btn btn-primary flex items-center gap-1.5 text-sm">
            <Plus size={14} /> Tambah
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 p-1 bg-slate-100 rounded-2xl w-fit">
        {['all', 'expense', 'income'].map(t => (
          <button key={t} onClick={() => setFilterType(t)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${filterType === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
            {t === 'all' ? 'Semua' : t === 'expense' ? '💸 Pengeluaran' : '💰 Pemasukan'}
          </button>
        ))}
      </div>

      {showAdd && (
        <CategoryForm onSave={handleAdd} onCancel={() => setShowAdd(false)} />
      )}

      <div className="grid gap-3">
        {filtered.map(cat => (
          <div key={cat.id}>
            {editingId === cat.id ? (
              <CategoryForm initial={cat} onSave={(data) => handleUpdate(cat.id, data)} onCancel={() => setEditingId(null)} />
            ) : (
              <div className="card p-4 flex items-center gap-3 group hover:border-slate-300 transition-all">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl flex-shrink-0 ${cat.color?.split(' ')[0] || 'bg-slate-100'}`}>
                  {cat.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900">{cat.label}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${cat.type === 'income' ? 'bg-emerald-50 text-emerald-600' : cat.type === 'expense' ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-500'}`}>
                      {cat.type === 'income' ? 'Pemasukan' : cat.type === 'expense' ? 'Pengeluaran' : 'Keduanya'}
                    </span>
                    {defaultIds.has(cat.id) && <span className="text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">Default</span>}
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => setEditingId(cat.id)} className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all">
                    <Edit2 size={15} />
                  </button>
                  <button onClick={() => handleDelete(cat.id)} className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-all">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-600">
        💡 <strong>Tips:</strong> Tambahkan kategori kustom sesuai kebutuhan. Kategori default tidak bisa dihapus permanen, tapi bisa disesuaikan.
      </div>
    </div>
  );
};

export default FinanceCategorySettings;
