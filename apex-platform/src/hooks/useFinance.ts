'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { financeApi } from '@/lib/apiClient';
import { getCurrentPeriod } from '@/utils/calculations';
import { toast } from 'sonner';
import type { Contribution, NavRecord, Penalty } from '@/types';

export function useLatestNAV() {
  return useQuery({
    queryKey: ['nav', 'latest'],
    queryFn: async () => {
      const res = await financeApi.nav();
      return ((res.data ?? []) as NavRecord[])[0] ?? null;
    },
    staleTime: 60_000,
  });
}

export function useNAVHistory() {
  return useQuery({
    queryKey: ['nav', 'history'],
    queryFn: async (): Promise<NavRecord[]> => {
      const res = await financeApi.nav();
      return (res.data ?? []) as NavRecord[];
    },
  });
}

export function useContributions(period?: string, memberId?: string) {
  return useQuery({
    queryKey: ['contributions', period, memberId],
    queryFn: async (): Promise<Contribution[]> => {
      const res = await financeApi.contributions({ period, memberId });
      return (res.data ?? []) as Contribution[];
    },
    staleTime: 30_000,
  });
}

export function useRecordContribution() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      memberId: string; type: Contribution['type']; amount: number;
      period?: string; paymentDate?: string; paymentMethod?: string; reference?: string; notes?: string;
    }) => {
      return financeApi.recordContribution(data as unknown as Record<string, unknown>);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['contributions'] });
      toast.success('Contribution recorded and units allocated');
    },
    onError: (err) => toast.error(`Failed: ${err.message}`),
  });
}

export function usePenalties(memberId?: string, status?: string) {
  return useQuery({
    queryKey: ['penalties', memberId, status],
    queryFn: async (): Promise<Penalty[]> => {
      const res = await financeApi.penalties({ memberId, status });
      return (res.data ?? []) as Penalty[];
    },
  });
}

export function useFinancialSummary() {
  return useQuery({
    queryKey: ['financial-summary'],
    queryFn: async () => {
      const res = await financeApi.summary();
      return res.data as {
        totalNAV: number; unitValue: number; totalUnits: number;
        monthlyContributions: number; outstandingPenalties: number;
      };
    },
    staleTime: 60_000,
  });
}

export function useTransactions() {
  return useQuery({
    queryKey: ['transactions'],
    queryFn: async () => {
      const res = await financeApi.transactions();
      return res.data ?? [];
    },
  });
}

export function useBankAccounts() {
  return useQuery({
    queryKey: ['bank-accounts'],
    queryFn: async () => {
      const res = await financeApi.accounts();
      return res.data ?? [];
    },
  });
}

export function useDividends() {
  return useQuery({
    queryKey: ['dividends'],
    queryFn: async () => {
      const res = await financeApi.dividends();
      return res.data ?? [];
    },
  });
}

export function useUnitLedger() {
  return useQuery({
    queryKey: ['unit-ledger'],
    queryFn: async () => {
      const res = await financeApi.units();
      return res.data ?? [];
    },
  });
}
