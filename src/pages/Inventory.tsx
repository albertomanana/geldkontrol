import React, { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db';
import { formatCurrency, cn, STATUS_COLORS, STATUS_LABELS } from '../lib/utils';
import {
  Search, Plus, Smartphone, Battery, Database, Clock,
  ChevronRight, Filter, X, SortAsc, SortDesc
} from 'lucide-react';
import { Device, DeviceStatusFilter, SortField, SortDirection } from '../types';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';
import { AddDeviceModal } from '../components/ui/AddDeviceModal';
import { useStore } from '../store/useStore';

const STATUS_FILTER_OPTIONS: { v: DeviceStatusFilter; l: string }[] = [
  { v: 'all',       l: 'All' },
  { v: 'bought',    l: 'Bought' },
  { v: 'repairing', l: 'Repairing' },
  { v: 'ready',     l: 'Ready' },
  { v: 'listed',    l: 'Listed' },
  { v: 'reserved',  l: 'Reserved' },
];

const SORT_OPTIONS: { v: SortField; l: string }[] = [
  { v: 'purchaseDate',  l: 'Date Added' },
  { v: 'daysHeld',      l: 'Days Held' },
  { v: 'purchasePrice', l: 'Cost' },
  { v: 'netProfit',     l: 'Profit' },
  { v: 'model',         l: 'Model' },
];

export const Inventory: React.FC = () => {
  const { revealSensitiveData } = useStore();
  const [addOpen, setAddOpen] = useState(false);
  const [search, setSearch]         = useState('');
  const [statusFilter, setStatus]   = useState<DeviceStatusFilter>('all');
  const [sortField, setSortField]   = useState<SortField>('purchaseDate');
  const [sortDir, setSortDir]       = useState<SortDirection>('desc');
  const [showFilters, setShowFilters] = useState(false);
  const [selected, setSelected]     = useState<Device | null>(null);

  const devices = useLiveQuery(() =>
    db.devices.filter(d => d.status !== 'sold' && d.status !== 'cancelled').toArray()
  );

  const filtered = useMemo(() => {
    if (!devices) return [];
    let out = devices;

    // Search
    if (search) {
      const q = search.toLowerCase();
      out = out.filter(d =>
        d.model.toLowerCase().includes(q) ||
        d.brand.toLowerCase().includes(q) ||
        d.color.toLowerCase().includes(q) ||
        d.imeiOrSerial.includes(q) ||
        d.storage.toLowerCase().includes(q)
      );
    }

    // Status
    if (statusFilter !== 'all') {
      out = out.filter(d => d.status === statusFilter);
    }

    // Sort
    out = [...out].sort((a, b) => {
      let diff = 0;
      if (sortField === 'model')         diff = a.model.localeCompare(b.model);
      else if (sortField === 'purchaseDate') diff = new Date(a.purchaseDate).getTime() - new Date(b.purchaseDate).getTime();
      else                               diff = (a[sortField] as number) - (b[sortField] as number);
      return sortDir === 'asc' ? diff : -diff;
    });

    return out;
  }, [devices, search, statusFilter, sortField, sortDir]);

  const toggleSort = (f: SortField) => {
    if (sortField === f) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(f); setSortDir('desc'); }
  };

  return (
    <>
      <div className="space-y-5">
        <PageHeader
          title="Device Vault"
          subtitle={devices ? `${devices.length} active unit${devices.length !== 1 ? 's' : ''} in inventory` : undefined}
          actions={
            <button
              onClick={() => setAddOpen(true)}
              className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-primary/90 active:scale-[0.98] transition-all shadow-lg shadow-primary/20"
            >
              <Plus size={16} /> Add Device
            </button>
          }
        />

        {/* Search + filter bar */}
        <div className="bg-surface-low rounded-2xl p-4 border border-border space-y-3">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
              <input
                type="text"
                placeholder="Search model, IMEI, color…"
                className="w-full bg-surface-high rounded-lg py-2.5 pl-9 pr-4 text-sm text-on-surface placeholder:text-on-surface-variant border border-transparent focus:border-primary/50 focus:outline-none transition-colors"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface">
                  <X size={14} />
                </button>
              )}
            </div>
            <button
              onClick={() => setShowFilters(f => !f)}
              className={cn('px-3.5 py-2 rounded-xl text-sm font-semibold transition-all border', showFilters ? 'bg-primary/10 text-primary border-primary/30' : 'bg-surface-high text-on-surface-variant border-border hover:text-on-surface')}
            >
              <Filter size={16} />
            </button>
          </div>

          {showFilters && (
            <div className="flex flex-wrap gap-2 pt-1">
              {/* Status pills */}
              <div className="flex gap-1.5 flex-wrap">
                {STATUS_FILTER_OPTIONS.map(o => (
                  <button
                    key={o.v}
                    onClick={() => setStatus(o.v)}
                    className={cn(
                      'px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all border',
                      statusFilter === o.v
                        ? 'bg-primary text-white border-primary'
                        : 'bg-surface-high text-on-surface-variant border-border hover:border-primary/30'
                    )}
                  >{o.l}</button>
                ))}
              </div>
              {/* Sort */}
              <div className="ml-auto flex gap-1">
                {SORT_OPTIONS.map(o => (
                  <button
                    key={o.v}
                    onClick={() => toggleSort(o.v)}
                    className={cn(
                      'flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-all',
                      sortField === o.v
                        ? 'bg-surface-highest text-on-surface'
                        : 'text-on-surface-variant hover:bg-surface-high'
                    )}
                  >
                    {o.l}
                    {sortField === o.v && (sortDir === 'asc' ? <SortAsc size={11} /> : <SortDesc size={11} />)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Device Grid */}
        {!devices ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[0,1,2,3].map(i => (
              <div key={i} className="bg-surface-low rounded-2xl p-5 space-y-3">
                <div className="skeleton h-3 w-20 rounded" />
                <div className="skeleton h-6 w-36 rounded" />
                <div className="skeleton h-3 w-24 rounded" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Smartphone size={24} />}
            title={search || statusFilter !== 'all' ? 'No devices match' : 'No devices yet'}
            description={search || statusFilter !== 'all'
              ? 'Try adjusting your search or filters.'
              : 'Add your first device to start tracking inventory.'}
            action={
              !search && statusFilter === 'all' ? (
                <button
                  onClick={() => setAddOpen(true)}
                  className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-primary/90 transition-all"
                >
                  <Plus size={16} /> Add First Device
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map(device => (
              <DeviceCard
                key={device.id}
                device={device}
                revealSensitiveData={revealSensitiveData}
                onClick={() => setSelected(device)}
              />
            ))}
          </div>
        )}
      </div>

      <AddDeviceModal open={addOpen} onClose={() => setAddOpen(false)} />

      {/* Device detail drawer */}
      {selected && (
        <DeviceDrawer device={selected} onClose={() => setSelected(null)} />
      )}
    </>
  );
};

// ─── Device Card ─────────────────────────────────────────────────────────────

const DeviceCard: React.FC<{
  device: Device;
  revealSensitiveData: boolean;
  onClick: () => void;
}> = ({ device, revealSensitiveData, onClick }) => {
  const stale = device.daysHeld > 30;
  const c = STATUS_COLORS[device.status];

  return (
    <button
      onClick={onClick}
      className={cn(
        'group bg-surface-low rounded-2xl p-5 border text-left transition-all duration-200',
        'hover:bg-surface-overlay hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5',
        'active:scale-[0.98]',
        stale ? 'border-tertiary/20' : 'border-border'
      )}
    >
      {/* Header row */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <p className="font-headline font-bold text-base text-on-surface truncate">{device.model}</p>
          <p className="text-[10px] text-on-surface-variant mt-0.5 font-mono">
            {revealSensitiveData ? device.imeiOrSerial : device.maskedIdentifier}
          </p>
        </div>
        <StatusBadge status={device.status} />
      </div>

      {/* Specs row */}
      <div className="flex gap-2 mb-4">
        <span className="inline-flex items-center gap-1 bg-surface-high rounded-lg px-2 py-1 text-[10px] font-semibold text-on-surface-variant">
          <Database size={10} /> {device.storage}
        </span>
        <span className={cn(
          'inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold',
          device.batteryHealth >= 85 ? 'bg-secondary/10 text-secondary' :
          device.batteryHealth >= 70 ? 'bg-yellow-500/10 text-yellow-400' :
          'bg-tertiary/10 text-tertiary'
        )}>
          <Battery size={10} /> {device.batteryHealth}%
        </span>
        <span className="inline-flex items-center gap-1 bg-surface-high rounded-lg px-2 py-1 text-[10px] font-semibold text-on-surface-variant">
          {device.cosmeticGrade}
        </span>
      </div>

      {/* Footer */}
      <div className="flex items-end justify-between border-t border-border pt-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">Cost Basis</p>
          <p className="font-headline font-bold text-sm text-on-surface">{formatCurrency(device.totalCost)}</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant flex items-center gap-1 justify-end">
            <Clock size={10} /> Age
          </p>
          <p className={cn('font-headline font-bold text-sm', stale ? 'text-tertiary' : device.daysHeld > 14 ? 'text-yellow-400' : 'text-secondary')}>
            {device.daysHeld}d
          </p>
        </div>
      </div>
    </button>
  );
};

// ─── Device Drawer ────────────────────────────────────────────────────────────

import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, XCircle, Eye, EyeOff } from 'lucide-react';

const DeviceDrawer: React.FC<{ device: Device; onClose: () => void }> = ({ device, onClose }) => {
  const { revealSensitiveData, setRevealSensitiveData } = useStore();

  const checks = [
    ['iCloud Unlocked',    device.checklist.icloudUnlocked],
    ['Screen Functional',  device.checklist.screenFunctional],
    ['Battery Tested',     device.checklist.batteryTested],
    ['Cameras Tested',     device.checklist.camerasTested],
    ['Face ID Tested',     device.checklist.faceIdTested],
    ['Speakers Tested',    device.checklist.speakersTested],
    ['Buttons Tested',     device.checklist.buttonsTested],
  ] as [string, boolean][];

  const passCount = checks.filter(([, v]) => v).length;

  return (
    <AnimatePresence>
      <>
        <motion.div
          className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
        />
        <motion.div
          className="fixed right-0 top-0 bottom-0 z-[201] w-full max-w-sm bg-surface-low border-l border-border flex flex-col"
          initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 28, stiffness: 300 }}
        >
          {/* Drawer header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
            <div>
              <p className="font-headline font-bold text-base text-on-surface">{device.model}</p>
              <p className="text-[10px] text-on-surface-variant">{device.storage} · {device.color}</p>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg hover:bg-surface-high text-on-surface-variant">
              <X size={18} />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* Status + hold time */}
            <div className="flex gap-3">
              <div className="flex-1 bg-surface-high rounded-xl p-3 text-center">
                <StatusBadge status={device.status} size="sm" />
                <p className="text-[10px] text-on-surface-variant mt-1">Status</p>
              </div>
              <div className="flex-1 bg-surface-high rounded-xl p-3 text-center">
                <p className={cn('font-headline font-bold text-lg', device.daysHeld > 30 ? 'text-tertiary' : 'text-secondary')}>
                  {device.daysHeld}d
                </p>
                <p className="text-[10px] text-on-surface-variant">Held</p>
              </div>
              <div className="flex-1 bg-surface-high rounded-xl p-3 text-center">
                <p className="font-headline font-bold text-lg text-on-surface">{device.batteryHealth}%</p>
                <p className="text-[10px] text-on-surface-variant">Battery</p>
              </div>
            </div>

            {/* Financials */}
            <div className="bg-surface-high rounded-2xl p-4 space-y-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant mb-3">Financials</p>
              {[
                ['Purchase Price', device.purchasePrice],
                ['Repair Cost', device.repairCost],
                ['Platform Fees', device.platformFees],
                ['Shipping', device.shippingCost],
                ['Other', device.miscCost],
              ].filter(([, v]) => (v as number) > 0).map(([l, v]) => (
                <div key={l as string} className="flex justify-between text-sm">
                  <span className="text-on-surface-variant">{l as string}</span>
                  <span className="font-mono font-semibold text-on-surface">{formatCurrency(v as number)}</span>
                </div>
              ))}
              <div className="border-t border-border pt-2 flex justify-between font-bold">
                <span className="text-on-surface-muted">Total Cost</span>
                <span className="font-mono text-on-surface">{formatCurrency(device.totalCost)}</span>
              </div>
              <div className="flex justify-between font-bold text-secondary">
                <span>Expected Profit</span>
                <span className="font-mono">{formatCurrency(device.expectedSalePrice - device.totalCost)}</span>
              </div>
            </div>

            {/* IMEI */}
            <div className="bg-surface-high rounded-2xl p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">IMEI / Serial</p>
                <button
                  onClick={() => setRevealSensitiveData(!revealSensitiveData)}
                  className="text-on-surface-variant hover:text-on-surface p-1"
                >
                  {revealSensitiveData ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              <p className="font-mono text-sm text-on-surface tracking-wider">
                {revealSensitiveData ? device.imeiOrSerial : device.maskedIdentifier}
              </p>
            </div>

            {/* Checklist */}
            <div className="bg-surface-high rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">QC Checklist</p>
                <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full', passCount === checks.length ? 'bg-secondary/10 text-secondary' : 'bg-tertiary/10 text-tertiary')}>
                  {passCount}/{checks.length}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {checks.map(([label, passed]) => (
                  <div key={label} className={cn('flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs', passed ? 'text-secondary' : 'text-on-surface-variant')}>
                    {passed ? <CheckCircle2 size={13} /> : <XCircle size={13} className="opacity-40" />}
                    <span className={passed ? 'font-medium' : 'opacity-50'}>{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Notes */}
            {device.notes && (
              <div className="bg-surface-high rounded-2xl p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant mb-2">Notes</p>
                <p className="text-sm text-on-surface-muted leading-relaxed">{device.notes}</p>
              </div>
            )}
          </div>
        </motion.div>
      </>
    </AnimatePresence>
  );
};
