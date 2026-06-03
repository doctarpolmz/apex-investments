import Dexie, { Table } from 'dexie';
import type {
  Member, Contribution, Penalty, NavRecord, Meeting, Election,
  Investment, Document, Transaction, AppNotification, OfflineQueueItem
} from '@/types';

export class ApexOfflineDB extends Dexie {
  members!: Table<Member>;
  contributions!: Table<Contribution>;
  penalties!: Table<Penalty>;
  navRecords!: Table<NavRecord>;
  meetings!: Table<Meeting>;
  elections!: Table<Election>;
  investments!: Table<Investment>;
  documents!: Table<Document>;
  transactions!: Table<Transaction>;
  notifications!: Table<AppNotification>;
  offlineQueue!: Table<OfflineQueueItem>;
  syncMeta!: Table<{ key: string; value: unknown }>;

  constructor() {
    super('ApexInvestmentSyndicateDB');

    this.version(1).stores({
      members:       '++id, memberNumber, email, status, memberCategory, goodStanding, updatedAt',
      contributions: '++id, memberId, type, period, status, paymentDate, createdAt',
      penalties:     '++id, memberId, type, status, dueDate, createdAt',
      navRecords:    '++id, quarter, recordDate, createdAt',
      meetings:      '++id, type, status, scheduledDate, createdAt',
      elections:     '++id, type, status, votingStart, votingEnd, createdAt',
      investments:   '++id, category, status, acquisitionDate, createdAt',
      documents:     '++id, type, status, createdAt',
      transactions:  '++id, type, direction, status, createdAt',
      notifications: '++id, userId, type, isRead, createdAt',
      offlineQueue:  '++id, action, entityType, status, timestamp',
      syncMeta:      'key',
    });
  }

  async getLastSync(): Promise<Date | null> {
    const meta = await this.syncMeta.get('lastSync');
    return meta ? new Date(meta.value as string) : null;
  }

  async setLastSync(date: Date): Promise<void> {
    await this.syncMeta.put({ key: 'lastSync', value: date.toISOString() });
  }

  async getPendingQueueCount(): Promise<number> {
    return this.offlineQueue.where('status').equals('PENDING').count();
  }

  async addToQueue(item: Omit<OfflineQueueItem, 'id' | 'attempts'>): Promise<void> {
    await this.offlineQueue.add({ ...item, attempts: 0, id: crypto.randomUUID() });
  }

  async clearProcessedQueue(): Promise<void> {
    await this.offlineQueue.where('status').equals('PROCESSED').delete();
  }
}

let _db: ApexOfflineDB | null = null;

export function getOfflineDB(): ApexOfflineDB {
  if (typeof window === 'undefined') throw new Error('Offline DB only available in browser');
  if (!_db) _db = new ApexOfflineDB();
  return _db;
}

export async function seedOfflineDemo(): Promise<void> {
  const db = getOfflineDB();
  const existing = await db.members.count();
  if (existing > 0) return;

  const demoMembers: Partial<Member>[] = [
    {
      id: '1', memberNumber: 'AIS-0001', fullName: 'David Kamya', email: 'dkamya@apex.ug',
      phone: '+256700000001', memberCategory: 'FOUNDING', status: 'ACTIVE',
      goodStanding: true, votingRightsActive: true, canHoldOffice: true,
      joinDate: '2026-01-15', totalUnits: 45, totalContributed: 4500000,
      createdAt: '2026-01-15', updatedAt: '2026-05-01'
    },
    {
      id: '2', memberNumber: 'AIS-0002', fullName: 'Sarah Nakato', email: 'snakato@apex.ug',
      phone: '+256700000002', memberCategory: 'FOUNDING', status: 'ACTIVE',
      goodStanding: true, votingRightsActive: true, canHoldOffice: true,
      joinDate: '2026-01-15', totalUnits: 38, totalContributed: 3800000,
      createdAt: '2026-01-15', updatedAt: '2026-05-01'
    },
    {
      id: '3', memberNumber: 'AIS-0003', fullName: 'Robert Ssemakula', email: 'rssemakula@apex.ug',
      phone: '+256700000003', memberCategory: 'FOUNDING', status: 'ACTIVE',
      goodStanding: true, votingRightsActive: true, canHoldOffice: true,
      joinDate: '2026-01-15', totalUnits: 52, totalContributed: 5200000,
      createdAt: '2026-01-15', updatedAt: '2026-05-01'
    },
    {
      id: '4', memberNumber: 'AIS-0004', fullName: 'Grace Achieng', email: 'gachieng@apex.ug',
      phone: '+256700000004', memberCategory: 'ACTIVE', status: 'PROBATIONARY',
      goodStanding: false, votingRightsActive: false, canHoldOffice: false,
      joinDate: '2026-03-01', totalUnits: 5, totalContributed: 700000,
      createdAt: '2026-03-01', updatedAt: '2026-05-01'
    },
  ];

  await db.members.bulkAdd(demoMembers as Member[]);

  const navRecord: Partial<NavRecord> = {
    id: '1', recordDate: '2026-03-31', quarter: '2026-Q1',
    totalBankBalance: 22000000, sovereignBondValue: 15000000,
    propertyValue: 0, otherAssetValue: 0, totalLiabilities: 500000,
    totalNav: 36500000, totalUnitsIssued: 365, unitValue: 100000,
    calculatedBy: 'Treasurer', createdAt: '2026-04-05'
  };
  await db.navRecords.add(navRecord as NavRecord);
}
