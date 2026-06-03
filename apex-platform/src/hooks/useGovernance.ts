'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';
import { generateId } from '@/lib/utils';
import { toast } from 'sonner';

export function useCommittees() {
  return useQuery({
    queryKey: ['committees'],
    queryFn: async () => {
      const { data } = await supabase
        .from('committees')
        .select('*, memberships:committee_memberships(*, member:members(full_name, member_number))')
        .eq('is_active', true)
        .order('name');
      return data ?? [];
    },
    staleTime: 300_000, // committees rarely change
  });
}

export function useResolutions(meetingId?: string) {
  return useQuery({
    queryKey: ['resolutions', meetingId],
    queryFn: async () => {
      let query = supabase.from('resolutions').select('*').order('created_at', { ascending: false });
      if (meetingId) query = query.eq('meeting_id', meetingId);
      const { data } = await query;
      return data ?? [];
    },
  });
}

export function useCreateResolution() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      title: string; description: string; type: string;
      meetingId?: string; proposedBy?: string; secondedBy?: string;
    }) => {
      const { data: resolution, error } = await supabase
        .from('resolutions')
        .insert({ ...data, id: generateId(), status: 'PROPOSED', votes_for: 0, votes_against: 0, votes_abstain: 0 })
        .select().single();
      if (error) throw new Error(error.message);
      return resolution;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['resolutions'] });
      toast.success('Resolution recorded');
    },
  });
}

export function useUpdateResolutionResult() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      id: string; votesFor: number; votesAgainst: number; votesAbstain: number; result?: string;
    }) => {
      const status = data.votesFor > data.votesAgainst ? 'PASSED' : 'FAILED';
      await supabase.from('resolutions')
        .update({ votes_for: data.votesFor, votes_against: data.votesAgainst, votes_abstain: data.votesAbstain, status, result: data.result })
        .eq('id', data.id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['resolutions'] });
      toast.success('Resolution result recorded');
    },
  });
}

// Constitutional provisions tracking
export function useConstitutionalProvisions() {
  return useQuery({
    queryKey: ['constitution'],
    queryFn: async () => ({
      version: '1.0',
      effectiveDate: '2026-01-15',
      totalArticles: 25,
      protectedClauses: 5,
      lastAmendment: null,
      provisions: [
        { article: 3, title: 'Objectives', protected: false, summary: 'Investment and wealth creation for members' },
        { article: 7, title: 'Membership', protected: false, summary: 'Eligibility, application, probation requirements' },
        { article: 8, title: 'Financial Obligations', protected: false, summary: 'UGX 100,000/month, 200,000 registration fee' },
        { article: 11, title: 'NAV & Unit Value', protected: false, summary: 'Quarterly NAV recalculation formula' },
        { article: 15, title: 'Governance', protected: true, summary: 'Executive structure, term limits, succession' },
        { article: 19, title: 'Investments', protected: false, summary: 'Categories, due diligence, approval process' },
        { article: 22, title: 'Dissolution', protected: true, summary: 'Requires 75% majority vote and 30-day notice' },
      ],
    }),
    staleTime: Infinity,
  });
}
