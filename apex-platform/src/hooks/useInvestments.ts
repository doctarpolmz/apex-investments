'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { investmentsApi } from '@/lib/apiClient';
import { toast } from 'sonner';
import { calculateROI, calculatePortfolioAllocation } from '@/utils/calculations';
import type { Investment, InvestmentProposal } from '@/types';

export function useInvestments() {
  return useQuery({
    queryKey: ['investments'],
    queryFn: async (): Promise<Investment[]> => {
      const res = await investmentsApi.list();
      return (res.data ?? []) as Investment[];
    },
    staleTime: 60_000,
  });
}

export function useInvestmentProposals(status?: string) {
  return useQuery({
    queryKey: ['investment-proposals', status],
    queryFn: async (): Promise<InvestmentProposal[]> => {
      const res = await investmentsApi.proposals(status);
      return (res.data ?? []) as InvestmentProposal[];
    },
  });
}

export function usePortfolioSummary() {
  return useQuery({
    queryKey: ['portfolio-summary'],
    queryFn: async () => {
      const res = await investmentsApi.list('ACTIVE');
      const active = (res.data ?? []) as Investment[];
      const totalValue = active.reduce((s, i) => s + Number((i as any).currentValue ?? (i as any).current_value ?? (i as any).acquisitionCost ?? 0), 0);
      const totalCost = active.reduce((s, i) => s + Number((i as any).acquisitionCost ?? (i as any).acquisition_cost ?? 0), 0);
      const overallROI = calculateROI(totalValue, totalCost);
      const allocation = calculatePortfolioAllocation(
        active.map(i => ({
          category: i.category,
          currentValue: Number((i as any).currentValue ?? (i as any).current_value ?? (i as any).acquisitionCost ?? 0),
        }))
      );
      return { investments: active, totalValue, totalCost, overallROI, allocation };
    },
    staleTime: 60_000,
  });
}

export function useSubmitProposal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<InvestmentProposal, 'id' | 'proposalNumber' | 'status' | 'submittedAt'>) => {
      return investmentsApi.submitProposal(data as unknown as Record<string, unknown>);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['investment-proposals'] });
      toast.success('Proposal submitted for technical screening');
    },
    onError: (err) => toast.error(`Submission failed: ${err.message}`),
  });
}
