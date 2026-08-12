'use client';
import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNotificationStore, useAuthStore } from '@/store';
import { generateId } from '@/lib/utils';
import type { AppNotification } from '@/types';

export function useNotifications() {
  const { user } = useAuthStore();
  const qc = useQueryClient();

  return useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: async (): Promise<AppNotification[]> => {
      if (!user?.id) return [];
      const token = typeof window !== 'undefined' ? localStorage.getItem('apex_token') : null;
      const res = await fetch(`/api/notifications?userId=${user.id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) return [];
      return (await res.json()).data ?? [];
    },
    enabled: !!user?.id,
    staleTime: 30_000,
  });
}

export function useSendNotification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      userIds: string[];
      type: string;
      title: string;
      message: string;
      data?: Record<string, unknown>;
    }) => {
      const res = await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? 'Failed');
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });
}
