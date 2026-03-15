import React, { useState } from 'react';
import { Plus, Target, Trash2, X, Check } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { useGlowly } from '../../context/GlowlyContext';

const formatCurrency = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n || 0);

const GOAL_EMOJIS = ['🏠', '✈️', '💻', '📱', '🎓', '🚗', '💍', '📺', '🏋️', '🌍', '💰', '🛡️'];

const AddGoalModal = ({ onClose }) => {
  const { addSavingsGoal } = useFinance();
  const { addToast } = useGlowly();
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [deadline, setDeadline] = useState('');
  const [emoji, setEmoji] = useState('🏠');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !target) { addToast('Nama dan target dana wajib diisi!', 'warning'); return; }
    addSavingsGoal({ name, target: parseInt(target.replace(/\D/g, ''), 10), deadline, emoji });
    addToast('Target tabungan ditambahkan! 🎯', 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/30 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-md animate-scale-in p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-bold text-xl text-slate-900">Tambah Target Tabungan</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Pilih Ikon</label>
            <div className="grid grid-cols-6 gap-2">
              {GOAL_EMOJIS.map(e => (
                <button key={e} type="button" onClick={() => setEmoji(e)}
                  className={`h-11 rounded-xl text-2xl transition-all ${emoji === e ? 'bg-indigo-50 ring-2 ring-indigo-400' : 'bg-slate-50 hover:bg-slate-100'}`}>
                  {e}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Nama Target</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Contoh: Dana Darurat, Liburan Jepang..." className="input-modern" maxLength={60} required />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Target Dana (Rp)</label>
            <input
              type="text"
              inputMode="numeric"
              value={target ? parseInt(target).toLocaleString('id-ID') : ''}
              onChange={e => setTarget(e.target.value.replace(/\D/g, ''))}
              placeholder="0"
              className="input-modern font-display text-xl"
              required
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Target Tanggal (opsional)</label>
            <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className="input-modern" />
          </div>

          <button type="submit" className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-display font-bold shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all active:scale-[0.98]">
            🎯 Buat Target Tabungan
          </button>
        </form>
      </div>
    </div>
  );
};

const AddFundsModal = ({ goal, onClose }) => {
  const { contributeToGoal } = useFinance();
  const { addToast } = useGlowly();
  const [amount, setAmount] = useState('');
  const remaining = goal.target - (goal.saved || 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    const num = parseInt(amount.replace(/\D/g, ''), 10);
    if (!num || num <= 0) { addToast('Masukkan jumlah yang valid!', 'warning'); return; }
    contributeToGoal(goal.id, Math.min(num, remaining));
    addToast(`+${formatCurrency(num)} ditambahkan ke ${goal.name} 🎉`, 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/30 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-sm animate-scale-in p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{goal.emoji}</span>
            <div>
              <h3 className="font-display font-bold text-slate-900">{goal.name}</h3>
              <p className="text-xs text-slate-400">Sisa: {formatCurrency(remaining)}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            inputMode="numeric"
            value={amount ? parseInt(amount).toLocaleString('id-ID') : ''}
            onChange={e => setAmount(e.target.value.replace(/\D/g, ''))}
            placeholder="Jumlah kontribusi (Rp)"
            className="input-modern font-display text-xl text-center"
            autoFocus
          />
          <div className="grid grid-cols-3 gap-2">
            {[50000, 100000, 500000].map(q => (
              <button key={q} type="button" onClick={() => setAmount(String(q))}
                className="py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 transition-all">
                +{(q / 1000).toFixed(0)}rb
              </button>
            ))}
          </div>
          <button type="submit" className="w-full py-3.5 rounded-2xl bg-emerald-500 text-white font-bold transition-all hover:bg-emerald-600 active:scale-[0.98]">
            Tambahkan Dana
          </button>
        </form>
      </div>
    </div>
  );
};

const FinanceSavings = () => {
  const { savingsGoals, deleteGoal } = useFinance();
  const { addToast } = useGlowly();
  const [showAddModal, setShowAddModal] = useState(false);
  const [fundingGoal, setFundingGoal] = useState(null);

  const handleDelete = (id) => {
    deleteGoal(id);
    addToast('Target tabungan dihapus', 'info');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-xl text-slate-900">Target Tabunganku</h2>
          <p className="text-sm text-slate-500">Tetapkan tujuan, raih satu per satu.</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="btn btn-primary flex items-center gap-2">
          <Plus size={16} /> Tambah Target
        </button>
      </div>

      {savingsGoals.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="text-5xl mb-4">🎯</div>
          <h3 className="font-display font-bold text-xl text-slate-900 mb-2">Belum ada target tabungan</h3>
          <p className="text-slate-500 text-sm max-w-xs mb-6">Mulai dengan menetapkan tujuan keuanganmu. Dana darurat, liburan, gadget baru — apapun itu!</p>
          <button onClick={() => setShowAddModal(true)} className="btn btn-primary flex items-center gap-2">
            <Target size={16} /> Mulai Target Pertamamu
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {savingsGoals.map(goal => {
            const saved = goal.saved || 0;
            const pct = goal.target > 0 ? Math.min(100, (saved / goal.target) * 100) : 0;
            const completed = pct >= 100;
            const daysLeft = goal.deadline ? Math.ceil((new Date(goal.deadline) - new Date()) / 86400000) : null;

            return (
              <div key={goal.id} className={`card p-5 group relative ${completed ? 'border-emerald-200 bg-emerald-50/50' : ''}`}>
                {completed && (
                  <div className="absolute top-3 right-3 w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/25">
                    <Check size={14} />
                  </div>
                )}

                <div className="flex items-start gap-3 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-2xl shadow-sm">{goal.emoji}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-bold text-slate-900 truncate">{goal.name}</h3>
                    {goal.deadline && (
                      <p className={`text-xs mt-0.5 ${daysLeft !== null && daysLeft < 30 ? 'text-amber-600 font-semibold' : 'text-slate-400'}`}>
                        {daysLeft !== null && daysLeft > 0 ? `${daysLeft} hari lagi` : completed ? '✅ Tercapai!' : 'Sudah lewat deadline'}
                      </p>
                    )}
                  </div>
                </div>

                {/* Progress with circular indicator */}
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-slate-700">{formatCurrency(saved)}</span>
                    <span className={`text-sm font-bold ${completed ? 'text-emerald-600' : 'text-indigo-600'}`}>{pct.toFixed(0)}%</span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${completed ? 'bg-emerald-500' : 'bg-gradient-to-r from-indigo-500 to-purple-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-400 mt-1.5">dari {formatCurrency(goal.target)}</p>
                </div>

                {!completed && (
                  <p className="text-xs text-slate-500 mb-4">Sisa yang dibutuhkan: <strong className="text-slate-900">{formatCurrency(goal.target - saved)}</strong></p>
                )}

                <div className="flex gap-2">
                  {!completed && (
                    <button
                      onClick={() => setFundingGoal(goal)}
                      className="flex-1 py-2.5 rounded-xl bg-emerald-500 text-white text-sm font-semibold hover:bg-emerald-600 transition-colors active:scale-[0.98]"
                    >
                      + Tambah Dana
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(goal.id)}
                    className="p-2.5 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200 hover:bg-rose-50 transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showAddModal && <AddGoalModal onClose={() => setShowAddModal(false)} />}
      {fundingGoal && <AddFundsModal goal={fundingGoal} onClose={() => setFundingGoal(null)} />}
    </div>
  );
};

export default FinanceSavings;
