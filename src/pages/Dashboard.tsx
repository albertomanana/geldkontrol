import React, { useState } from 'react';
import { useAnalytics } from '../hooks/useAnalytics';
import { formatCurrency, formatDateShort } from '../lib/utils';
import {
  TrendingUp, TrendingDown, AlertTriangle, Plus, Smartphone,
  ArrowRight, Zap, ShieldAlert, Clock
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { KpiCard } from '../components/ui/KpiCard';
import { AddDeviceModal } from '../components/ui/AddDeviceModal';
import { useStore } from '../store/useStore';
import { subMonths, startOfMonth } from 'date-fns';
import { formatDate } from '../lib/utils';

// Build last-6-months labels
const buildMonthLabels = () => {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const d = subMonths(now, 5 - i);
    return {
      label: d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
      month: d.getMonth(),
      year: d.getFullYear(),
    };
  });
};

const MONTHS = buildMonthLabels();

export const Dashboard: React.FC = () => {
  const stats = useAnalytics();
  const { setActiveTab } = useStore();
  const [addOpen, setAddOpen] = useState(false);

  if (!stats) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[0,1,2,3].map(i => <KpiCard key={i} label="" value="" loading />)}
        </div>
        <div className="skeleton h-64 rounded-2xl" />
      </div>
    );
  }

  // Build monthly profit series from real data
  const monthlyData = MONTHS.map(m => {
    const profit = stats.devices
      .filter(d =>
        d.status === 'sold' &&
        d.soldDate &&
        new Date(d.soldDate).getMonth() === m.month &&
        new Date(d.soldDate).getFullYear() === m.year
      )
      .reduce((acc, d) => acc + d.netProfit, 0);
    return { name: m.label, profit };
  });

  const lastMonthTrend = stats.lastMonthProfit !== 0
    ? ((stats.monthlyProfit - stats.lastMonthProfit) / Math.abs(stats.lastMonthProfit)) * 100
    : 0;

  const recentDevices = [...stats.devices]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const maxBar = Math.max(...monthlyData.map(d => d.profit), 1);

  return (
    <>
      <div className="space-y-6">
        {/* KPI Row */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          <KpiCard
            label="Cash Available"
            value={formatCurrency(stats.cashAvailable)}
            accent="primary"
            icon={<Zap size={16} />}
            trend={undefined}
            sub="All accounts"
          />
          <KpiCard
            label="Monthly Profit"
            value={formatCurrency(stats.monthlyProfit)}
            accent="secondary"
            icon={<TrendingUp size={16} />}
            trend={lastMonthTrend}
            trendLabel="vs last month"
          />
          <KpiCard
            label="Inventory Value"
            value={formatCurrency(stats.inventoryValue)}
            accent="neutral"
            icon={<Smartphone size={16} />}
            sub={`${stats.activeStock} active units`}
          />
          <KpiCard
            label="Avg ROI"
            value={`${stats.avgRoi.toFixed(1)}%`}
            accent={stats.avgRoi > 10 ? 'secondary' : stats.avgRoi > 0 ? 'neutral' : 'tertiary'}
            icon={stats.avgRoi > 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            sub={`${stats.soldCount} units sold`}
          />
        </section>

        {/* Alert banner */}
        {stats.staleStock > 0 && (
          <section
            className="bg-tertiary/5 border border-tertiary/20 rounded-2xl p-4 flex items-center justify-between gap-4 cursor-pointer hover:bg-tertiary/10 transition-colors"
            onClick={() => setActiveTab('inventory')}
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-tertiary/10 flex items-center justify-center shrink-0">
                <AlertTriangle size={16} className="text-tertiary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-on-surface">
                  {stats.staleStock} unit{stats.staleStock > 1 ? 's' : ''} stale (&gt;30 days)
                </p>
                <p className="text-xs text-on-surface-variant">Consider repricing or liquidating</p>
              </div>
            </div>
            <ArrowRight size={16} className="text-tertiary shrink-0" />
          </section>
        )}

        {/* Chart + Recent */}
        <section className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* Bar chart */}
          <div className="lg:col-span-3 bg-surface-low rounded-2xl p-5 kpi-neutral">
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-on-surface-variant">Monthly Profit</p>
                <p className="font-headline font-bold text-lg text-on-surface mt-0.5">{formatCurrency(stats.monthlyProfit)}</p>
              </div>
              {lastMonthTrend !== 0 && (
                <span className={`text-[10px] font-bold px-2 py-1 rounded-lg ${lastMonthTrend > 0 ? 'bg-secondary/10 text-secondary' : 'bg-tertiary/10 text-tertiary'}`}>
                  {lastMonthTrend > 0 ? '+' : ''}{lastMonthTrend.toFixed(1)}% MoM
                </span>
              )}
            </div>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} barSize={24} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="2 4" stroke="#222" vertical={false} />
                  <XAxis
                    dataKey="name"
                    axisLine={false} tickLine={false}
                    tick={{ fill: '#7a7a7a', fontSize: 10, fontWeight: 700 }}
                  />
                  <YAxis
                    axisLine={false} tickLine={false}
                    tick={{ fill: '#7a7a7a', fontSize: 10 }}
                    tickFormatter={v => v === 0 ? '0' : `$${(v/1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    cursor={{ fill: '#ffffff08' }}
                    contentStyle={{ background: '#161616', border: '1px solid #252525', borderRadius: 10, fontSize: 12 }}
                    formatter={(v: number) => [formatCurrency(v), 'Profit']}
                  />
                  <Bar dataKey="profit" radius={[4, 4, 0, 0]}>
                    {monthlyData.map((entry, i) => (
                      <Cell
                        key={i}
                        fill={entry.profit === maxBar && entry.profit > 0
                          ? '#0a84ff'
                          : entry.profit > 0
                          ? '#0a84ff40'
                          : '#ffffff0a'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent activity */}
          <div className="lg:col-span-2 bg-surface-low rounded-2xl p-5 kpi-neutral flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-on-surface-variant">Recent Devices</p>
              <button
                onClick={() => setActiveTab('inventory')}
                className="text-[10px] font-bold text-primary hover:underline flex items-center gap-1"
              >
                View all <ArrowRight size={11} />
              </button>
            </div>
            {recentDevices.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center">
                <Smartphone size={28} className="text-on-surface-variant opacity-40" />
                <p className="text-xs text-on-surface-variant">No devices yet</p>
                <button
                  onClick={() => setAddOpen(true)}
                  className="text-xs text-primary font-semibold hover:underline"
                >
                  Add first device
                </button>
              </div>
            ) : (
              <div className="flex-1 space-y-2">
                {recentDevices.map(d => (
                  <div key={d.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-surface-high transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-surface-high flex items-center justify-center shrink-0">
                      <Smartphone size={14} className="text-on-surface-variant" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-on-surface truncate">{d.model}</p>
                      <p className="text-[10px] text-on-surface-variant">{d.storage} · {formatDateShort(d.purchaseDate)}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-on-surface">{formatCurrency(d.purchasePrice)}</p>
                      <div className="flex items-center gap-1">
                        <Clock size={10} className="text-on-surface-variant" />
                        <p className={`text-[10px] font-semibold ${d.daysHeld > 30 ? 'text-tertiary' : d.daysHeld > 14 ? 'text-yellow-400' : 'text-secondary'}`}>
                          {d.daysHeld}d
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Quick-add CTA */}
        <section className="flex gap-3">
          <button
            onClick={() => setAddOpen(true)}
            className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-primary/90 active:scale-[0.98] transition-all shadow-lg shadow-primary/20"
          >
            <Plus size={18} /> Add Device
          </button>
          <button
            onClick={() => setActiveTab('sales')}
            className="flex items-center gap-2 bg-surface-high text-on-surface-muted px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-surface-highest transition-all border border-border"
          >
            <TrendingUp size={16} /> Sales Report
          </button>
          {stats.staleStock > 0 && (
            <button
              onClick={() => setActiveTab('inventory')}
              className="flex items-center gap-2 bg-tertiary/10 text-tertiary px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-tertiary/20 transition-all border border-tertiary/20 ml-auto"
            >
              <ShieldAlert size={16} /> {stats.staleStock} Stale
            </button>
          )}
        </section>
      </div>

      <AddDeviceModal open={addOpen} onClose={() => setAddOpen(false)} />
    </>
  );
};
