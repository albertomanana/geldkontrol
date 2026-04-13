export type DeviceStatus =
  | 'researching'
  | 'negotiating'
  | 'bought'
  | 'repairing'
  | 'cleaning'
  | 'ready'
  | 'listed'
  | 'reserved'
  | 'sold'
  | 'returned'
  | 'cancelled';

export type ContactRole = 'buyer' | 'supplier' | 'technician' | 'other';
export type PaymentStatus = 'pending' | 'completed' | 'failed';
export type TransactionType = 'income' | 'expense' | 'transfer';

export interface DeviceChecklist {
  icloudUnlocked: boolean;
  screenFunctional: boolean;
  batteryTested: boolean;
  camerasTested: boolean;
  faceIdTested: boolean;
  speakersTested: boolean;
  buttonsTested: boolean;
}

export interface Device {
  id?: number;
  nickname: string;
  brand: string;
  model: string;
  series: string;
  storage: string;
  color: string;
  batteryHealth: number;
  cosmeticGrade: string;
  carrierStatus: string;
  simLockStatus: string;
  imeiOrSerial: string;
  maskedIdentifier: string;
  sourceType: string;
  supplierId?: number;
  purchaseDate: Date;
  purchasePrice: number;
  expectedSalePrice: number;
  actualSalePrice?: number;
  platform?: string;
  platformFees: number;
  shippingCost: number;
  repairCost: number;
  cleaningCost: number;
  accessoryCost: number;
  miscCost: number;
  totalCost: number;
  grossRevenue: number;
  netProfit: number;
  roiPercent: number;
  daysHeld: number;
  status: DeviceStatus;
  riskScore: number;
  trustScore: number;
  notes: string;
  purchaseLocation: string;
  listedDate?: Date;
  soldDate?: Date;
  buyerId?: number;
  paymentStatus: PaymentStatus;
  returnWindowEnd?: Date;
  checklist: DeviceChecklist;
  createdAt: Date;
  updatedAt: Date;
}

/** Recalculate all derived numeric fields for a device. Always call before saving. */
export function computeDeviceFields(
  d: Pick<
    Device,
    | 'purchasePrice'
    | 'platformFees'
    | 'shippingCost'
    | 'repairCost'
    | 'cleaningCost'
    | 'accessoryCost'
    | 'miscCost'
    | 'actualSalePrice'
    | 'purchaseDate'
    | 'soldDate'
  >
): Pick<Device, 'totalCost' | 'grossRevenue' | 'netProfit' | 'roiPercent' | 'daysHeld'> {
  const totalCost =
    (d.purchasePrice ?? 0) +
    (d.platformFees ?? 0) +
    (d.shippingCost ?? 0) +
    (d.repairCost ?? 0) +
    (d.cleaningCost ?? 0) +
    (d.accessoryCost ?? 0) +
    (d.miscCost ?? 0);

  const grossRevenue = d.actualSalePrice ?? 0;
  const netProfit = grossRevenue - totalCost;
  const roiPercent = totalCost > 0 ? (netProfit / totalCost) * 100 : 0;

  const endDate = d.soldDate ? new Date(d.soldDate) : new Date();
  const startDate = new Date(d.purchaseDate);
  const daysHeld = Math.max(
    0,
    Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
  );

  return { totalCost, grossRevenue, netProfit, roiPercent, daysHeld };
}

export interface Transaction {
  id?: number;
  type: TransactionType;
  category: string;
  amount: number;
  date: Date;
  description: string;
  isBusiness: boolean;
  isRecurring: boolean;
  deviceId?: number;
  accountLabel: string;
  createdAt: Date;
}

export interface Contact {
  id?: number;
  name: string;
  role: ContactRole;
  email?: string;
  phone?: string;
  notes: string;
  trustLevel: number;
  totalDeals: number;
  totalSpent: number;
  totalEarned: number;
  lastDealDate?: Date;
  createdAt: Date;
}

export interface AppSettings {
  id?: number;
  appName: string;
  currency: string;
  targetProfitDefault: number;
  targetRoiDefault: number;
  staleInventoryThresholdDays: number;
  riskThresholdPercent: number;
  isAppLocked: boolean;
  appPin?: string;
  sessionTimeoutMinutes: number;
  revealSensitiveData: boolean;
  updatedAt: Date;
}

export type DeviceStatusFilter = DeviceStatus | 'all';
export type SortField = 'purchaseDate' | 'purchasePrice' | 'daysHeld' | 'netProfit' | 'model';
export type SortDirection = 'asc' | 'desc';

export interface InventoryFilter {
  search: string;
  status: DeviceStatusFilter;
  sortField: SortField;
  sortDir: SortDirection;
}

export interface AnalyticsSnapshot {
  cashAvailable: number;
  inventoryValue: number;
  monthlyProfit: number;
  lastMonthProfit: number;
  totalRevenue: number;
  totalProfit: number;
  avgRoi: number;
  avgDaysHeld: number;
  activeStock: number;
  staleStock: number;
  soldCount: number;
  devices: Device[];
  transactions: Transaction[];
}
