'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export function useCommittees() {
  return useQuery({
    queryKey: ['committees'],
    queryFn: async () => {
      const res = await fetch('/api/governance?type=committees');
      if (!res.ok) return [];
      return (await res.json()).data ?? [];
    },
    staleTime: 300_000,
  });
}

export function useResolutions(meetingId?: string) {
  return useQuery({
    queryKey: ['resolutions', meetingId],
    queryFn: async () => {
      const q = meetingId ? `?meetingId=${meetingId}` : '';
      const res = await fetch(`/api/governance?type=resolutions${meetingId ? `&meetingId=${meetingId}` : ''}`);
      if (!res.ok) return [];
      return (await res.json()).data ?? [];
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
      const res = await fetch('/api/governance?type=resolutions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? 'Failed');
      return (await res.json()).data;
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
      const res = await fetch(`/api/governance?type=resolution-result&id=${data.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? 'Failed');
      return (await res.json()).data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['resolutions'] });
      toast.success('Resolution result recorded');
    },
  });
}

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
