'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';
import { getOfflineDB } from '@/lib/offline/db';
import { generateId } from '@/lib/utils';
import { calculateUnitsFromContribution, getCurrentPeriod, calculateLatePenalty } from '@/utils/calculations';
import { toast } from 'sonner';
import type { Contribution, NavRecord, Penalty } from '@/types';

// ── Latest NAV ────────────────────────────────────────────────
export function useLatestNAV() {
  return useQuery({
    queryKey: ['nav', 'latest'],
    queryFn: async () => {
      try {
        const { data } = await supabase
          .from('nav_records')
          .select('*')
          .order('record_date', { ascending: false })
          .limit(1)
          .single();
        if (data) return data as NavRecord;
      } catch {}
      const db = getOfflineDB();
      const records = await db.navRecords.orderBy('recordDate').reverse().limit(1).toArray();
      return records[0] ?? null;
    },
    staleTime: 60_000,
  });
}

// ── NAV History ───────────────────────────────────────────────
export function useNAVHistory() {
  return useQuery({
    queryKey: ['nav', 'history'],
    queryFn: async (): Promise<NavRecord[]> => {
      try {
        const { data } = await supabase
          .from('nav_records')
          .select('*')
          .order('record_date', { ascending: false });
        if (data) return data as NavRecord[];
      } catch {}
      const db = getOfflineDB();
      return db.navRecords.orderBy('recordDate').reverse().toArray();
    },
  });
}

// ── Contributions for a period ────────────────────────────────
export function useContributions(period?: string, memberId?: string) {
  return useQuery({
    queryKey: ['contributions', period, memberId],
    queryFn: async (): Promise<Contribution[]> => {
      try {
        let query = supabase
          .from('contributions')
          .select('*, member:members(full_name, member_number)')
          .order('payment_date', { ascending: false });
        if (period) query = query.eq('period', period);
        if (memberId) query = query.eq('member_id', memberId);
        const { data } = await query;
        if (data) return data.map((c: Record<string,unknown>) => ({
          ...c,
          memberName: (c.member as { full_name: string })?.full_name,
          memberNumber: (c.member as { member_number: string })?.member_number,
        })) as Contribution[];
      } catch {}
      const db = getOfflineDB();
      let contribs = await db.contributions.toArray();
      if (period) contribs = contribs.filter(c => c.period === period);
      if (memberId) contribs = contribs.filter(c => c.memberId === memberId);
      return contribs;
    },
    staleTime: 30_000,
  });
}

// ── Record contribution ───────────────────────────────────────
export function useRecordContribution() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      memberId: string; type: Contribution['type']; amount: number;
      period?: string; paymentDate?: string; paymentMethod?: string; reference?: string; notes?: string;
    }) => {
      const { data: latestNav } = await supabase
        .from('nav_records').select('unit_value').order('record_date', { ascending: false }).limit(1).single();
      const unitValue = latestNav?.unit_value ?? 100000;
      const unitsAllocated = data.type === 'MONTHLY' || data.type === 'REGISTRATION_FEE' || data.type === 'TOPUP'
        ? calculateUnitsFromContribution(data.amount, unitValue) : 0;

      const contribution: Record<string, unknown> = {
        id: generateId(), member_id: data.memberId, type: data.type, amount: data.amount,
        period: data.period ?? (data.type === 'MONTHLY' ? getCurrentPeriod() : null),
        payment_date: data.paymentDate ?? new Date().toISOString().split('T')[0],
        payment_method: data.paymentMethod, reference: data.reference, notes: data.notes,
        status: 'CONFIRMED', units_allocated: unitsAllocated, unit_value_at_time: unitValue,
        currency: 'UGX', created_at: new Date().toISOString(),
      };

      try {
        await supabase.from('contributions').insert(contribution);
        if (unitsAllocated > 0) {
          await supabase.from('units').upsert(
            { member_id: data.memberId, units: unitsAllocated },
            { onConflict: 'member_id', ignoreDuplicates: false }
          );
        }
      } catch {}

      const db = getOfflineDB();
      await db.contributions.add(contribution as unknown as Contribution);
      return contribution;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['contributions'] });
      toast.success('Contribution recorded and units allocated');
    },
    onError: (err) => toast.error(`Failed: ${err.message}`),
  });
}

// ── Outstanding penalties ─────────────────────────────────────
export function usePenalties(memberId?: string, status?: string) {
  return useQuery({
    queryKey: ['penalties', memberId, status],
    queryFn: async (): Promise<Penalty[]> => {
      try {
        let query = supabase.from('penalties')
          .select('*, member:members(full_name, member_number)')
          .order('created_at', { ascending: false });
        if (memberId) query = query.eq('member_id', memberId);
        if (status) query = query.eq('status', status);
        const { data } = await query;
        if (data) return data.map((p: Record<string,unknown>) => ({
          ...p, memberName: (p.member as {full_name:string})?.full_name,
        })) as Penalty[];
      } catch {}
      const db = getOfflineDB();
      return db.penalties.toArray();
    },
  });
}

// ── Financial summary for dashboard ──────────────────────────
export function useFinancialSummary() {
  return useQuery({
    queryKey: ['financial-summary'],
    queryFn: async () => {
      const currentPeriod = getCurrentPeriod();
      const [navRes, contribRes, penaltyRes] = await Promise.all([
        supabase.from('nav_records').select('total_nav, unit_value, total_units_issued').order('record_date', { ascending: false }).limit(1).single(),
        supabase.from('contributions').select('amount').eq('status', 'CONFIRMED').eq('period', currentPeriod),
        supabase.from('penalties').select('amount').eq('status', 'OUTSTANDING'),
      ]);

      const nav = navRes.data ?? { total_nav: 36500000, unit_value: 100000, total_units_issued: 365 };
      const monthlyTotal = (contribRes.data ?? []).reduce((s: number, c: { amount: number }) => s + c.amount, 0);
      const penaltyTotal = (penaltyRes.data ?? []).reduce((s: number, p: { amount: number }) => s + p.amount, 0);

      return {
        totalNAV: nav.total_nav,
        unitValue: nav.unit_value,
        totalUnits: nav.total_units_issued,
        monthlyContributions: monthlyTotal,
        outstandingPenalties: penaltyTotal,
      };
    },
    staleTime: 60_000,
  });
}
