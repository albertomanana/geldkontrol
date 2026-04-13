import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db';
import { startOfMonth, endOfMonth, subMonths, isWithinInterval } from 'date-fns';
import { AnalyticsSnapshot } from '../types';

export function useAnalytics(): AnalyticsSnapshot | null {
  const devices = useLiveQuery(() => db.devices.toArray());
  const transactions = useLiveQuery(() => db.transactions.toArray());

  if (!devices || !transactions) return null;

  const now = new Date();
  const currentMonthStart = startOfMonth(now);
  const currentMonthEnd = endOfMonth(now);
  const lastMonthStart = startOfMonth(subMonths(now, 1));
  const lastMonthEnd = endOfMonth(subMonths(now, 1));

  const inMonth = (d: Date | undefined, start: Date, end: Date) =>
    d != null && isWithinInterval(new Date(d), { start, end });

  // Cash: sum of all income minus all expenses from transactions ledger
  const cashAvailable = transactions.reduce((acc, t) => {
    if (t.type === 'income') return acc + t.amount;
    if (t.type === 'expense') return acc - t.amount;
    return acc;
  }, 0);

  const activeDevices = devices.filter(d => d.status !== 'sold' && d.status !== 'cancelled');
  const soldDevices   = devices.filter(d => d.status === 'sold');

  // Inventory value = sum of totalCost for active units (not just purchasePrice)
  const inventoryValue = activeDevices.reduce((acc, d) => acc + (d.totalCost || d.purchasePrice), 0);

  // Monthly profit — use netProfit from device record (already computed on save)
  const monthlyProfit = soldDevices
    .filter(d => inMonth(d.soldDate, currentMonthStart, currentMonthEnd))
    .reduce((acc, d) => acc + d.netProfit, 0);

  const lastMonthProfit = soldDevices
    .filter(d => inMonth(d.soldDate, lastMonthStart, lastMonthEnd))
    .reduce((acc, d) => acc + d.netProfit, 0);

  const totalRevenue = soldDevices.reduce((acc, d) => acc + (d.actualSalePrice ?? 0), 0);
  const totalProfit  = soldDevices.reduce((acc, d) => acc + d.netProfit, 0);

  const avgRoi = soldDevices.length > 0
    ? soldDevices.reduce((acc, d) => acc + d.roiPercent, 0) / soldDevices.length
    : 0;

  const avgDaysHeld = soldDevices.length > 0
    ? soldDevices.reduce((acc, d) => acc + d.daysHeld, 0) / soldDevices.length
    : 0;

  const staleThreshold = 30;
  const staleStock = activeDevices.filter(d => d.daysHeld > staleThreshold).length;

  return {
    cashAvailable,
    inventoryValue,
    monthlyProfit,
    lastMonthProfit,
    totalRevenue,
    totalProfit,
    avgRoi,
    avgDaysHeld,
    activeStock: activeDevices.length,
    staleStock,
    soldCount: soldDevices.length,
    devices,
    transactions,
  };
}
