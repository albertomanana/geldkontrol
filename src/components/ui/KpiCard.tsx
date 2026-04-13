import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '../../lib/utils';

interface KpiCardProps {
  label: string;
  value: string;
  sub?: string;
  trend?: number;       // positive = up, negative = down, undefined = no trend
  trendLabel?: string;
  accent?: 'primary' | 'secondary' | 'tertiary' | 'neutral';
  icon?: React.ReactNode;
  size?: 'sm' | 'md';
  loading?: boolean;
}

const ACCENT_MAP = {
  primary:   { bar: 'bg-primary',   text: 'text-primary',   glow: 'kpi-primary' },
  secondary: { bar: 'bg-secondary', text: 'text-secondary', glow: 'kpi-secondary' },
  tertiary:  { bar: 'bg-tertiary',  text: 'text-tertiary',  glow: 'kpi-tertiary' },
  neutral:   { bar: 'bg-on-surface-variant', text: 'text-on-surface-muted', glow: 'kpi-neutral' },
};

export const KpiCard: React.FC<KpiCardProps> = ({
  label, value, sub, trend, trendLabel, accent = 'neutral', icon, size = 'md', loading,
}) => {
  const a = ACCENT_MAP[accent];

  if (loading) {
    return (
      <div className="bg-surface-low rounded-2xl p-5 relative overflow-hidden kpi-neutral">
        <div className="skeleton h-3 w-24 mb-4 rounded" />
        <div className="skeleton h-8 w-32 mb-3 rounded" />
        <div className="skeleton h-2.5 w-16 rounded" />
      </div>
    );
  }

  return (
    <div className={cn('bg-surface-low rounded-2xl p-5 relative overflow-hidden group transition-all duration-200 hover:bg-surface-overlay', a.glow)}>
      {/* Accent bar */}
      <span className={cn('absolute top-0 left-0 w-full h-[2px]', a.bar)} />

      <div className="flex items-start justify-between mb-3">
        <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-on-surface-variant leading-none">
          {label}
        </span>
        {icon && <span className={cn('opacity-60', a.text)}>{icon}</span>}
      </div>

      <div className={cn('font-headline font-extrabold tracking-tight text-on-surface leading-none', size === 'md' ? 'text-3xl' : 'text-xl')}>
        {value}
      </div>

      {(trend !== undefined || sub) && (
        <div className="mt-3 flex items-center gap-2">
          {trend !== undefined && (
            <span className={cn(
              'flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-md',
              trend > 0
                ? 'bg-secondary/10 text-secondary'
                : trend < 0
                ? 'bg-tertiary/10 text-tertiary'
                : 'bg-surface-high text-on-surface-variant'
            )}>
              {trend > 0 ? <TrendingUp size={11} /> : trend < 0 ? <TrendingDown size={11} /> : <Minus size={11} />}
              {Math.abs(trend).toFixed(1)}%
            </span>
          )}
          {(trendLabel || sub) && (
            <span className="text-[10px] text-on-surface-variant truncate">{trendLabel ?? sub}</span>
          )}
        </div>
      )}
    </div>
  );
};
