import React from 'react';
import { TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownRight, Plus, Sparkles } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useFinance } from '../../context/FinanceContext';

const formatCurrency = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n || 0);
const formatShort = (n) => {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}jt`;
  if (n >= 1000) return `${(n / 1000).toFixed(0)}rb`;
  return n;
};

const PIE_COLORS = ['#f97316', '#3b82f6', '#ec4899', '#eab308', '#a855f7', '#ef4444'];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl px-3 py-2 shadow-lg text-sm">
        <p className="font-semibold text-slate-900">{formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
};

const FinanceDashboard = ({ onAddTransaction }) => {
  const { totalIncome, totalExpense, balance, spendingByCategory, transactions, categories } = useFinance();

  const hasData = transactions.length > 0;
  const balancePositive = balance >= 0;

  // Build last 6 days area chart data
  const last6Days = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (5 - i));
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('id-ID', { weekday: 'short' });
    const income = transactions.filter(t => t.type === 'income' && (t.date || t.createdAt || '').slice(0, 10) === key).reduce((s, t) => s + t.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense' && (t.date || t.createdAt || '').slice(0, 10) === key).reduce((s, t) => s + t.amount, 0);
    return { label, income, expense };
  });

  // Pie chart data from top 5 spending categories
  const pieData = spendingByCategory.filter(c => c.spent > 0).sort((a, b) => b.spent - a.spent).slice(0, 5);

  // Recent transactions
  const recent = transactions.slice(0, 5);

  // Insights
  const insights = [];
  if (totalExpense > totalIncome && totalIncome > 0) insights.push({ emoji: '⚠️', text: 'Pengeluaran kamu melebihi pemasukan bulan ini. Saatnya review budget!' });
  const topCat = spendingByCategory.sort((a, b) => b.spent - a.spent)[0];
  if (topCat && topCat.spent > 0) insights.push({ emoji: '📊', text: `Kategori terbesar: ${topCat.label} (${formatCurrency(topCat.spent)})` });
  if (balancePositive && balance > 0) insights.push({ emoji: '✨', text: 'Saldo kamu positif bulan ini. Pertahankan! 🎉' });

  if (!hasData) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-20 h-20 rounded-3xl bg-emerald-50 flex items-center justify-center mb-5 text-4xl">💰</div>
        <h3 className="font-display font-bold text-xl text-slate-900 mb-2">Mulai perjalanan finansialmu!</h3>
        <p className="text-slate-500 max-w-sm mb-6">Catat pemasukan dan pengeluaran pertamamu untuk melihat ringkasan keuangan yang lengkap.</p>
        <div className="flex gap-3">
          <button onClick={() => onAddTransaction('income')} className="btn btn-secondary flex items-center gap-2 text-emerald-700 border-emerald-200 hover:bg-emerald-50">
            <TrendingUp size={16} /> Catat Pemasukan
          </button>
          <button onClick={() => onAddTransaction('expense')} className="btn btn-primary flex items-center gap-2">
            <Plus size={16} /> Tambah Pengeluaran
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero Balance Card */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 p-6 text-white">
        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-36 h-36 bg-emerald-500/10 rounded-full blur-2xl -ml-12 -mb-12 pointer-events-none" />
        <div className="relative z-10">
          <p className="text-slate-400 text-sm font-medium mb-2">Saldo Bersih Bulan Ini</p>
          <div className={`text-4xl font-display font-bold mb-1 ${balancePositive ? 'text-white' : 'text-rose-400'}`}>
            {balancePositive ? '+' : ''}{formatCurrency(balance)}
          </div>
          <div className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${balancePositive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
            {balancePositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {balancePositive ? 'Keuangan sehat' : 'Melebihi pemasukan'}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4">
            <div className="bg-white/10 rounded-2xl p-3.5">
              <p className="text-xs text-slate-400 mb-1">Pemasukan</p>
              <p className="font-display font-bold text-lg text-emerald-300">{formatCurrency(totalIncome)}</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-3.5">
              <p className="text-xs text-slate-400 mb-1">Pengeluaran</p>
              <p className="font-display font-bold text-lg text-rose-300">{formatCurrency(totalExpense)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Area Chart */}
        <div className="lg:col-span-3 card p-5">
          <h3 className="font-display font-bold text-slate-900 mb-4">Arus Kas 6 Hari</h3>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={last6Days} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={formatShort} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2} fill="url(#incomeGrad)" name="Pemasukan" />
              <Area type="monotone" dataKey="expense" stroke="#f43f5e" strokeWidth={2} fill="url(#expenseGrad)" name="Pengeluaran" />
            </AreaChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-500"><span className="w-3 h-0.5 bg-emerald-500 rounded-full inline-block" /> Pemasukan</div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500"><span className="w-3 h-0.5 bg-rose-500 rounded-full inline-block" /> Pengeluaran</div>
          </div>
        </div>

        {/* Donut Chart */}
        <div className="lg:col-span-2 card p-5">
          <h3 className="font-display font-bold text-slate-900 mb-4">Pengeluaran</h3>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={130}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={38} outerRadius={60} dataKey="spent" paddingAngle={2}>
                    {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-3">
                {pieData.slice(0, 3).map((cat, i) => (
                  <div key={cat.id} className="flex items-center gap-2 text-xs">
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: PIE_COLORS[i] }} />
                    <span className="text-slate-600 truncate flex-1">{cat.label}</span>
                    <span className="font-semibold text-slate-900">{formatShort(cat.spent)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-36 text-center">
              <p className="text-3xl mb-2">📊</p>
              <p className="text-xs text-slate-400">Belum ada pengeluaran</p>
            </div>
          )}
        </div>
      </div>

      {/* Insights */}
      {insights.length > 0 && (
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={17} className="text-amber-500" />
            <h3 className="font-display font-bold text-slate-900">Insight Keuangan</h3>
          </div>
          <div className="space-y-3">
            {insights.map((ins, i) => (
              <div key={i} className="flex items-start gap-3 p-3.5 rounded-2xl bg-amber-50 border border-amber-100">
                <span className="text-xl">{ins.emoji}</span>
                <p className="text-sm text-slate-700 leading-relaxed">{ins.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Transactions */}
      <div className="card p-5">
        <h3 className="font-display font-bold text-slate-900 mb-4">Transaksi Terbaru</h3>
        <div className="space-y-3">
          {recent.map(t => {
            const cat = categories.find(c => c.id === t.category);
            return (
              <div key={t.id} className="flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-xl flex-shrink-0">
                  {cat?.emoji || '📌'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 text-sm truncate">{t.notes || cat?.label || 'Transaksi'}</p>
                  <p className="text-xs text-slate-400">{new Date(t.date || t.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} · {t.paymentMethod}</p>
                </div>
                <span className={`font-display font-bold text-sm ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-500'}`}>
                  {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default FinanceDashboard;
