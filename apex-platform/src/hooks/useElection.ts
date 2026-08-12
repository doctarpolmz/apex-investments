'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { electionsApi } from '@/lib/apiClient';
import { toast } from 'sonner';
import type { Election } from '@/types';

export function useElections(status?: string) {
  return useQuery({
    queryKey: ['elections', status],
    queryFn: async (): Promise<Election[]> => {
      const res = await electionsApi.list(status);
      return (res.data ?? []) as Election[];
    },
    staleTime: 15_000,
  });
}

export function useElection(id: string) {
  return useQuery({
    queryKey: ['election', id],
    queryFn: async () => {
      const res = await fetch(`/api/elections/${id}`);
      if (!res.ok) return null;
      return (await res.json()).data as Election;
    },
    enabled: !!id,
    refetchInterval: 10_000,
  });
}

// Stub — realtime not available without Supabase
export function useElectionRealtime(_electionId: string, _totalEligible: number) {
  // No-op: realtime requires Supabase. Polling via refetchInterval in useElection covers this.
}

export function useCastVote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      electionId: string;
      votes: Array<{ positionId: string; candidateId: string }>;
      voterId: string;
      votingWeight?: number;
    }) => {
      return electionsApi.castVote(payload.electionId, payload);
    },
    onSuccess: (_, { electionId }) => {
      qc.invalidateQueries({ queryKey: ['election', electionId] });
      toast.success('Ballot cast successfully');
    },
    onError: (err) => toast.error(`Vote failed: ${err.message}`),
  });
}

export function useCreateElection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Election>) => {
      return electionsApi.create(data as unknown as Record<string, unknown>);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['elections'] });
      toast.success('Election created');
    },
    onError: (err) => toast.error(`Failed: ${err.message}`),
  });
}

export function useHasVoted(electionId: string, userId: string) {
  return useQuery({
    queryKey: ['has-voted', electionId, userId],
    queryFn: async () => {
      const res = await fetch(`/api/elections/${electionId}/has-voted?userId=${userId}`);
      if (!res.ok) return false;
      return (await res.json()).hasVoted as boolean;
    },
    enabled: !!electionId && !!userId,
  });
}
