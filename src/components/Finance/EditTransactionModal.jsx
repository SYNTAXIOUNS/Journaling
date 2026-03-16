import React, { useState } from 'react';
import { X, TrendingUp, TrendingDown, Calendar, FileText, CreditCard, RefreshCw, Tag } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { useGlowly } from '../../context/GlowlyContext';

const paymentMethods = ['Tunai', 'Transfer Bank', 'Kartu Debit', 'Kartu Kredit', 'Dompet Digital', 'Lainnya'];

const EditTransactionModal = ({ transaction, onClose }) => {
  const { categories, updateTransaction } = useFinance();
  const { addToast } = useGlowly();

  const [type, setType] = useState(transaction.type);
  const [amount, setAmount] = useState(String(transaction.amount || ''));
  const [category, setCategory] = useState(transaction.category || '');
  const [date, setDate] = useState(transaction.date || transaction.createdAt?.slice(0, 10) || new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState(transaction.notes || '');
  const [paymentMethod, setPaymentMethod] = useState(transaction.paymentMethod || 'Transfer Bank');
  const [tags, setTags] = useState((transaction.tags || []).join(', '));
  const [isRecurring, setIsRecurring] = useState(transaction.isRecurring || false);
  const [recurringPeriod, setRecurringPeriod] = useState(transaction.recurringPeriod || 'monthly');

  const filteredCategories = categories.filter(c => c.type === type || c.type === 'both');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || !category) { addToast('Jumlah dan kategori wajib diisi!', 'warning'); return; }
    updateTransaction(transaction.id, {
      type, amount: parseInt(amount, 10), category, date,
      notes: notes.slice(0, 200), paymentMethod,
      tags: tags.split(',').map(t => t.trim()).filter(Boolean),
      isRecurring, recurringPeriod: isRecurring ? recurringPeriod : null,
    });
    addToast('Transaksi berhasil diperbarui ✅', 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-4 bg-slate-900/30 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-lg animate-scale-in overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="p-6 pb-0">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-bold text-xl text-slate-900">Edit Transaksi</h2>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400"><X size={20} /></button>
          </div>
          <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl mb-5">
            <button type="button" onClick={() => { setType('expense'); setCategory(''); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${type === 'expense' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500'}`}>
              <TrendingDown size={15} /> Pengeluaran
            </button>
            <button type="button" onClick={() => { setType('income'); setCategory(''); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${type === 'income' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500'}`}>
              <TrendingUp size={15} /> Pemasukan
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="px-6 pb-6 overflow-y-auto max-h-[65vh] space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Jumlah</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">Rp</span>
              <input type="text" inputMode="numeric"
                value={amount ? parseInt(amount).toLocaleString('id-ID') : ''}
                onChange={e => setAmount(e.target.value.replace(/\D/g, ''))}
                placeholder="0" className="input-modern text-right text-2xl font-display font-bold pl-12 pr-4 py-4" autoFocus />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Kategori</label>
            <div className="grid grid-cols-3 gap-2">
              {filteredCategories.map(cat => (
                <button key={cat.id} type="button" onClick={() => setCategory(cat.id)}
                  className={`p-3 rounded-2xl border-2 text-center transition-all ${category === cat.id ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-slate-300 bg-white'}`}>
                  <div className="text-2xl mb-1">{cat.emoji}</div>
                  <div className="text-[11px] font-medium text-slate-600 leading-tight">{cat.label}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Tanggal</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} className="input-modern text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Pembayaran</label>
              <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} className="input-modern text-sm">
                {paymentMethods.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Catatan</label>
            <input type="text" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Contoh: Makan siang dengan tim..." className="input-modern text-sm" maxLength={200} />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block flex items-center gap-1.5"><Tag size={12} /> Tag (opsional, pisah dengan koma)</label>
            <input type="text" value={tags} onChange={e => setTags(e.target.value)} placeholder="Contoh: kerja, proyek, klien A" className="input-modern text-sm" />
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <RefreshCw size={15} className="text-slate-400" />
                <span className="text-sm font-semibold text-slate-700">Transaksi berulang?</span>
              </div>
              <button type="button" onClick={() => setIsRecurring(!isRecurring)}
                className={`w-11 h-6 rounded-full transition-colors relative ${isRecurring ? 'bg-indigo-500' : 'bg-slate-300'}`}>
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${isRecurring ? 'left-6' : 'left-1'}`} />
              </button>
            </div>
            {isRecurring && (
              <div className="mt-3 flex gap-2">
                {['weekly', 'monthly'].map(p => (
                  <button key={p} type="button" onClick={() => setRecurringPeriod(p)}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium border transition-all ${recurringPeriod === p ? 'border-indigo-400 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-500'}`}>
                    {p === 'weekly' ? 'Setiap Minggu' : 'Setiap Bulan'}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button type="submit"
            className="w-full py-4 rounded-2xl font-display font-bold text-white text-base transition-all active:scale-[0.98] bg-gradient-to-r from-indigo-500 to-indigo-600 shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40">
            ✅ Simpan Perubahan
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditTransactionModal;
