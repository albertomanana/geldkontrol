import React, { useState } from 'react';
import { X, Smartphone, DollarSign, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';
import { db } from '../../db/db';
import { computeDeviceFields, Device } from '../../types';
import { useStore } from '../../store/useStore';

interface AddDeviceModalProps {
  open: boolean;
  onClose: () => void;
}

const STORAGE_OPTIONS = ['64GB', '128GB', '256GB', '512GB', '1TB'];
const GRADE_OPTIONS   = ['A+', 'A', 'B', 'C'];
const STATUS_OPTIONS  = [
  { v: 'bought',    l: 'Bought' },
  { v: 'repairing', l: 'Repairing' },
  { v: 'ready',     l: 'Ready to Sell' },
  { v: 'listed',    l: 'Listed' },
] as const;

const EMPTY = {
  model: '', brand: 'Apple', series: '', storage: '128GB',
  color: '', batteryHealth: 85, cosmeticGrade: 'A',
  carrierStatus: 'Unlocked', simLockStatus: 'No',
  imeiOrSerial: '', maskedIdentifier: '',
  sourceType: 'Private Buyout', purchaseLocation: '',
  purchasePrice: '' as unknown as number,
  expectedSalePrice: '' as unknown as number,
  platformFees: 0, shippingCost: 0, repairCost: 0,
  cleaningCost: 0, accessoryCost: 0, miscCost: 0,
  status: 'bought' as const,
  notes: '',
};

export const AddDeviceModal: React.FC<AddDeviceModalProps> = ({ open, onClose }) => {
  const { addToast } = useStore();
  const [form, setForm] = useState({ ...EMPTY });
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);

  const set = (k: keyof typeof EMPTY, v: unknown) =>
    setForm(f => ({ ...f, [k]: v }));

  const handleClose = () => {
    setForm({ ...EMPTY });
    setStep(1);
    onClose();
  };

  const handleSave = async () => {
    if (!form.model || !form.purchasePrice) {
      addToast('Model and purchase price are required.', 'error');
      return;
    }
    setSaving(true);
    try {
      const imei = form.imeiOrSerial.trim();
      const now = new Date();
      const computed = computeDeviceFields({
        purchasePrice: Number(form.purchasePrice),
        platformFees: form.platformFees,
        shippingCost: form.shippingCost,
        repairCost: form.repairCost,
        cleaningCost: form.cleaningCost,
        accessoryCost: form.accessoryCost,
        miscCost: form.miscCost,
        actualSalePrice: undefined,
        purchaseDate: now,
        soldDate: undefined,
      });

      const device: Device = {
        ...form,
        nickname: `${form.brand.slice(0, 3).toUpperCase()}-${form.model.replace(/\s+/g, '').slice(-6).toUpperCase()}`,
        purchasePrice: Number(form.purchasePrice),
        expectedSalePrice: Number(form.expectedSalePrice) || 0,
        imeiOrSerial: imei,
        maskedIdentifier: imei.length > 6
          ? imei.slice(0, 6) + '••••••' + imei.slice(-3)
          : '••••••',
        purchaseDate: now,
        paymentStatus: 'completed',
        riskScore: 2,
        trustScore: 4,
        checklist: {
          icloudUnlocked: false, screenFunctional: false,
          batteryTested: false, camerasTested: false,
          faceIdTested: false, speakersTested: false, buttonsTested: false,
        },
        createdAt: now,
        updatedAt: now,
        ...computed,
      };

      await db.devices.add(device);
      addToast(`${form.model} added to inventory.`, 'success');
      handleClose();
    } catch (err) {
      addToast('Failed to save device. Please try again.', 'error');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={handleClose}
          />
          {/* Sheet */}
          <motion.div
            className="fixed bottom-0 left-0 right-0 z-[201] md:top-1/2 md:left-1/2 md:bottom-auto md:-translate-x-1/2 md:-translate-y-1/2 md:w-[520px]"
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
          >
            <div className="bg-surface-low rounded-t-3xl md:rounded-2xl border border-border overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Smartphone size={16} className="text-primary" />
                  </div>
                  <div>
                    <p className="font-headline font-bold text-sm text-on-surface">Add Device</p>
                    <p className="text-[10px] text-on-surface-variant">Step {step} of 2</p>
                  </div>
                </div>
                <button onClick={handleClose} className="p-1.5 rounded-lg hover:bg-surface-high text-on-surface-variant">
                  <X size={18} />
                </button>
              </div>

              {/* Progress bar */}
              <div className="h-0.5 bg-surface-high">
                <motion.div
                  className="h-full bg-primary"
                  animate={{ width: step === 1 ? '50%' : '100%' }}
                  transition={{ duration: 0.3 }}
                />
              </div>

              {/* Body */}
              <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto">
                {step === 1 ? (
                  <>
                    <Field label="Brand">
                      <select value={form.brand} onChange={e => set('brand', e.target.value)} className={INPUT}>
                        <option>Apple</option><option>Samsung</option><option>Google</option>
                      </select>
                    </Field>
                    <Field label="Model *">
                      <input placeholder="e.g. iPhone 15 Pro" value={form.model} onChange={e => set('model', e.target.value)} className={INPUT} />
                    </Field>
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Storage">
                        <select value={form.storage} onChange={e => set('storage', e.target.value)} className={INPUT}>
                          {STORAGE_OPTIONS.map(o => <option key={o}>{o}</option>)}
                        </select>
                      </Field>
                      <Field label="Grade">
                        <select value={form.cosmeticGrade} onChange={e => set('cosmeticGrade', e.target.value)} className={INPUT}>
                          {GRADE_OPTIONS.map(o => <option key={o}>{o}</option>)}
                        </select>
                      </Field>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Color">
                        <input placeholder="e.g. Graphite" value={form.color} onChange={e => set('color', e.target.value)} className={INPUT} />
                      </Field>
                      <Field label="Battery %">
                        <input type="number" min={0} max={100} value={form.batteryHealth} onChange={e => set('batteryHealth', Number(e.target.value))} className={INPUT} />
                      </Field>
                    </div>
                    <Field label="IMEI / Serial">
                      <input placeholder="15-digit IMEI or serial number" value={form.imeiOrSerial} onChange={e => set('imeiOrSerial', e.target.value)} className={cn(INPUT, 'font-mono')} />
                    </Field>
                    <Field label="Status">
                      <select value={form.status} onChange={e => set('status', e.target.value as typeof form.status)} className={INPUT}>
                        {STATUS_OPTIONS.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
                      </select>
                    </Field>
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Purchase Price *">
                        <div className="relative">
                          <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
                          <input type="number" placeholder="0" value={form.purchasePrice || ''} onChange={e => set('purchasePrice', e.target.value)} className={cn(INPUT, 'pl-8')} />
                        </div>
                      </Field>
                      <Field label="Expected Sale">
                        <div className="relative">
                          <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
                          <input type="number" placeholder="0" value={form.expectedSalePrice || ''} onChange={e => set('expectedSalePrice', e.target.value)} className={cn(INPUT, 'pl-8')} />
                        </div>
                      </Field>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Repair Cost">
                        <div className="relative">
                          <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
                          <input type="number" placeholder="0" value={form.repairCost || ''} onChange={e => set('repairCost', Number(e.target.value))} className={cn(INPUT, 'pl-8')} />
                        </div>
                      </Field>
                      <Field label="Platform Fees">
                        <div className="relative">
                          <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
                          <input type="number" placeholder="0" value={form.platformFees || ''} onChange={e => set('platformFees', Number(e.target.value))} className={cn(INPUT, 'pl-8')} />
                        </div>
                      </Field>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Shipping">
                        <div className="relative">
                          <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
                          <input type="number" placeholder="0" value={form.shippingCost || ''} onChange={e => set('shippingCost', Number(e.target.value))} className={cn(INPUT, 'pl-8')} />
                        </div>
                      </Field>
                      <Field label="Other Costs">
                        <div className="relative">
                          <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
                          <input type="number" placeholder="0" value={form.miscCost || ''} onChange={e => set('miscCost', Number(e.target.value))} className={cn(INPUT, 'pl-8')} />
                        </div>
                      </Field>
                    </div>
                    <Field label="Source / Location">
                      <input placeholder="e.g. Tokyo Logistics" value={form.purchaseLocation} onChange={e => set('purchaseLocation', e.target.value)} className={INPUT} />
                    </Field>
                    <Field label="Notes">
                      <textarea rows={2} placeholder="Any additional notes..." value={form.notes} onChange={e => set('notes', e.target.value)} className={cn(INPUT, 'resize-none')} />
                    </Field>

                    {/* Estimated profit preview */}
                    {form.purchasePrice && form.expectedSalePrice && (
                      <div className="bg-surface-high rounded-xl p-3 border border-border">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant mb-2">Est. Profit Preview</p>
                        <div className="flex justify-between text-sm">
                          <span className="text-on-surface-variant">Total cost</span>
                          <span className="font-mono font-semibold text-on-surface">
                            ${(Number(form.purchasePrice) + form.repairCost + form.platformFees + form.shippingCost + form.miscCost).toFixed(0)}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm mt-1">
                          <span className="text-on-surface-variant">Expected profit</span>
                          <span className={cn('font-mono font-bold', (Number(form.expectedSalePrice) - Number(form.purchasePrice) - form.repairCost - form.platformFees) > 0 ? 'text-secondary' : 'text-tertiary')}>
                            ${(Number(form.expectedSalePrice) - Number(form.purchasePrice) - form.repairCost - form.platformFees - form.shippingCost - form.miscCost).toFixed(0)}
                          </span>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Footer */}
              <div className="px-5 py-4 border-t border-border flex gap-3">
                {step === 2 && (
                  <button onClick={() => setStep(1)} className="flex-1 py-2.5 rounded-xl bg-surface-high text-on-surface-muted text-sm font-semibold hover:bg-surface-highest transition-colors">
                    Back
                  </button>
                )}
                {step === 1 ? (
                  <button
                    onClick={() => { if (form.model) setStep(2); else addToast('Enter model name first.', 'error'); }}
                    className="flex-1 py-2.5 rounded-xl bg-primary text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors active:scale-[0.98]"
                  >
                    Next: Pricing <ChevronRight size={16} />
                  </button>
                ) : (
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex-1 py-2.5 rounded-xl bg-primary text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors active:scale-[0.98] disabled:opacity-50"
                  >
                    {saving ? 'Saving…' : 'Add to Inventory'}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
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
