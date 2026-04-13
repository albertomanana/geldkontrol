import React, { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db';
import { formatCurrency, formatDate, cn } from '../lib/utils';
import {
  Wallet, ArrowUpRight, ArrowDownLeft, Plus, Download,
  Building2, User, Filter, X
} from 'lucide-react';
import { KpiCard } from '../components/ui/KpiCard';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';
import { Transaction, TransactionType } from '../types';
import { useStore } from '../store/useStore';

type LedgerView = 'all' | 'business' | 'personal';
type TypeFilter = 'all' | TransactionType;

const ADD_CATEGORIES = ['Inventory', 'Repair', 'Shipping', 'Platform Fees', 'Housing', 'Utilities', 'Equipment', 'Trading', 'Other'];

export const Finance: React.FC = () => {
  const { addToast } = useStore();
  const [view, setView]           = useState<LedgerView>('all');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  const transactions = useLiveQuery(() =>
    db.transactions.orderBy('date').reverse().toArray()
  );

  const filtered = useMemo(() => {
    if (!transactions) return [];
    let out = transactions;
    if (view !== 'all')       out = out.filter(t => view === 'business' ? t.isBusiness : !t.isBusiness);
    if (typeFilter !== 'all') out = out.filter(t => t.type === typeFilter);
    return out;
  }, [transactions, view, typeFilter]);

  const businessBalance = transactions?.filter(t => t.isBusiness).reduce((a, t) => t.type === 'income' ? a + t.amount : a - t.amount, 0) ?? 0;
  const personalBalance = transactions?.filter(t => !t.isBusiness).reduce((a, t) => t.type === 'income' ? a + t.amount : a - t.amount, 0) ?? 0;
  const totalLiquidity  = businessBalance + personalBalance;

  const totalIn  = filtered.filter(t => t.type === 'income').reduce((a, t) => a + t.amount, 0);
  const totalOut = filtered.filter(t => t.type === 'expense').reduce((a, t) => a + t.amount, 0);

  const handleExport = () => {
    if (!filtered.length) { addToast('No data to export.', 'info'); return; }
    const rows = [
      ['Date', 'Description', 'Category', 'Type', 'Entity', 'Amount'],
      ...filtered.map(t => [formatDate(t.date), t.description, t.category, t.type, t.isBusiness ? 'Business' : 'Personal', t.amount])
    ];
    const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url;
    a.download = 'finance.csv'; a.click();
    URL.revokeObjectURL(url);
    addToast('Finance export downloaded.', 'success');
  };

  return (
    <>
      <div className="space-y-6">
        <PageHeader
          title="Unified Ledger"
          subtitle="Capital flow across business and personal accounts"
          actions={
            <div className="flex gap-2">
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-primary/90 active:scale-[0.98] transition-all shadow-lg shadow-primary/20"
              >
                <Plus size={16} /> Add Entry
              </button>
              <button
                onClick={handleExport}
                className="p-2.5 rounded-xl bg-surface-high text-on-surface-variant hover:text-on-surface border border-border transition-all"
              >
                <Download size={16} />
              </button>
            </div>
          }
        />

        {/* Balance summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1 bg-surface-high rounded-2xl p-5 relative overflow-hidden kpi-primary">
            <span className="absolute top-0 left-0 w-full h-[2px] bg-primary" />
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-on-surface-variant mb-3">Net Liquidity</p>
            <p className="font-headline font-extrabold text-3xl text-on-surface tracking-tight">{formatCurrency(totalLiquidity)}</p>
            <div className="mt-4 grid grid-cols-2 gap-3 pt-3 border-t border-border">
              <div>
                <p className="text-[10px] font-bold uppercase text-on-surface-variant flex items-center gap-1">
                  <Building2 size={10} /> Business
                </p>
                <p className={cn('font-mono font-bold text-sm mt-0.5', businessBalance >= 0 ? 'text-secondary' : 'text-tertiary')}>
                  {formatCurrency(businessBalance)}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-on-surface-variant flex items-center gap-1">
                  <User size={10} /> Personal
                </p>
                <p className={cn('font-mono font-bold text-sm mt-0.5', personalBalance >= 0 ? 'text-secondary' : 'text-tertiary')}>
                  {formatCurrency(personalBalance)}
                </p>
              </div>
            </div>
          </div>

          <KpiCard
            label="Total Inflows"
            value={formatCurrency(totalIn)}
            accent="secondary"
            icon={<ArrowDownLeft size={16} />}
            sub={`${filtered.filter(t => t.type === 'income').length} entries`}
          />
          <KpiCard
            label="Total Outflows"
            value={formatCurrency(totalOut)}
            accent="tertiary"
            icon={<ArrowUpRight size={16} />}
            sub={`${filtered.filter(t => t.type === 'expense').length} entries`}
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 items-center">
          {/* View toggle */}
          <div className="flex bg-surface-high rounded-xl p-1 gap-0.5">
            {(['all', 'business', 'personal'] as LedgerView[]).map(v => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={cn('px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all', view === v ? 'bg-primary text-white' : 'text-on-surface-variant hover:text-on-surface')}
              >
                {v}
              </button>
            ))}
          </div>
          {/* Type filter */}
          {(['all', 'income', 'expense'] as TypeFilter[]).map(t => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={cn(
                'px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all border',
                typeFilter === t
                  ? t === 'income' ? 'bg-secondary/10 text-secondary border-secondary/30'
                    : t === 'expense' ? 'bg-tertiary/10 text-tertiary border-tertiary/30'
                    : 'bg-primary/10 text-primary border-primary/30'
                  : 'bg-surface-high text-on-surface-variant border-border hover:text-on-surface'
              )}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Ledger table */}
        <div className="bg-surface-low rounded-2xl border border-border overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-on-surface-variant">
              Transactions · {filtered.length}
            </p>
          </div>

          {!transactions ? (
            <div className="p-6 space-y-3">
              {[0,1,2].map(i => <div key={i} className="skeleton h-14 rounded-xl" />)}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={<Wallet size={22} />}
              title="No transactions"
              description="Add income or expense entries to track your capital flow."
              className="py-12"
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border">
                    {['Transaction', 'Entity', 'Category', 'Date', 'Amount'].map(h => (
                      <th key={h} className="px-5 py-3 text-[10px] font-bold uppercase tracking-[0.15em] text-on-surface-variant whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map(t => <LedgerRow key={t.id} t={t} />)}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showAddModal && <AddTransactionModal onClose={() => setShowAddModal(false)} />}
    </>
  );
};

const LedgerRow: React.FC<{ t: Transaction }> = ({ t }) => (
  <tr className="hover:bg-surface-overlay transition-colors">
    <td className="px-5 py-3.5">
      <div className="flex items-center gap-3">
        <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
          t.type === 'income' ? 'bg-secondary/10 text-secondary' : 'bg-tertiary/10 text-tertiary')}>
          {t.type === 'income' ? <ArrowDownLeft size={14} /> : <ArrowUpRight size={14} />}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-on-surface truncate">{t.description}</p>
          {t.isRecurring && <span className="text-[9px] bg-primary/10 text-primary px-1.5 py-0.5 rounded font-bold uppercase">Recurring</span>}
        </div>
      </div>
    </td>
    <td className="px-5 py-3.5">
      <span className={cn('text-[9px] font-bold px-2 py-0.5 rounded-full border',
        t.isBusiness ? 'bg-primary/10 text-primary border-primary/20' : 'bg-surface-high text-on-surface-variant border-border')}>
        {t.isBusiness ? 'BUSINESS' : 'PERSONAL'}
      </span>
    </td>
    <td className="px-5 py-3.5 text-xs text-on-surface-variant">{t.category}</td>
    <td className="px-5 py-3.5 text-xs text-on-surface-variant whitespace-nowrap">{formatDate(t.date)}</td>
    <td className="px-5 py-3.5 whitespace-nowrap">
      <span className={cn('font-mono text-sm font-bold', t.type === 'income' ? 'text-secondary' : 'text-tertiary')}>
        {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
      </span>
    </td>
  </tr>
);

// ─── Add Transaction Modal ────────────────────────────────────────────────────
import { motion, AnimatePresence } from 'motion/react';

const AddTransactionModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { addToast } = useStore();
  const [form, setForm] = useState({
    type: 'income' as TransactionType,
    category: 'Inventory',
    description: '',
    amount: '' as unknown as number,
    isBusiness: true,
    isRecurring: false,
    accountLabel: 'Bank',
  });
  const [saving, setSaving] = useState(false);

  const set = (k: string, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.description || !form.amount) {
      addToast('Description and amount are required.', 'error'); return;
    }
    setSaving(true);
    try {
      await db.transactions.add({
        ...form, amount: Number(form.amount),
        date: new Date(), createdAt: new Date(),
      });
      addToast('Transaction added.', 'success');
      onClose();
    } catch { addToast('Failed to save.', 'error'); }
    finally { setSaving(false); }
  };

  return (
    <AnimatePresence>
      <>
        <motion.div className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
        <motion.div
          className="fixed bottom-0 left-0 right-0 z-[201] md:top-1/2 md:left-1/2 md:bottom-auto md:-translate-x-1/2 md:-translate-y-1/2 md:w-[420px]"
          initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 320 }}
        >
          <div className="bg-surface-low rounded-t-3xl md:rounded-2xl border border-border overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <p className="font-headline font-bold text-sm text-on-surface">Add Transaction</p>
              <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-surface-high text-on-surface-variant"><X size={18} /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex gap-1 p-1 bg-surface-high rounded-xl">
                {(['income', 'expense'] as TransactionType[]).map(t => (
                  <button key={t} onClick={() => set('type', t)}
                    className={cn('flex-1 py-2 rounded-lg text-xs font-bold capitalize transition-all',
                      form.type === t ? t === 'income' ? 'bg-secondary text-white' : 'bg-tertiary text-white' : 'text-on-surface-variant')}>
                    {t}
                  </button>
                ))}
              </div>
              <Field label="Description">
                <input className={INPUT} placeholder="e.g. iPhone 15 Pro sale" value={form.description} onChange={e => set('description', e.target.value)} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Amount ($)">
                  <input type="number" className={INPUT} placeholder="0.00" value={form.amount || ''} onChange={e => set('amount', e.target.value)} />
                </Field>
                <Field label="Category">
                  <select className={INPUT} value={form.category} onChange={e => set('category', e.target.value)}>
                    {ADD_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </Field>
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.isBusiness} onChange={e => set('isBusiness', e.target.checked)} className="rounded accent-primary" />
                  <span className="text-xs font-semibold text-on-surface-muted">Business</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.isRecurring} onChange={e => set('isRecurring', e.target.checked)} className="rounded accent-primary" />
                  <span className="text-xs font-semibold text-on-surface-muted">Recurring</span>
                </label>
              </div>
            </div>
            <div className="px-5 pb-5">
              <button onClick={handleSave} disabled={saving}
                className="w-full py-3 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-all active:scale-[0.98] disabled:opacity-50">
                {saving ? 'Saving…' : 'Add Transaction'}
              </button>
            </div>
          </div>
        </motion.div>
      </>
    </AnimatePresence>
  );
};

const INPUT = 'w-full bg-surface-high border border-border rounded-lg px-3 py-2 text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary/60 transition-colors';
const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="flex flex-col gap-1">
    <label className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">{label}</label>
    {children}
  </div>
);
