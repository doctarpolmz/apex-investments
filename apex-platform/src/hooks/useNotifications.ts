'use client';
import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';
import { useNotificationStore, useAuthStore } from '@/store';
import { generateId } from '@/lib/utils';
import type { AppNotification } from '@/types';

export function useNotifications() {
  const { user } = useAuthStore();
  const { addNotification, notifications } = useNotificationStore();
  const qc = useQueryClient();

  // Fetch initial notifications from Supabase
  const query = useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: async (): Promise<AppNotification[]> => {
      if (!user?.id) return [];
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);
      return (data ?? []) as AppNotification[];
    },
    enabled: !!user?.id,
    staleTime: 30_000,
  });

  // Subscribe to realtime notifications
  useEffect(() => {
    if (!user?.id) return;
    const channel = supabase
      .channel(`notifications-${user.id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${user.id}`,
      }, (payload) => {
        addNotification(payload.new as AppNotification);
        qc.invalidateQueries({ queryKey: ['notifications', user.id] });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user?.id]);

  return query;
}

// Send a notification (admin action)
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
      const inserts = data.userIds.map(userId => ({
        id: generateId(),
        user_id: userId,
        type: data.type,
        title: data.title,
        message: data.message,
        data: data.data,
        is_read: false,
        channels: ['PUSH', 'EMAIL'],
        created_at: new Date().toISOString(),
      }));
      await supabase.from('notifications').insert(inserts);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });
}

// Send contribution reminder to all defaulting members
export async function sendContributionReminders(period: string): Promise<number> {
  // Get all active members who haven't paid this period
  const { data: members } = await supabase.from('members').select('id').eq('status', 'ACTIVE');
  const { data: paid } = await supabase.from('contributions')
    .select('member_id').eq('period', period).eq('status', 'CONFIRMED');
  const paidIds = new Set(paid?.map(c => c.member_id) ?? []);
  const defaulters = members?.filter(m => !paidIds.has(m.id)) ?? [];

  if (defaulters.length === 0) return 0;

  // Get user IDs for these members
  const { data: users } = await supabase
    .from('users').select('id, member_id')
    .in('member_id', defaulters.map(m => m.id));

  const notifications = (users ?? []).map(u => ({
    id: generateId(),
    user_id: u.id,
    type: 'CONTRIBUTION_REMINDER',
    title: `Contribution Reminder — ${period}`,
    message: `Your monthly contribution of UGX 100,000 for ${period} is due. Please make payment to avoid a penalty.`,
    is_read: false,
    channels: ['EMAIL', 'PUSH', 'WHATSAPP'],
    created_at: new Date().toISOString(),
  }));

  await supabase.from('notifications').insert(notifications);
  return notifications.length;
}
