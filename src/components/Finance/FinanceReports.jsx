import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { Sparkles, TrendingUp, TrendingDown } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';

const formatCurrency = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n || 0);
const formatShort = (n) => { if (n >= 1000000) return `${(n / 1000000).toFixed(1)}jt`; if (n >= 1000) return `${(n / 1000).toFixed(0)}rb`; return n; };

const CustomBarTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl px-3 py-2 shadow-lg text-xs">
        <p className="font-bold text-slate-700 mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.fill }} className="font-medium">{p.name}: {formatCurrency(p.value)}</p>
        ))}
      </div>
    );
  }
  return null;
};

const FinanceReports = () => {
  const { transactions, categories, totalIncome, totalExpense, spendingByCategory } = useFinance();

  // Monthly summary for last 6 months
  const monthlySummary = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    const monthKey = d.toISOString().slice(0, 7);
    const label = d.toLocaleDateString('id-ID', { month: 'short' });
    const income = transactions.filter(t => t.type === 'income' && (t.date || t.createdAt || '').slice(0, 7) === monthKey).reduce((s, t) => s + t.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense' && (t.date || t.createdAt || '').slice(0, 7) === monthKey).reduce((s, t) => s + t.amount, 0);
    return { label, income, expense, net: income - expense };
  });

  const savingsRate = totalIncome > 0 ? Math.max(0, ((totalIncome - totalExpense) / totalIncome) * 100) : 0;
  const topSpendingCats = spendingByCategory.filter(c => c.spent > 0).sort((a, b) => b.spent - a.spent);

  const insights = [];
  if (savingsRate >= 20) insights.push({ type: 'positive', emoji: '🎉', text: `Rasio tabunganmu ${savingsRate.toFixed(0)}%! Kamu mengelola keuangan dengan sangat baik.` });
  else if (savingsRate > 0) insights.push({ type: 'neutral', emoji: '💡', text: `Rasio tabunganmu ${savingsRate.toFixed(0)}%. Coba tingkatkan ke 20% untuk keuangan yang lebih sehat.` });
  else if (totalIncome > 0) insights.push({ type: 'warning', emoji: '⚠️', text: 'Kamu belum menyisakan tabungan bulan ini. Coba kurangi pengeluaran yang tidak mendesak.' });

  if (topSpendingCats.length > 0) {
    const top = topSpendingCats[0];
    insights.push({ type: 'neutral', emoji: '📊', text: `${top.emoji} ${top.label} adalah pengeluaran terbesar bulan ini: ${formatCurrency(top.spent)}.` });
  }

  const BAR_COLORS_INCOME = '#10b981';
  const BAR_COLORS_EXPENSE = '#f43f5e';

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="card p-4">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Total Pemasukan</p>
          <p className="font-display font-bold text-2xl text-emerald-600">{formatCurrency(totalIncome)}</p>
          <p className="text-xs text-slate-400 mt-1">Bulan ini</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Total Pengeluaran</p>
          <p className="font-display font-bold text-2xl text-rose-500">{formatCurrency(totalExpense)}</p>
          <p className="text-xs text-slate-400 mt-1">Bulan ini</p>
        </div>
        <div className="card p-4 col-span-2 md:col-span-1">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Rasio Tabungan</p>
          <p className={`font-display font-bold text-2xl ${savingsRate >= 20 ? 'text-emerald-600' : savingsRate > 0 ? 'text-amber-600' : 'text-rose-500'}`}>
            {savingsRate.toFixed(1)}%
          </p>
          <p className="text-xs text-slate-400 mt-1">Target ideal: ≥20%</p>
        </div>
      </div>

      {/* Monthly Bar Chart */}
      <div className="card p-5">
        <h3 className="font-display font-bold text-slate-900 mb-4">Pemasukan vs Pengeluaran — 6 Bulan</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={monthlySummary} margin={{ top: 5, right: 5, left: -20, bottom: 0 }} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={formatShort} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomBarTooltip />} />
            <Bar dataKey="income" name="Pemasukan" fill={BAR_COLORS_INCOME} radius={[6, 6, 0, 0]} maxBarSize={28} />
            <Bar dataKey="expense" name="Pengeluaran" fill={BAR_COLORS_EXPENSE} radius={[6, 6, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
        <div className="flex gap-4 mt-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-500"><span className="w-3 h-3 rounded bg-emerald-500 inline-block" /> Pemasukan</div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500"><span className="w-3 h-3 rounded bg-rose-500 inline-block" /> Pengeluaran</div>
        </div>
      </div>

      {/* Category Breakdown */}
      {topSpendingCats.length > 0 && (
        <div className="card p-5">
          <h3 className="font-display font-bold text-slate-900 mb-4">Rincian per Kategori</h3>
          <div className="space-y-3">
            {topSpendingCats.map((cat, i) => {
              const pct = totalExpense > 0 ? (cat.spent / totalExpense) * 100 : 0;
              return (
                <div key={cat.id}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{cat.emoji}</span>
                      <span className="text-sm font-medium text-slate-700">{cat.label}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-400">{pct.toFixed(0)}%</span>
                      <span className="text-sm font-bold text-slate-900">{formatCurrency(cat.spent)}</span>
                    </div>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-indigo-400 transition-all duration-700" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Smart Insights */}
      {insights.length > 0 && (
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={17} className="text-amber-500" />
            <h3 className="font-display font-bold text-slate-900">Rekomendasi Untukmu</h3>
          </div>
          <div className="space-y-3">
            {insights.map((ins, i) => (
              <div key={i} className={`flex items-start gap-3 p-4 rounded-2xl border ${ins.type === 'positive' ? 'bg-emerald-50 border-emerald-100' : ins.type === 'warning' ? 'bg-amber-50 border-amber-100' : 'bg-indigo-50 border-indigo-100'}`}>
                <span className="text-xl">{ins.emoji}</span>
                <p className="text-sm text-slate-700 leading-relaxed">{ins.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {transactions.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-5xl mb-4">📊</p>
          <h3 className="font-display font-bold text-xl text-slate-900 mb-2">Belum ada data laporan</h3>
          <p className="text-slate-500 text-sm">Catat beberapa transaksi untuk mulai melihat laporan keuanganmu.</p>
        </div>
      )}
    </div>
  );
};

export default FinanceReports;
