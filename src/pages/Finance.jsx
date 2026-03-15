import React, { useState, useMemo } from 'react';
import { Wallet, Plus, TrendingUp, TrendingDown, Target, Clock, BarChart2, Settings2, Lightbulb } from 'lucide-react';
import FinanceDashboard from '../components/Finance/FinanceDashboard';
import FinanceTransactions from '../components/Finance/FinanceTransactions';
import FinanceBudget from '../components/Finance/FinanceBudget';
import FinanceSavings from '../components/Finance/FinanceSavings';
import FinanceReports from '../components/Finance/FinanceReports';
import AddTransactionModal from '../components/Finance/AddTransactionModal';
import { useFinance } from '../context/FinanceContext';

const tabs = [
  { id: 'dashboard', label: 'Overview', icon: BarChart2 },
  { id: 'transactions', label: 'Transaksi', icon: Clock },
  { id: 'budget', label: 'Budget', icon: TrendingDown },
  { id: 'savings', label: 'Tabungan', icon: Target },
  { id: 'reports', label: 'Laporan', icon: Lightbulb },
];

const Finance = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showAddModal, setShowAddModal] = useState(false);
  const [addType, setAddType] = useState('expense');

  const handleQuickAdd = (type) => {
    setAddType(type);
    setShowAddModal(true);
  };

  return (
    <section className="animate-fade-in space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 flex items-center justify-center">
              <Wallet size={20} className="text-emerald-600" />
            </div>
            <h1 className="text-3xl font-display font-bold text-slate-900 tracking-tight">Keuangan</h1>
          </div>
          <p className="text-slate-500 text-sm ml-[52px]">Kelola keuangan kamu dengan tenang dan terorganisir.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => handleQuickAdd('income')}
            className="btn btn-secondary flex items-center gap-2 text-emerald-700 border-emerald-200 hover:bg-emerald-50"
          >
            <TrendingUp size={16} />
            <span className="hidden sm:inline">Pemasukan</span>
            <span className="sm:hidden">+</span>
          </button>
          <button
            onClick={() => handleQuickAdd('expense')}
            className="btn btn-primary flex items-center gap-2"
          >
            <Plus size={16} />
            Pengeluaran
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 p-1 bg-slate-100 rounded-2xl overflow-x-auto no-scrollbar">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap flex-1 justify-center ${
                active
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
              }`}
            >
              <Icon size={15} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="animate-fade-in min-h-[400px]">
        {activeTab === 'dashboard' && <FinanceDashboard onAddTransaction={handleQuickAdd} />}
        {activeTab === 'transactions' && <FinanceTransactions onAdd={() => setShowAddModal(true)} />}
        {activeTab === 'budget' && <FinanceBudget />}
        {activeTab === 'savings' && <FinanceSavings />}
        {activeTab === 'reports' && <FinanceReports />}
      </div>

      {/* Add Transaction Modal */}
      {showAddModal && (
        <AddTransactionModal
          initialType={addType}
          onClose={() => setShowAddModal(false)}
        />
      )}
    </section>
  );
};

export default Finance;
