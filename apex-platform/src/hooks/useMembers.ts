'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { membersApi } from '@/lib/apiClient';
import { generateId } from '@/lib/utils';
import { generateMemberNumber } from '@/utils/calculations';
import { toast } from 'sonner';
import type { Member, FilterOptions } from '@/types';

export function useMembers(filters?: FilterOptions) {
  return useQuery({
    queryKey: ['members', filters],
    queryFn: async (): Promise<Member[]> => {
      const res = await membersApi.list({
        status: filters?.status,
        search: filters?.search,
      });
      return (res.data ?? []) as Member[];
    },
    staleTime: 30_000,
  });
}

export function useMember(id: string) {
  return useQuery({
    queryKey: ['member', id],
    queryFn: async (): Promise<Member | null> => {
      const res = await fetch(`/api/members/${id}`);
      if (!res.ok) return null;
      const data = await res.json();
      return data.data as Member;
    },
    enabled: !!id,
  });
}

export function useCreateMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (memberData: Omit<Member, 'id' | 'memberNumber' | 'createdAt' | 'updatedAt'>) => {
      const res = await membersApi.create(memberData as unknown as Record<string, unknown>);
      return res.data as Member;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['members'] });
      toast.success('Member registered successfully');
    },
    onError: (err) => toast.error(`Registration failed: ${err.message}`),
  });
}

export function useUpdateMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Member> }) => {
      const res = await fetch(`/api/members/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? 'Update failed');
      return (await res.json()).data;
    },
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['members'] });
      qc.invalidateQueries({ queryKey: ['member', id] });
      toast.success('Member updated');
    },
    onError: (err) => toast.error(`Update failed: ${err.message}`),
  });
}

export function useMemberStats() {
  return useQuery({
    queryKey: ['member-stats'],
    queryFn: async () => {
      const res = await membersApi.list({ limit: 500 });
      const all = (res.data ?? []) as Member[];
      return {
        total: res.total,
        active: all.filter(m => m.status === 'ACTIVE').length,
        probationary: all.filter(m => m.status === 'PROBATIONARY').length,
        suspended: all.filter(m => m.status === 'SUSPENDED').length,
        goodStanding: all.filter(m => m.goodStanding).length,
        canVote: all.filter(m => m.votingRightsActive).length,
      };
    },
    staleTime: 60_000,
  });
}
