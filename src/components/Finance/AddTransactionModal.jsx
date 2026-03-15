import React, { useState } from 'react';
import { X, TrendingUp, TrendingDown, Calendar, FileText, CreditCard, RefreshCw } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { useGlowly } from '../../context/GlowlyContext';

const formatCurrency = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n || 0);

const paymentMethods = ['Tunai', 'Transfer Bank', 'Kartu Debit', 'Kartu Kredit', 'Dompet Digital', 'Lainnya'];

const AddTransactionModal = ({ onClose, initialType = 'expense' }) => {
  const { categories, addTransaction } = useFinance();
  const { addToast } = useGlowly();
  const [type, setType] = useState(initialType);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Transfer Bank');
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringPeriod, setRecurringPeriod] = useState('monthly');

  const filteredCategories = categories.filter(c => c.type === type || c.type === 'both');

  const handleAmountInput = (e) => {
    const raw = e.target.value.replace(/\D/g, '');
    setAmount(raw);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || !category) {
      addToast('Jumlah dan kategori wajib diisi!', 'warning');
      return;
    }
    addTransaction({
      type, amount: parseInt(amount, 10), category, date,
      notes: notes.slice(0, 200), paymentMethod,
      isRecurring, recurringPeriod: isRecurring ? recurringPeriod : null,
    });
    addToast(type === 'expense' ? 'Pengeluaran berhasil dicatat 📝' : 'Pemasukan berhasil dicatat 💰', 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-4 bg-slate-900/30 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-lg animate-scale-in overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 pb-0">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display font-bold text-xl text-slate-900">Catat Transaksi</h2>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Type Toggle */}
          <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => { setType('expense'); setCategory(''); }}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all ${type === 'expense' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500'}`}
            >
              <TrendingDown size={16} /> Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => { setType('income'); setCategory(''); }}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all ${type === 'income' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500'}`}
            >
              <TrendingUp size={16} /> Pemasukan
            </button>
          </div>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="px-6 pb-6 overflow-y-auto max-h-[65vh] space-y-5">
          {/* Amount */}
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Jumlah</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-lg">Rp</span>
              <input
                type="text"
                inputMode="numeric"
                value={amount ? parseInt(amount).toLocaleString('id-ID') : ''}
                onChange={handleAmountInput}
                placeholder="0"
                className="input-modern text-right text-2xl font-display font-bold pl-12 pr-4 py-4"
                autoFocus
              />
            </div>
          </div>

          {/* Category Grid */}
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 block">Kategori</label>
            <div className="grid grid-cols-3 gap-2">
              {filteredCategories.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`p-3 rounded-2xl border-2 text-center transition-all ${
                    category === cat.id ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="text-2xl mb-1">{cat.emoji}</div>
                  <div className="text-[11px] font-medium text-slate-600 leading-tight">{cat.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Date & Payment Method */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block flex items-center gap-1.5"><Calendar size={12} /> Tanggal</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} className="input-modern text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block flex items-center gap-1.5"><CreditCard size={12} /> Pembayaran</label>
              <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} className="input-modern text-sm">
                {paymentMethods.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block flex items-center gap-1.5"><FileText size={12} /> Catatan (opsional)</label>
            <input
              type="text"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Contoh: Makan siang dengan tim..."
              className="input-modern text-sm"
              maxLength={200}
            />
          </div>

          {/* Recurring */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <RefreshCw size={16} className="text-slate-400" />
                <span className="text-sm font-semibold text-slate-700">Transaksi berulang?</span>
              </div>
              <button
                type="button"
                onClick={() => setIsRecurring(!isRecurring)}
                className={`w-11 h-6 rounded-full transition-colors relative ${isRecurring ? 'bg-indigo-500' : 'bg-slate-300'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${isRecurring ? 'left-6' : 'left-1'}`} />
              </button>
            </div>
            {isRecurring && (
              <div className="mt-3 flex gap-2">
                {['weekly', 'monthly'].map(p => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setRecurringPeriod(p)}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium border transition-all ${recurringPeriod === p ? 'border-indigo-400 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-500'}`}
                  >
                    {p === 'weekly' ? 'Setiap Minggu' : 'Setiap Bulan'}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            className={`w-full py-4 rounded-2xl font-display font-bold text-white text-lg transition-all active:scale-[0.98] ${
              type === 'expense'
                ? 'bg-gradient-to-r from-rose-500 to-pink-500 shadow-lg shadow-rose-500/25 hover:shadow-rose-500/40'
                : 'bg-gradient-to-r from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40'
            }`}
          >
            {type === 'expense' ? '💸 Simpan Pengeluaran' : '💰 Simpan Pemasukan'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddTransactionModal;
