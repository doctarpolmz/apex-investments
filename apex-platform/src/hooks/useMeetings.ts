'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';
import { getOfflineDB } from '@/lib/offline/db';
import { generateId } from '@/lib/utils';
import { toast } from 'sonner';
import type { Meeting } from '@/types';

export function useMeetings(status?: string) {
  return useQuery({
    queryKey: ['meetings', status],
    queryFn: async (): Promise<Meeting[]> => {
      try {
        let query = supabase
          .from('meetings')
          .select('*, agenda:agendas(count), attendance:attendance(count)')
          .order('scheduled_date', { ascending: false });
        if (status) query = query.eq('status', status);
        const { data } = await query;
        if (data) return data as Meeting[];
      } catch {}
      const db = getOfflineDB();
      let meetings = await db.meetings.orderBy('scheduledDate').reverse().toArray();
      if (status) meetings = meetings.filter(m => m.status === status);
      return meetings;
    },
    staleTime: 30_000,
  });
}

export function useMeeting(id: string) {
  return useQuery({
    queryKey: ['meeting', id],
    queryFn: async () => {
      const { data } = await supabase
        .from('meetings')
        .select('*, agendas(*), attendance(*, member:members(full_name, member_number)), resolutions(*)')
        .eq('id', id)
        .single();
      return data as Meeting;
    },
    enabled: !!id,
  });
}

export function useCreateMeeting() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Meeting> & { scheduledTime?: string }) => {
      const id = generateId();
      const payload = {
        ...data, id,
        status: 'SCHEDULED',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      const { error } = await supabase.from('meetings').insert(payload);
      if (error) throw new Error(error.message);
      const db = getOfflineDB();
      await db.meetings.add(payload as unknown as Meeting);
      return payload;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['meetings'] });
      toast.success('Meeting scheduled successfully');
    },
    onError: (err) => toast.error(`Failed: ${err.message}`),
  });
}

export function useRecordAttendance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { meetingId: string; records: Array<{ memberId: string; status: string }> }) => {
      const inserts = data.records.map(r => ({
        id: generateId(),
        meeting_id: data.meetingId,
        member_id: r.memberId,
        status: r.status,
        created_at: new Date().toISOString(),
      }));
      await supabase.from('attendance').upsert(inserts, { onConflict: 'meeting_id,member_id' });
    },
    onSuccess: (_, { meetingId }) => {
      qc.invalidateQueries({ queryKey: ['meeting', meetingId] });
      toast.success('Attendance recorded');
    },
  });
}

export function useUpcomingMeetings() {
  return useQuery({
    queryKey: ['meetings', 'upcoming'],
    queryFn: async (): Promise<Meeting[]> => {
      const { data } = await supabase
        .from('meetings')
        .select('*')
        .eq('status', 'SCHEDULED')
        .gte('scheduled_date', new Date().toISOString())
        .order('scheduled_date', { ascending: true })
        .limit(5);
      return (data ?? []) as Meeting[];
    },
    staleTime: 60_000,
  });
}
