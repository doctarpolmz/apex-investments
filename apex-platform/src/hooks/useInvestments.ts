'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';
import { generateId } from '@/lib/utils';
import { toast } from 'sonner';
import type { Investment, InvestmentProposal } from '@/types';
import { calculateROI, calculatePortfolioAllocation } from '@/utils/calculations';

export function useInvestments() {
  return useQuery({
    queryKey: ['investments'],
    queryFn: async (): Promise<Investment[]> => {
      const { data } = await supabase
        .from('investments')
        .select('*')
        .order('acquisition_date', { ascending: false });
      return (data ?? []) as Investment[];
    },
    staleTime: 60_000,
  });
}

export function useInvestmentProposals(status?: string) {
  return useQuery({
    queryKey: ['investment-proposals', status],
    queryFn: async (): Promise<InvestmentProposal[]> => {
      let query = supabase
        .from('investment_proposals')
        .select('*, member:members(full_name, member_number)')
        .order('submitted_at', { ascending: false });
      if (status) query = query.eq('status', status);
      const { data } = await query;
      return (data ?? []).map((p: Record<string, unknown>) => ({
        ...p,
        proposerName: (p.member as { full_name: string })?.full_name,
      })) as InvestmentProposal[];
    },
  });
}

export function usePortfolioSummary() {
  return useQuery({
    queryKey: ['portfolio-summary'],
    queryFn: async () => {
      const { data: investments } = await supabase
        .from('investments')
        .select('*')
        .eq('status', 'ACTIVE');

      const active = (investments ?? []) as Investment[];
      const totalValue = active.reduce((s, i) => s + (i.currentValue ?? i.acquisitionCost), 0);
      const totalCost = active.reduce((s, i) => s + i.acquisitionCost, 0);
      const overallROI = calculateROI(totalValue, totalCost);
      const allocation = calculatePortfolioAllocation(
        active.map(i => ({ category: i.category, currentValue: i.currentValue ?? i.acquisitionCost }))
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
      const { count } = await supabase
        .from('investment_proposals')
        .select('*', { count: 'exact', head: true });
      const proposalNumber = `AIS-INV-${String((count ?? 0) + 1).padStart(3, '0')}`;
      const payload = {
        ...data, id: generateId(), proposal_number: proposalNumber,
        status: 'SUBMITTED', submitted_at: new Date().toISOString(),
      };
      const { error } = await supabase.from('investment_proposals').insert(payload);
      if (error) throw new Error(error.message);
      return payload;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['investment-proposals'] });
      toast.success('Proposal submitted for technical screening');
    },
    onError: (err) => toast.error(`Submission failed: ${err.message}`),
  });
}
