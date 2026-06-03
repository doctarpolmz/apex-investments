'use client';
import { useEffect, useCallback } from 'react';
import { useSyncStore } from '@/store';
import { syncEngine } from '@/lib/sync/engine';

export function useSync() {
  const { syncState, setSyncState } = useSyncStore();

  useEffect(() => {
    // Subscribe to sync engine state changes
    const unsubscribe = syncEngine.subscribe((state) => {
      setSyncState(state);
    });

    // Start engine
    syncEngine.start();

    return () => {
      unsubscribe();
      syncEngine.stop();
    };
  }, []);

  const triggerSync = useCallback(async () => {
    await syncEngine.sync();
  }, []);

  return {
    status: syncState.status,
    isOnline: syncState.status === 'ONLINE',
    isOffline: syncState.status === 'OFFLINE',
    isSyncing: syncState.status === 'SYNCING',
    hasError: syncState.status === 'ERROR',
    lastSyncAt: syncState.lastSyncAt,
    pendingChanges: syncState.pendingChanges,
    conflicts: syncState.conflicts,
    error: syncState.error,
    triggerSync,
  };
}
