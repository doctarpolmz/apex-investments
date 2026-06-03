import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AuthUser, SyncState, AppNotification, DashboardMetrics } from '@/types';

// ── Auth Store ────────────────────────────────────────────────
interface AuthStore {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  setUser: (user: AuthUser | null) => void;
  setToken: (token: string | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isLoading: true,
      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),
      setLoading: (isLoading) => set({ isLoading }),
      logout: () => set({ user: null, token: null }),
    }),
    {
      name: 'apex-auth',
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? localStorage : {
          getItem: () => null,
          setItem: () => {},
          removeItem: () => {},
        }
      ),
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);

// ── Sync Store ────────────────────────────────────────────────
interface SyncStore {
  syncState: SyncState;
  setSyncState: (state: Partial<SyncState>) => void;
}

export const useSyncStore = create<SyncStore>()((set) => ({
  syncState: { status: 'OFFLINE', pendingChanges: 0, conflicts: 0 },
  setSyncState: (state) =>
    set((s) => ({ syncState: { ...s.syncState, ...state } })),
}));

// ── Notifications Store ───────────────────────────────────────
interface NotificationStore {
  notifications: AppNotification[];
  unreadCount: number;
  addNotification: (n: AppNotification) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  removeNotification: (id: string) => void;
}

export const useNotificationStore = create<NotificationStore>()((set) => ({
  notifications: [],
  unreadCount: 0,
  addNotification: (n) =>
    set((s) => ({
      notifications: [n, ...s.notifications].slice(0, 100),
      unreadCount: s.unreadCount + (n.isRead ? 0 : 1),
    })),
  markRead: (id) =>
    set((s) => ({
      notifications: s.notifications.map(n =>
        n.id === id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n
      ),
      unreadCount: Math.max(0, s.unreadCount - 1),
    })),
  markAllRead: () =>
    set((s) => ({
      notifications: s.notifications.map(n => ({ ...n, isRead: true })),
      unreadCount: 0,
    })),
  removeNotification: (id) =>
    set((s) => ({
      notifications: s.notifications.filter(n => n.id !== id),
    })),
}));

// ── UI Store ──────────────────────────────────────────────────
interface UIStore {
  sidebarCollapsed: boolean;
  activeModal: string | null;
  theme: 'light' | 'dark' | 'system';
  setSidebarCollapsed: (v: boolean) => void;
  toggleSidebar: () => void;
  openModal: (id: string) => void;
  closeModal: () => void;
  setTheme: (t: 'light' | 'dark' | 'system') => void;
}

export const useUIStore = create<UIStore>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      activeModal: null,
      theme: 'dark',
      setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      openModal: (id) => set({ activeModal: id }),
      closeModal: () => set({ activeModal: null }),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'apex-ui',
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? localStorage : {
          getItem: () => null,
          setItem: () => {},
          removeItem: () => {},
        }
      ),
      partialize: (state) => ({ sidebarCollapsed: state.sidebarCollapsed, theme: state.theme }),
    }
  )
);

// ── Dashboard Store ───────────────────────────────────────────
interface DashboardStore {
  metrics: DashboardMetrics | null;
  lastFetchedAt: string | null;
  setMetrics: (m: DashboardMetrics) => void;
}

export const useDashboardStore = create<DashboardStore>()((set) => ({
  metrics: null,
  lastFetchedAt: null,
  setMetrics: (metrics) => set({ metrics, lastFetchedAt: new Date().toISOString() }),
}));

// ── Election Live Store ───────────────────────────────────────
interface ElectionLiveState {
  electionId: string | null;
  liveTally: Record<string, number>; // candidateId → votes
  turnout: number;
  totalEligible: number;
  isLive: boolean;
  startLiveTracking: (electionId: string, totalEligible: number) => void;
  updateTally: (candidateId: string, votes: number) => void;
  updateTurnout: (count: number) => void;
  stopLiveTracking: () => void;
}

export const useElectionLiveStore = create<ElectionLiveState>()((set) => ({
  electionId: null,
  liveTally: {},
  turnout: 0,
  totalEligible: 0,
  isLive: false,
  startLiveTracking: (electionId, totalEligible) =>
    set({ electionId, totalEligible, liveTally: {}, turnout: 0, isLive: true }),
  updateTally: (candidateId, votes) =>
    set((s) => ({ liveTally: { ...s.liveTally, [candidateId]: votes } })),
  updateTurnout: (count) => set({ turnout: count }),
  stopLiveTracking: () =>
    set({ electionId: null, liveTally: {}, turnout: 0, isLive: false }),
}));
