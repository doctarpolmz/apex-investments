'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { meetingsApi } from '@/lib/apiClient';
import { toast } from 'sonner';
import type { Meeting } from '@/types';

export function useMeetings(status?: string) {
  return useQuery({
    queryKey: ['meetings', status],
    queryFn: async (): Promise<Meeting[]> => {
      const res = await meetingsApi.list({ status });
      return (res.data ?? []) as Meeting[];
    },
    staleTime: 30_000,
  });
}

export function useMeeting(id: string) {
  return useQuery({
    queryKey: ['meeting', id],
    queryFn: async () => {
      const res = await fetch(`/api/meetings/${id}`);
      if (!res.ok) return null;
      return (await res.json()).data as Meeting;
    },
    enabled: !!id,
  });
}

export function useCreateMeeting() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Meeting> & { scheduledTime?: string }) => {
      return meetingsApi.create(data as unknown as Record<string, unknown>);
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
      const res = await fetch(`/api/meetings/${data.meetingId}/attendance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ records: data.records }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? 'Failed');
      return res.json();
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
      const res = await meetingsApi.list({ upcoming: true });
      return (res.data ?? []) as Meeting[];
    },
    staleTime: 60_000,
  });
}
