import React, { useMemo } from 'react';
import { useAnalytics } from '../hooks/useAnalytics';
import { formatCurrency, cn } from '../lib/utils';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { Zap, Clock, TrendingUp, ShieldAlert, Smartphone } from 'lucide-react';
import { KpiCard } from '../components/ui/KpiCard';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { subMonths, startOfMonth } from 'date-fns';

const buildMonthSeries = (devices: ReturnType<typeof useAnalytics>['devices']) => {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const d = subMonths(now, 5 - i);
    const sold = (devices ?? []).filter(dev =>
      dev.status === 'sold' && dev.soldDate &&
      new Date(dev.soldDate).getMonth() === d.getMonth() &&
      new Date(dev.soldDate).getFullYear() === d.getFullYear()
    );
    return {
      month: d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
      profit: sold.reduce((a, dv) => a + dv.netProfit, 0),
      revenue: sold.reduce((a, dv) => a + (dv.actualSalePrice ?? 0), 0),
      count: sold.length,
    };
  });
};

const COLORS = ['#0a84ff', '#30d158', '#ff6b35', '#bf5af2', '#ffd60a'];

export const Analytics: React.FC = () => {
  const stats = useAnalytics();

  const monthData = useMemo(() => buildMonthSeries(stats?.devices), [stats?.devices]);

  // Profit by model
  const byModel = useMemo(() => {
    if (!stats) return [];
    const map = new Map<string, { model: string; profit: number; count: number; avgRoi: number }>();
    stats.devices.filter(d => d.status === 'sold').forEach(d => {
      const k = d.model;
      const prev = map.get(k) ?? { model: k, profit: 0, count: 0, avgRoi: 0 };
      map.set(k, {
        model: k,
        profit: prev.profit + d.netProfit,
        count: prev.count + 1,
        avgRoi: 0,
      });
    });
    const arr = Array.from(map.values())
      .map(m => ({ ...m, avgProfit: m.profit / m.count }))
      .sort((a, b) => b.profit - a.profit)
      .slice(0, 5);
    return arr;
  }, [stats]);

  // Status distribution
  const statusDist = useMemo(() => {
    if (!stats) return [];
    const map = new Map<string, number>();
    stats.devices.filter(d => d.status !== 'sold' && d.status !== 'cancelled').forEach(d => {
      map.set(d.status, (map.get(d.status) ?? 0) + 1);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [stats]);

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

  const hasSoldData = stats.soldCount > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        subtitle="Margin surveillance & capital performance metrics"
      />

      {/* KPI strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <KpiCard
          label="Avg Days to Sell"
          value={`${stats.avgDaysHeld.toFixed(1)}d`}
          accent={stats.avgDaysHeld < 14 ? 'secondary' : stats.avgDaysHeld < 30 ? 'neutral' : 'tertiary'}
          icon={<Clock size={16} />}
          sub="Per sold device"
        />
        <KpiCard
          label="Avg ROI"
          value={`${stats.avgRoi.toFixed(1)}%`}
          accent={stats.avgRoi > 15 ? 'secondary' : stats.avgRoi > 5 ? 'primary' : 'tertiary'}
          icon={<TrendingUp size={16} />}
          sub={`${stats.soldCount} sold`}
        />
        <KpiCard
          label="Stale Inventory"
          value={`${stats.staleStock}`}
          accent={stats.staleStock === 0 ? 'secondary' : stats.staleStock < 3 ? 'neutral' : 'tertiary'}
          icon={<ShieldAlert size={16} />}
          sub="Units over 30 days"
        />
        <KpiCard
          label="Total Profit"
          value={formatCurrency(stats.totalProfit)}
          accent={stats.totalProfit > 0 ? 'secondary' : 'tertiary'}
          icon={<Zap size={16} />}
          sub="All time"
        />
      </section>

      {/* Charts row */}
      <section className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Monthly profit bar chart */}
        <div className="lg:col-span-3 bg-surface-low rounded-2xl p-5 border border-border">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-on-surface-variant">Monthly Performance</p>
              <p className="font-headline font-bold text-lg text-on-surface mt-0.5">Profit & Revenue</p>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-wider">
              <span className="flex items-center gap-1.5 text-on-surface-variant"><span className="w-2 h-2 rounded-full bg-primary inline-block" /> Revenue</span>
              <span className="flex items-center gap-1.5 text-on-surface-variant"><span className="w-2 h-2 rounded-full bg-secondary inline-block" /> Profit</span>
            </div>
          </div>
          {hasSoldData ? (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthData} barSize={12} barGap={2} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="2 4" stroke="#222" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#7a7a7a', fontSize: 10, fontWeight: 700 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#7a7a7a', fontSize: 10 }} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
                  <Tooltip
                    cursor={{ fill: '#ffffff06' }}
                    contentStyle={{ background: '#161616', border: '1px solid #252525', borderRadius: 10, fontSize: 12 }}
                    formatter={(v: number, name: string) => [formatCurrency(v), name === 'revenue' ? 'Revenue' : 'Profit']}
                  />
                  <Bar dataKey="revenue" fill="#0a84ff40" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="profit"  fill="#30d158"   radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState icon={<TrendingUp size={20} />} title="No sales data yet" description="Sold devices will populate this chart." className="py-8" />
          )}
        </div>

        {/* Status distribution pie */}
        <div className="lg:col-span-2 bg-surface-low rounded-2xl p-5 border border-border">
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-on-surface-variant mb-1">Inventory Status</p>
          <p className="font-headline font-bold text-lg text-on-surface mb-4">{stats.activeStock} Active Units</p>
          {statusDist.length > 0 ? (
            <>
              <div className="h-36">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusDist} dataKey="value" cx="50%" cy="50%" innerRadius={38} outerRadius={60} paddingAngle={3}>
                      {statusDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: '#161616', border: '1px solid #252525', borderRadius: 10, fontSize: 12 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 mt-2">
                {statusDist.map((s, i) => (
                  <div key={s.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                      <span className="text-on-surface-muted capitalize">{s.name}</span>
                    </div>
                    <span className="font-bold text-on-surface">{s.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <EmptyState icon={<Smartphone size={20} />} title="No active inventory" className="py-6" />
          )}
        </div>
      </section>

      {/* Model performance table */}
      <section className="bg-surface-low rounded-2xl border border-border overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-on-surface-variant">Profitability by Model</p>
        </div>
        {!hasSoldData ? (
          <EmptyState icon={<Smartphone size={22} />} title="No sold devices" description="Profit breakdown will appear here once devices are sold." className="py-10" />
        ) : byModel.length === 0 ? (
          <EmptyState icon={<Smartphone size={22} />} title="No model data" className="py-10" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border">
                  {['Model', 'Units Sold', 'Total Profit', 'Avg / Unit', 'Share'].map(h => (
                    <th key={h} className="px-5 py-3 text-[10px] font-bold uppercase tracking-[0.15em] text-on-surface-variant whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {byModel.map((m, i) => {
                  const share = stats.totalProfit > 0 ? (m.profit / stats.totalProfit) * 100 : 0;
                  return (
                    <tr key={m.model} className="hover:bg-surface-overlay transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                          <span className="text-sm font-semibold text-on-surface">{m.model}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-on-surface-variant">{m.count}</td>
                      <td className="px-5 py-3.5 font-mono text-sm font-bold text-secondary">{formatCurrency(m.profit)}</td>
                      <td className="px-5 py-3.5 font-mono text-sm text-on-surface-muted">{formatCurrency(m.avgProfit)}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-surface-high rounded-full overflow-hidden max-w-[60px]">
                            <div className="h-full rounded-full" style={{ width: `${share}%`, background: COLORS[i % COLORS.length] }} />
                          </div>
                          <span className="text-xs font-mono text-on-surface-variant">{share.toFixed(0)}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
