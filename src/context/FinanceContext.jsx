import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const FinanceContext = createContext();
export const useFinance = () => useContext(FinanceContext);

const CATEGORIES = [
  { id: 'food', label: 'Makan & Minum', emoji: '🍜', color: 'bg-orange-100 text-orange-600', type: 'expense' },
  { id: 'transport', label: 'Transportasi', emoji: '🚗', color: 'bg-blue-100 text-blue-600', type: 'expense' },
  { id: 'shopping', label: 'Belanja', emoji: '🛍️', color: 'bg-pink-100 text-pink-600', type: 'expense' },
  { id: 'bills', label: 'Tagihan', emoji: '💡', color: 'bg-yellow-100 text-yellow-600', type: 'expense' },
  { id: 'entertainment', label: 'Hiburan', emoji: '🎬', color: 'bg-purple-100 text-purple-600', type: 'expense' },
  { id: 'health', label: 'Kesehatan', emoji: '💊', color: 'bg-red-100 text-red-600', type: 'expense' },
  { id: 'education', label: 'Pendidikan', emoji: '📚', color: 'bg-indigo-100 text-indigo-600', type: 'expense' },
  { id: 'savings_cat', label: 'Tabungan', emoji: '🏦', color: 'bg-emerald-100 text-emerald-600', type: 'expense' },
  { id: 'investment', label: 'Investasi', emoji: '📈', color: 'bg-teal-100 text-teal-600', type: 'expense' },
  { id: 'salary', label: 'Gaji / Utama', emoji: '💰', color: 'bg-emerald-100 text-emerald-600', type: 'income' },
  { id: 'freelance', label: 'Freelance', emoji: '💻', color: 'bg-cyan-100 text-cyan-600', type: 'income' },
  { id: 'business', label: 'Bisnis', emoji: '🏢', color: 'bg-violet-100 text-violet-600', type: 'income' },
  { id: 'other', label: 'Lainnya', emoji: '📌', color: 'bg-slate-100 text-slate-600', type: 'both' },
];

const DEFAULT_BUDGETS = [
  { id: 'food', label: 'Makan & Minum', emoji: '🍜', limit: 1500000 },
  { id: 'transport', label: 'Transportasi', emoji: '🚗', limit: 500000 },
  { id: 'shopping', label: 'Belanja', emoji: '🛍️', limit: 1000000 },
  { id: 'bills', label: 'Tagihan', emoji: '💡', limit: 800000 },
  { id: 'entertainment', label: 'Hiburan', emoji: '🎬', limit: 500000 },
  { id: 'health', label: 'Kesehatan', emoji: '💊', limit: 300000 },
];

const lsGet = (key, fallback) => {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
};
const lsSet = (key, data) => { try { localStorage.setItem(key, JSON.stringify(data)); } catch { } };

const getNow = () => new Date().toISOString();
const getMonth = (iso) => iso ? iso.slice(0, 7) : '';
const currentMonth = () => new Date().toISOString().slice(0, 7);

export const FinanceProvider = ({ children }) => {
  const [transactions, setTransactions] = useState(() => lsGet('gf_transactions', []));
  const [budgets, setBudgets] = useState(() => lsGet('gf_budgets', DEFAULT_BUDGETS));
  const [savingsGoals, setSavingsGoals] = useState(() => lsGet('gf_savings', []));

  useEffect(() => { lsSet('gf_transactions', transactions); }, [transactions]);
  useEffect(() => { lsSet('gf_budgets', budgets); }, [budgets]);
  useEffect(() => { lsSet('gf_savings', savingsGoals); }, [savingsGoals]);

  const addTransaction = useCallback((data) => {
    const t = { id: `t_${Date.now()}`, createdAt: getNow(), ...data };
    setTransactions(prev => [t, ...prev]);
    return t;
  }, []);

  const deleteTransaction = useCallback((id) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  }, []);

  const updateBudget = useCallback((id, limit) => {
    setBudgets(prev => prev.map(b => b.id === id ? { ...b, limit } : b));
  }, []);

  const addSavingsGoal = useCallback((goal) => {
    setSavingsGoals(prev => [...prev, { id: `sg_${Date.now()}`, saved: 0, ...goal }]);
  }, []);

  const contributeToGoal = useCallback((id, amount) => {
    setSavingsGoals(prev => prev.map(g =>
      g.id === id ? { ...g, saved: Math.min(g.target, (g.saved || 0) + amount) } : g
    ));
  }, []);

  const deleteGoal = useCallback((id) => {
    setSavingsGoals(prev => prev.filter(g => g.id !== id));
  }, []);

  // Derived stats for current month
  const currentMonthTxns = transactions.filter(t => getMonth(t.date || t.createdAt) === currentMonth());
  const totalIncome = currentMonthTxns.filter(t => t.type === 'income').reduce((s, t) => s + (t.amount || 0), 0);
  const totalExpense = currentMonthTxns.filter(t => t.type === 'expense').reduce((s, t) => s + (t.amount || 0), 0);
  const balance = totalIncome - totalExpense;

  // Spending by category for current month
  const spendingByCategory = budgets.map(b => {
    const spent = currentMonthTxns.filter(t => t.type === 'expense' && t.category === b.id).reduce((s, t) => s + (t.amount || 0), 0);
    return { ...b, spent };
  });

  return (
    <FinanceContext.Provider value={{
      transactions, budgets, savingsGoals, categories: CATEGORIES,
      totalIncome, totalExpense, balance,
      spendingByCategory, currentMonthTxns,
      addTransaction, deleteTransaction,
      updateBudget,
      addSavingsGoal, contributeToGoal, deleteGoal,
    }}>
      {children}
    </FinanceContext.Provider>
  );
};
