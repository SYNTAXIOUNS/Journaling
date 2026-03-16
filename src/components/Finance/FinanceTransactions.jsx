import React, { useState } from 'react';
import { Search, Trash2, Plus, Edit2 } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { useGlowly } from '../../context/GlowlyContext';
import EditTransactionModal from './EditTransactionModal';

const formatCurrency = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n || 0);

const FinanceTransactions = ({ onAdd }) => {
  const { transactions, categories, deleteTransaction } = useFinance();
  const { addToast } = useGlowly();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [editingTx, setEditingTx] = useState(null);

  const filtered = transactions.filter(t => {
    const cat = categories.find(c => c.id === t.category);
    const matchSearch = !search || (t.notes || '').toLowerCase().includes(search.toLowerCase()) || (cat?.label || '').toLowerCase().includes(search.toLowerCase()) || (t.tags || []).some(g => g.toLowerCase().includes(search.toLowerCase()));
    const matchType = filterType === 'all' || t.type === filterType;
    const matchCat = filterCategory === 'all' || t.category === filterCategory;
    return matchSearch && matchType && matchCat;
  });

  const grouped = filtered.reduce((acc, t) => {
    const key = (t.date || t.createdAt || '').slice(0, 10);
    if (!acc[key]) acc[key] = [];
    acc[key].push(t);
    return acc;
  }, {});
  const sortedKeys = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  const formatDateLabel = (key) => {
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (key === today) return 'Hari Ini';
    if (key === yesterday) return 'Kemarin';
    return new Date(key).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
  };

  const handleDelete = (id) => {
    deleteTransaction(id);
    addToast('Transaksi dihapus', 'info');
  };

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="card p-4 space-y-3">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="text" placeholder="Cari transaksi, tag, atau kategori..." value={search} onChange={e => setSearch(e.target.value)} className="input-modern pl-10 text-sm" />
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {['all', 'expense', 'income'].map(t => (
            <button key={t} onClick={() => setFilterType(t)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${filterType === t ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
              {t === 'all' ? 'Semua' : t === 'expense' ? '💸 Pengeluaran' : '💰 Pemasukan'}
            </button>
          ))}
          <div className="w-px bg-slate-200 flex-shrink-0" />
          {categories.filter(c => c.type === 'expense' || c.type === 'both').slice(0, 8).map(cat => (
            <button key={cat.id} onClick={() => setFilterCategory(filterCategory === cat.id ? 'all' : cat.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${filterCategory === cat.id ? 'bg-indigo-100 text-indigo-700 border border-indigo-200' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
              {cat.emoji} {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Count */}
      {transactions.length > 0 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-400">{filtered.length} transaksi ditemukan</p>
          <button onClick={onAdd} className="text-xs text-indigo-600 font-semibold hover:text-indigo-700 flex items-center gap-1">
            <Plus size={13} /> Tambah
          </button>
        </div>
      )}

      {/* Transaction List */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-4xl mb-3">{transactions.length === 0 ? '📭' : '🔍'}</p>
          <h3 className="font-display font-bold text-slate-900 mb-1">{transactions.length === 0 ? 'Belum ada transaksi' : 'Tidak ditemukan'}</h3>
          <p className="text-sm text-slate-500 mb-5">{transactions.length === 0 ? 'Mulai catat pengeluaran atau pemasukanmu.' : 'Coba ubah filter pencarian.'}</p>
          {transactions.length === 0 && (
            <button onClick={onAdd} className="btn btn-primary flex items-center gap-2">
              <Plus size={16} /> Tambah Transaksi Pertama
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {sortedKeys.map(key => {
            const dayTotal = grouped[key].reduce((s, t) => t.type === 'income' ? s + t.amount : s - t.amount, 0);
            return (
              <div key={key}>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">{formatDateLabel(key)}</p>
                  <span className={`text-xs font-bold ${dayTotal >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                    {dayTotal >= 0 ? '+' : ''}{formatCurrency(dayTotal)}
                  </span>
                </div>
                <div className="space-y-2">
                  {grouped[key].map(t => {
                    const cat = categories.find(c => c.id === t.category);
                    return (
                      <div key={t.id} className="card p-4 flex items-center gap-3 group hover:border-slate-300 transition-all">
                        <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl flex-shrink-0 ${cat?.color?.split(' ')[0] || 'bg-slate-100'}`}>
                          {cat?.emoji || '📌'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-slate-900 text-sm truncate">{t.notes || cat?.label || 'Transaksi'}</p>
                          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                            <span className="text-[11px] text-slate-400">{cat?.label}</span>
                            {t.paymentMethod && <><span className="text-[11px] text-slate-300">·</span><span className="text-[11px] text-slate-400">{t.paymentMethod}</span></>}
                            {(t.tags || []).map(g => (
                              <span key={g} className="text-[10px] bg-slate-100 text-slate-500 border border-slate-200 px-1.5 py-0.5 rounded-full">#{g}</span>
                            ))}
                            {t.isRecurring && <span className="text-[10px] bg-indigo-50 text-indigo-500 border border-indigo-100 px-1.5 py-0.5 rounded-full font-medium">Berulang</span>}
                          </div>
                        </div>
                        <span className={`font-display font-bold text-sm flex-shrink-0 ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-500'}`}>
                          {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                        </span>
                        <div className="flex gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => setEditingTx(t)} className="p-1.5 rounded-lg text-slate-300 hover:text-indigo-500 hover:bg-indigo-50 transition-all">
                            <Edit2 size={14} />
                          </button>
                          <button onClick={() => handleDelete(t.id)} className="p-1.5 rounded-lg text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-all">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editingTx && <EditTransactionModal transaction={editingTx} onClose={() => setEditingTx(null)} />}
    </div>
  );
};

export default FinanceTransactions;
