import React, { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db';
import { formatCurrency, formatDate, cn } from '../lib/utils';
import {
  TrendingUp, Download, Smartphone, CheckCircle2,
  ArrowUpRight, ChevronUp, ChevronDown, Filter
} from 'lucide-react';
import { KpiCard } from '../components/ui/KpiCard';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';
import { Device } from '../types';
import { useStore } from '../store/useStore';
import { subDays } from 'date-fns';

type Period = '7d' | '30d' | '90d' | 'all';

const PERIOD_LABELS: Record<Period, string> = {
  '7d': '7 Days', '30d': '30 Days', '90d': '90 Days', 'all': 'All Time',
};

export const Sales: React.FC = () => {
  const { revealSensitiveData } = useStore();
  const [period, setPeriod] = useState<Period>('30d');
  const [sortAsc, setSortAsc] = useState(false);
  const { addToast } = useStore();

  const soldDevices = useLiveQuery(() =>
    db.devices.filter(d => d.status === 'sold').toArray()
  );

  const filtered = useMemo(() => {
    if (!soldDevices) return [];
    const now = new Date();
    const cutoff = period === 'all' ? null : subDays(now, parseInt(period));
    const out = cutoff
      ? soldDevices.filter(d => d.soldDate && new Date(d.soldDate) >= cutoff)
      : soldDevices;
    return [...out].sort((a, b) => {
      const ta = a.soldDate ? new Date(a.soldDate).getTime() : 0;
      const tb = b.soldDate ? new Date(b.soldDate).getTime() : 0;
      return sortAsc ? ta - tb : tb - ta;
    });
  }, [soldDevices, period, sortAsc]);

  const totalRevenue = filtered.reduce((a, d) => a + (d.actualSalePrice ?? 0), 0);
  const totalProfit  = filtered.reduce((a, d) => a + d.netProfit, 0);
  const avgRoi       = filtered.length ? filtered.reduce((a, d) => a + d.roiPercent, 0) / filtered.length : 0;
  const avgDays      = filtered.length ? filtered.reduce((a, d) => a + d.daysHeld, 0) / filtered.length : 0;
  const margin       = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

  const handleExport = () => {
    if (!filtered.length) { addToast('No data to export.', 'info'); return; }
    const rows = [
      ['Date', 'Model', 'Storage', 'Color', 'Sale Price', 'Total Cost', 'Net Profit', 'ROI %', 'Days Held', 'Platform'],
      ...filtered.map(d => [
        d.soldDate ? formatDate(d.soldDate) : '',
        d.model, d.storage, d.color,
        d.actualSalePrice ?? 0,
        d.totalCost, d.netProfit.toFixed(2),
        d.roiPercent.toFixed(2),
        d.daysHeld,
        d.platform ?? '',
      ])
    ];
    const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url;
    a.download = `sales-${period}.csv`; a.click();
    URL.revokeObjectURL(url);
    addToast('Export downloaded.', 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales Intelligence"
        subtitle="Performance tracking across all liquidated assets"
        actions={
          <div className="flex items-center gap-2">
            {/* Period selector */}
            <div className="flex bg-surface-high rounded-xl p-1 gap-0.5">
              {(Object.keys(PERIOD_LABELS) as Period[]).map(p => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
                    period === p ? 'bg-primary text-white' : 'text-on-surface-variant hover:text-on-surface'
                  )}
                >
                  {PERIOD_LABELS[p]}
                </button>
              ))}
            </div>
            <button
              onClick={handleExport}
              className="p-2.5 rounded-xl bg-surface-high text-on-surface-variant hover:text-on-surface border border-border transition-all"
              title="Export CSV"
            >
              <Download size={16} />
            </button>
          </div>
        }
      />

      {/* KPI cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <KpiCard
          label="Total Revenue"
          value={formatCurrency(totalRevenue)}
          accent="primary"
          icon={<TrendingUp size={16} />}
          sub={`${filtered.length} sales`}
        />
        <KpiCard
          label="Net Profit"
          value={formatCurrency(totalProfit)}
          accent={totalProfit > 0 ? 'secondary' : 'tertiary'}
          sub={`${margin.toFixed(1)}% margin`}
        />
        <KpiCard
          label="Avg ROI"
          value={`${avgRoi.toFixed(1)}%`}
          accent={avgRoi > 15 ? 'secondary' : avgRoi > 5 ? 'neutral' : 'tertiary'}
        />
        <KpiCard
          label="Avg Days Held"
          value={`${avgDays.toFixed(1)}d`}
          accent={avgDays < 14 ? 'secondary' : avgDays < 30 ? 'neutral' : 'tertiary'}
          sub="Per device"
        />
      </section>

      {/* Table */}
      <div className="bg-surface-low rounded-2xl border border-border overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-on-surface-variant">
            Sold Devices · {filtered.length}
          </p>
          <button
            onClick={() => setSortAsc(a => !a)}
            className="flex items-center gap-1.5 text-[10px] font-semibold text-on-surface-variant hover:text-on-surface transition-colors"
          >
            Date {sortAsc ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
        </div>

        {!soldDevices ? (
          <div className="p-8 space-y-3">
            {[0,1,2].map(i => <div key={i} className="skeleton h-14 rounded-xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<TrendingUp size={22} />}
            title="No sales in this period"
            description="Sold devices will appear here once marked as sold."
            className="py-12"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border">
                  {['Device', 'Sale Date', 'Sale Price', 'Total Cost', 'Net Profit', 'ROI', 'Days'].map(h => (
                    <th key={h} className="px-5 py-3 text-[10px] font-bold uppercase tracking-[0.15em] text-on-surface-variant whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map(device => (
                  <SaleRow key={device.id} device={device} revealSensitiveData={revealSensitiveData} />
                ))}
              </tbody>
              {/* Totals row */}
              <tfoot className="border-t-2 border-border">
                <tr className="bg-surface-overlay">
                  <td colSpan={2} className="px-5 py-3 text-xs font-bold text-on-surface-muted">TOTAL</td>
                  <td className="px-5 py-3 font-mono font-bold text-xs text-on-surface">{formatCurrency(totalRevenue)}</td>
                  <td className="px-5 py-3 font-mono text-xs text-on-surface-variant">—</td>
                  <td className="px-5 py-3 font-mono font-bold text-xs text-secondary">{formatCurrency(totalProfit)}</td>
                  <td className="px-5 py-3 font-mono font-bold text-xs text-secondary">{avgRoi.toFixed(1)}%</td>
                  <td className="px-5 py-3 font-mono text-xs text-on-surface-variant">{avgDays.toFixed(1)}d</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const SaleRow: React.FC<{ device: Device; revealSensitiveData: boolean }> = ({ device, revealSensitiveData }) => (
  <tr className="hover:bg-surface-overlay transition-colors group">
    <td className="px-5 py-3.5">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-surface-high flex items-center justify-center shrink-0">
          <Smartphone size={14} className="text-on-surface-variant" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-on-surface truncate">{device.model}</p>
          <p className="text-[10px] font-mono text-on-surface-variant">
            {revealSensitiveData ? device.imeiOrSerial : device.maskedIdentifier}
          </p>
        </div>
      </div>
    </td>
    <td className="px-5 py-3.5 text-xs text-on-surface-variant whitespace-nowrap">
      {device.soldDate ? formatDate(device.soldDate) : '—'}
    </td>
    <td className="px-5 py-3.5 font-mono text-sm font-semibold text-on-surface whitespace-nowrap">
      {formatCurrency(device.actualSalePrice ?? 0)}
    </td>
    <td className="px-5 py-3.5 font-mono text-sm text-on-surface-variant whitespace-nowrap">
      {formatCurrency(device.totalCost)}
    </td>
    <td className="px-5 py-3.5 whitespace-nowrap">
      <span className={cn('font-mono text-sm font-bold', device.netProfit >= 0 ? 'text-secondary' : 'text-tertiary')}>
        {device.netProfit >= 0 ? '+' : ''}{formatCurrency(device.netProfit)}
      </span>
    </td>
    <td className="px-5 py-3.5 whitespace-nowrap">
      <span className={cn(
        'text-xs font-bold px-2 py-0.5 rounded-full',
        device.roiPercent >= 15 ? 'bg-secondary/10 text-secondary' :
        device.roiPercent >= 5  ? 'bg-primary/10 text-primary' :
        device.roiPercent >= 0  ? 'bg-on-surface-variant/10 text-on-surface-variant' :
        'bg-tertiary/10 text-tertiary'
      )}>
        {device.roiPercent >= 0 ? '+' : ''}{device.roiPercent.toFixed(1)}%
      </span>
    </td>
    <td className="px-5 py-3.5 text-xs text-on-surface-variant">{device.daysHeld}d</td>
  </tr>
);
