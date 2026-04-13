import Dexie, { type Table } from 'dexie';
import { Device, Transaction, Contact, AppSettings } from '../types';

export class OperatorIntelDB extends Dexie {
  devices!: Table<Device>;
  transactions!: Table<Transaction>;
  contacts!: Table<Contact>;
  settings!: Table<AppSettings>;

  constructor() {
    super('OperatorIntelDB');
    this.version(1).stores({
      devices: '++id, model, status, supplierId, buyerId, purchaseDate, soldDate',
      transactions: '++id, type, category, date, deviceId, isBusiness',
      contacts: '++id, name, role',
      settings: '++id'
    });
  }
}

export const db = new OperatorIntelDB();
