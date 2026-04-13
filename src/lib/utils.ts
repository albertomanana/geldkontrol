import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { DeviceStatus } from '../types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCurrencyExact(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

export function formatDate(date: Date | string | number): string {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDateShort(date: Date | string | number): string {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatPercent(value: number, decimals = 1): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(decimals)}%`;
}

export function maskIdentifier(raw: string): string {
  if (raw.length <= 6) return '••••••';
  return raw.slice(0, 6) + '••••••' + raw.slice(-3);
}

// ─── Status helpers ──────────────────────────────────────────────────────────

export const STATUS_COLORS: Record<DeviceStatus, { bg: string; text: string; dot: string }> = {
  researching: { bg: 'bg-on-surface-variant/10', text: 'text-on-surface-variant', dot: 'bg-on-surface-variant' },
  negotiating: { bg: 'bg-primary/10', text: 'text-primary', dot: 'bg-primary' },
  bought:      { bg: 'bg-primary/10', text: 'text-primary', dot: 'bg-primary' },
  repairing:   { bg: 'bg-yellow-500/10', text: 'text-yellow-400', dot: 'bg-yellow-400' },
  cleaning:    { bg: 'bg-blue-500/10', text: 'text-blue-400', dot: 'bg-blue-400' },
  ready:       { bg: 'bg-secondary/10', text: 'text-secondary', dot: 'bg-secondary' },
  listed:      { bg: 'bg-secondary/20', text: 'text-secondary', dot: 'bg-secondary' },
  reserved:    { bg: 'bg-purple-500/10', text: 'text-purple-400', dot: 'bg-purple-400' },
  sold:        { bg: 'bg-secondary/5', text: 'text-on-surface-variant', dot: 'bg-on-surface-variant' },
  returned:    { bg: 'bg-tertiary/10', text: 'text-tertiary', dot: 'bg-tertiary' },
  cancelled:   { bg: 'bg-tertiary/10', text: 'text-tertiary', dot: 'bg-tertiary' },
};

export const STATUS_LABELS: Record<DeviceStatus, string> = {
  researching: 'Researching',
  negotiating: 'Negotiating',
  bought:      'Bought',
  repairing:   'Repairing',
  cleaning:    'Cleaning',
  ready:       'Ready',
  listed:      'Listed',
  reserved:    'Reserved',
  sold:        'Sold',
  returned:    'Returned',
  cancelled:   'Cancelled',
};

export function pluralize(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}
