// ============================================================
// APEX SYNC ENGINE — Offline/Online Synchronization
// ============================================================
import { supabase } from '@/lib/supabase/client';
import { getOfflineDB } from '@/lib/offline/db';
import type { SyncState, OfflineQueueItem } from '@/types';

type SyncListener = (state: SyncState) => void;

class SyncEngine {
  private listeners: Set<SyncListener> = new Set();
  private syncInterval: ReturnType<typeof setInterval> | null = null;
  private state: SyncState = {
    status: 'OFFLINE',
    pendingChanges: 0,
    conflicts: 0,
  };

  subscribe(listener: SyncListener) {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  private emit(state: Partial<SyncState>) {
    this.state = { ...this.state, ...state };
    this.listeners.forEach(l => l(this.state));
  }

  async checkConnectivity(): Promise<boolean> {
    try {
      const { error } = await supabase.from('sync_logs').select('id').limit(1);
      return !error;
    } catch {
      return false;
    }
  }

  async start() {
    if (typeof window === 'undefined') return;
    window.addEventListener('online', () => this.onOnline());
    window.addEventListener('offline', () => this.onOffline());

    const online = await this.checkConnectivity();
    if (online) {
      this.onOnline();
    } else {
      this.onOffline();
    }

    // Periodic sync every 30 seconds
    this.syncInterval = setInterval(async () => {
      if (navigator.onLine) await this.sync();
    }, 30_000);
  }

  stop() {
    if (this.syncInterval) clearInterval(this.syncInterval);
    window.removeEventListener('online', () => this.onOnline());
    window.removeEventListener('offline', () => this.onOffline());
  }

  private async onOnline() {
    this.emit({ status: 'SYNCING' });
    await this.sync();
  }

  private onOffline() {
    this.emit({ status: 'OFFLINE' });
  }

  async sync(): Promise<void> {
    try {
      this.emit({ status: 'SYNCING' });
      const db = getOfflineDB();

      // 1. Push offline queue
      await this.pushOfflineQueue(db);

      // 2. Pull latest from Supabase
      await this.pullFromSupabase(db);

      const pending = await db.getPendingQueueCount();
      await db.setLastSync(new Date());
      this.emit({
        status: 'ONLINE',
        lastSyncAt: new Date().toISOString(),
        pendingChanges: pending,
        conflicts: 0,
        error: undefined,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sync failed';
      this.emit({ status: 'ERROR', error: message });
    }
  }

  private async pushOfflineQueue(db: ReturnType<typeof getOfflineDB>) {
    const queue = await db.offlineQueue
      .where('status').equals('PENDING')
      .toArray();

    for (const item of queue) {
      try {
        await this.processQueueItem(item);
        await db.offlineQueue.update(item.id!, { status: 'PROCESSED' });
      } catch (err) {
        const attempts = (item.attempts || 0) + 1;
        const status = attempts >= 5 ? 'FAILED' : 'PENDING';
        await db.offlineQueue.update(item.id!, { attempts, status });
      }
    }

    await db.clearProcessedQueue();
  }

  private async processQueueItem(item: OfflineQueueItem) {
    const { action, entityType, payload } = item;
    const table = entityType.toLowerCase() + 's';

    switch (action) {
      case 'INSERT':
        await supabase.from(table).insert(payload);
        break;
      case 'UPDATE':
        await supabase.from(table).update(payload).eq('id', (payload as { id: string }).id);
        break;
      case 'DELETE':
        await supabase.from(table).delete().eq('id', (payload as { id: string }).id);
        break;
    }
  }

  private async pullFromSupabase(db: ReturnType<typeof getOfflineDB>) {
    const lastSync = await db.getLastSync();
    const since = lastSync?.toISOString() ?? '2020-01-01T00:00:00Z';

    // Pull members
    const { data: members } = await supabase
      .from('members')
      .select('*')
      .gte('updated_at', since);
    if (members?.length) {
      await db.members.bulkPut(members as never);
    }

    // Pull contributions
    const { data: contribs } = await supabase
      .from('contributions')
      .select('*')
      .gte('created_at', since);
    if (contribs?.length) {
      await db.contributions.bulkPut(contribs as never);
    }

    // Pull nav_records
    const { data: nav } = await supabase
      .from('nav_records')
      .select('*')
      .gte('created_at', since);
    if (nav?.length) {
      await db.navRecords.bulkPut(nav as never);
    }

    // Pull meetings
    const { data: meetings } = await supabase
      .from('meetings')
      .select('*')
      .gte('updated_at', since);
    if (meetings?.length) {
      await db.meetings.bulkPut(meetings as never);
    }

    // Pull elections
    const { data: elections } = await supabase
      .from('elections')
      .select('*')
      .gte('updated_at', since);
    if (elections?.length) {
      await db.elections.bulkPut(elections as never);
    }

    // Pull investments
    const { data: investments } = await supabase
      .from('investments')
      .select('*')
      .gte('updated_at', since);
    if (investments?.length) {
      await db.investments.bulkPut(investments as never);
    }
  }

  getState(): SyncState {
    return this.state;
  }
}

export const syncEngine = new SyncEngine();
