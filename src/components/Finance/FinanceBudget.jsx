import React, { useState } from 'react';
import { Edit2, Check, X, AlertTriangle } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { useGlowly } from '../../context/GlowlyContext';

const formatCurrency = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n || 0);

const BudgetBar = ({ budget, onUpdate }) => {
  const pct = budget.limit > 0 ? Math.min(100, (budget.spent / budget.limit) * 100) : 0;
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(String(budget.limit));

  const statusColor = pct >= 100 ? 'bg-rose-500' : pct >= 80 ? 'bg-amber-400' : 'bg-emerald-500';
  const textColor = pct >= 100 ? 'text-rose-600' : pct >= 80 ? 'text-amber-600' : 'text-emerald-600';

  const handleSave = () => {
    const num = parseInt(val.replace(/\D/g, ''), 10);
    if (num > 0) onUpdate(budget.id, num);
    setEditing(false);
  };

  return (
    <div className="card p-4 hover:border-slate-300 transition-all">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-xl">{budget.emoji}</div>
          <div>
            <p className="font-semibold text-slate-900 text-sm">{budget.label}</p>
            <p className={`text-xs font-bold ${textColor}`}>{pct.toFixed(0)}% terpakai</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {editing ? (
            <div className="flex items-center gap-1">
              <input
                type="text"
                inputMode="numeric"
                value={parseInt(val || 0).toLocaleString('id-ID')}
                onChange={e => setVal(e.target.value.replace(/\D/g, ''))}
                className="w-28 px-2 py-1 text-xs rounded-lg border border-indigo-300 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                autoFocus
              />
              <button onClick={handleSave} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg"><Check size={14} /></button>
              <button onClick={() => setEditing(false)} className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg"><X size={14} /></button>
            </div>
          ) : (
            <button onClick={() => setEditing(true)} className="p-1.5 text-slate-300 hover:text-indigo-500 hover:bg-indigo-50 rounded-lg transition-colors">
              <Edit2 size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden mb-2">
        <div
          className={`h-full rounded-full transition-all duration-700 ${statusColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="flex justify-between items-center">
        <span className="text-xs text-slate-500">{formatCurrency(budget.spent)} dipakai</span>
        <span className="text-xs font-semibold text-slate-700">dari {formatCurrency(budget.limit)}</span>
      </div>

      {pct >= 80 && pct < 100 && (
        <div className="mt-3 flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-100 px-3 py-2 rounded-xl">
          <AlertTriangle size={13} />
          <span>Budget hampir habis. Pertimbangkan untuk membatasi pengeluaran ini.</span>
        </div>
      )}
      {pct >= 100 && (
        <div className="mt-3 flex items-center gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-100 px-3 py-2 rounded-xl">
          <AlertTriangle size={13} />
          <span>Budget sudah melebihi batas bulan ini!</span>
        </div>
      )}
    </div>
  );
};

const FinanceBudget = () => {
  const { spendingByCategory, updateBudget, totalExpense, budgets } = useFinance();
  const totalLimit = budgets.reduce((s, b) => s + b.limit, 0);
  const overallPct = totalLimit > 0 ? Math.min(100, (totalExpense / totalLimit) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Overview */}
      <div className="card p-5 bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-100">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-1">Total Budget Bulan Ini</p>
            <p className="font-display font-bold text-3xl text-slate-900">{formatCurrency(totalLimit)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500 mb-0.5">Terpakai</p>
            <p className={`font-display font-bold text-xl ${overallPct >= 100 ? 'text-rose-600' : overallPct >= 80 ? 'text-amber-600' : 'text-emerald-600'}`}>
              {overallPct.toFixed(0)}%
            </p>
          </div>
        </div>
        <div className="h-3 bg-white/60 rounded-full overflow-hidden border border-indigo-100">
          <div
            className={`h-full rounded-full transition-all duration-700 ${overallPct >= 100 ? 'bg-rose-500' : overallPct >= 80 ? 'bg-amber-400' : 'bg-indigo-500'}`}
            style={{ width: `${overallPct}%` }}
          />
        </div>
        <p className="text-xs text-slate-500 mt-2">
          {formatCurrency(totalExpense)} dari {formatCurrency(totalLimit)} total budget
        </p>
      </div>

      <div className="flex items-center gap-2">
        <h3 className="font-display font-bold text-slate-900 text-lg">Budget per Kategori</h3>
        <span className="text-xs text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">Klik ✏️ untuk ubah limit</span>
      </div>

      <div className="space-y-3">
        {spendingByCategory.map(cat => (
          <BudgetBar key={cat.id} budget={cat} onUpdate={updateBudget} />
        ))}
      </div>

      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-600">
        💡 <strong>Tips:</strong> Atur budget realistis berdasarkan pemasukan. Idealnya, pengeluaran tidak lebih dari 80% pemasukan.
      </div>
    </div>
  );
};

export default FinanceBudget;
