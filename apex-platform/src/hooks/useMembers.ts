'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getOfflineDB } from '@/lib/offline/db';
import { supabase } from '@/lib/supabase/client';
import { generateId } from '@/lib/utils';
import { generateMemberNumber } from '@/utils/calculations';
import { toast } from 'sonner';
import type { Member, FilterOptions } from '@/types';

// ── Fetch all members (offline-first) ─────────────────────────
export function useMembers(filters?: FilterOptions) {
  return useQuery({
    queryKey: ['members', filters],
    queryFn: async (): Promise<Member[]> => {
      try {
        // Try Supabase first
        let query = supabase
          .from('members')
          .select('*')
          .order('created_at', { ascending: false });

        if (filters?.status) query = query.eq('status', filters.status);
        if (filters?.search) {
          query = query.or(
            `full_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%,member_number.ilike.%${filters.search}%`
          );
        }

        const { data, error } = await query;
        if (!error && data) return data as Member[];
      } catch {
        // fall through to offline
      }

      // Offline fallback
      const db = getOfflineDB();
      let members = await db.members.toArray();
      if (filters?.status) members = members.filter(m => m.status === filters.status);
      if (filters?.search) {
        const q = filters.search.toLowerCase();
        members = members.filter(m =>
          m.fullName.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q) ||
          m.memberNumber.toLowerCase().includes(q)
        );
      }
      return members;
    },
    staleTime: 30_000,
  });
}

// ── Fetch single member ───────────────────────────────────────
export function useMember(id: string) {
  return useQuery({
    queryKey: ['member', id],
    queryFn: async (): Promise<Member | null> => {
      try {
        const { data } = await supabase
          .from('members')
          .select('*, kyc:member_kyc(*), units(*)')
          .eq('id', id)
          .single();
        if (data) return data as Member;
      } catch { /* offline */ }

      const db = getOfflineDB();
      return (await db.members.get(id)) ?? null;
    },
    enabled: !!id,
  });
}

// ── Create member ─────────────────────────────────────────────
export function useCreateMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (memberData: Omit<Member, 'id' | 'memberNumber' | 'createdAt' | 'updatedAt'>) => {
      const db = getOfflineDB();
      const count = await db.members.count();
      const id = generateId();
      const memberNumber = generateMemberNumber(count + 1);
      const now = new Date().toISOString();
      const newMember: Member = {
        ...memberData, id, memberNumber,
        createdAt: now, updatedAt: now,
      };

      // Save offline
      await db.members.add(newMember);

      // Queue for sync
      await db.addToQueue({
        id: generateId(),
        action: 'INSERT',
        entityType: 'Member',
        entityId: id,
        payload: newMember as unknown as Record<string, unknown>,
        timestamp: now,
        status: 'PENDING',
      });

      // Try online
      try {
        await supabase.from('members').insert(newMember);
      } catch { /* will sync later */ }

      return newMember;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['members'] });
      toast.success('Member registered successfully');
    },
    onError: (err) => toast.error(`Registration failed: ${err.message}`),
  });
}

// ── Update member ─────────────────────────────────────────────
export function useUpdateMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Member> }) => {
      const now = new Date().toISOString();
      const updated = { ...data, updatedAt: now };

      const db = getOfflineDB();
      await db.members.update(id, updated);

      await db.addToQueue({
        id: generateId(), action: 'UPDATE', entityType: 'Member',
        entityId: id, payload: { id, ...updated } as Record<string, unknown>,
        timestamp: now, status: 'PENDING',
      });

      try {
        await supabase.from('members').update(updated).eq('id', id);
      } catch { /* sync later */ }

      return updated;
    },
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['members'] });
      qc.invalidateQueries({ queryKey: ['member', id] });
      toast.success('Member updated');
    },
    onError: (err) => toast.error(`Update failed: ${err.message}`),
  });
}

// ── Member stats ──────────────────────────────────────────────
export function useMemberStats() {
  return useQuery({
    queryKey: ['member-stats'],
    queryFn: async () => {
      try {
        const [totalRes, activeRes, probationaryRes, suspendedRes, goodStandingRes, canVoteRes] =
          await Promise.all([
            supabase.from('members').select('id', { count: 'exact', head: true }),
            supabase.from('members').select('id', { count: 'exact', head: true }).eq('status', 'ACTIVE'),
            supabase.from('members').select('id', { count: 'exact', head: true }).eq('status', 'PROBATIONARY'),
            supabase.from('members').select('id', { count: 'exact', head: true }).eq('status', 'SUSPENDED'),
            supabase.from('members').select('id', { count: 'exact', head: true }).eq('goodStanding', true),
            supabase.from('members').select('id', { count: 'exact', head: true }).eq('votingRightsActive', true),
          ]);

        return {
          total: totalRes.count ?? 0,
          active: activeRes.count ?? 0,
          probationary: probationaryRes.count ?? 0,
          suspended: suspendedRes.count ?? 0,
          goodStanding: goodStandingRes.count ?? 0,
          canVote: canVoteRes.count ?? 0,
        };
      } catch {
        const db = getOfflineDB();
        const all = await db.members.toArray();
        return {
          total: all.length,
          active: all.filter(m => m.status === 'ACTIVE').length,
          probationary: all.filter(m => m.status === 'PROBATIONARY').length,
          suspended: all.filter(m => m.status === 'SUSPENDED').length,
          goodStanding: all.filter(m => m.goodStanding).length,
          canVote: all.filter(m => m.votingRightsActive).length,
        };
      }
    },
    staleTime: 60_000,
  });
}
