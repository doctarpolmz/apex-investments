'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import { useElectionLiveStore } from '@/store';
import { generateId } from '@/lib/utils';
import { toast } from 'sonner';
import type { Election } from '@/types';

// ── Fetch elections ───────────────────────────────────────────
export function useElections(status?: string) {
  return useQuery({
    queryKey: ['elections', status],
    queryFn: async (): Promise<Election[]> => {
      let query = supabase
        .from('elections')
        .select('*, positions:election_positions(*)')
        .order('created_at', { ascending: false });
      if (status) query = query.eq('status', status);
      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []) as Election[];
    },
    staleTime: 15_000,
  });
}

// ── Fetch single election with candidates ─────────────────────
export function useElection(id: string) {
  return useQuery({
    queryKey: ['election', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('elections')
        .select('*, positions:election_positions(*, candidates(*))')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data as Election;
    },
    enabled: !!id,
    refetchInterval: 10_000, // poll every 10s during live elections
  });
}

// ── Subscribe to live vote counts (Supabase Realtime) ─────────
export function useElectionRealtime(electionId: string, totalEligible: number) {
  const { startLiveTracking, updateTally, updateTurnout, stopLiveTracking } = useElectionLiveStore();

  useEffect(() => {
    if (!electionId) return;
    startLiveTracking(electionId, totalEligible);

    const channel = supabase
      .channel(`election-${electionId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'votes',
        filter: `election_id=eq.${electionId}`,
      }, async () => {
        // Fetch updated tallies
        const { data } = await supabase
          .from('candidates')
          .select('id, votes_received')
          .eq('election_id', electionId);

        if (data) {
          data.forEach(c => updateTally(c.id, c.votes_received));
        }

        // Update turnout
        const { count } = await supabase
          .from('votes')
          .select('*', { count: 'exact', head: true })
          .eq('election_id', electionId);
        if (count !== null) updateTurnout(count);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
      stopLiveTracking();
    };
  }, [electionId, totalEligible]);
}

// ── Cast vote ─────────────────────────────────────────────────
export function useCastVote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      electionId: string;
      votes: Array<{ positionId: string; candidateId: string }>;
      voterId: string;
      votingWeight?: number;
    }) => {
      const { electionId, votes, voterId, votingWeight = 1.0 } = payload;

      const inserts = votes.map(v => ({
        id: generateId(),
        election_id: electionId,
        position_id: v.positionId,
        voter_id: voterId,
        candidate_id: v.candidateId,
        voting_weight: votingWeight,
        casted_at: new Date().toISOString(),
        // In production: encrypt the ballot here
        encrypted_ballot: btoa(JSON.stringify({ candidateId: v.candidateId, timestamp: Date.now() })),
      }));

      const { error } = await supabase.from('votes').insert(inserts);
      if (error) throw new Error(error.message);

      // Update candidate vote counts
      for (const v of votes) {
        await supabase.rpc('increment_candidate_votes', { candidate_id: v.candidateId });
      }

      return inserts;
    },
    onSuccess: (_, { electionId }) => {
      qc.invalidateQueries({ queryKey: ['election', electionId] });
      toast.success('Ballot cast successfully');
    },
    onError: (err) => toast.error(`Vote failed: ${err.message}`),
  });
}

// ── Create election ───────────────────────────────────────────
export function useCreateElection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Election>) => {
      const { data: created, error } = await supabase
        .from('elections')
        .insert({ ...data, id: generateId() })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return created;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['elections'] });
      toast.success('Election created');
    },
    onError: (err) => toast.error(`Failed: ${err.message}`),
  });
}

// ── Check if user has voted ───────────────────────────────────
export function useHasVoted(electionId: string, userId: string) {
  return useQuery({
    queryKey: ['has-voted', electionId, userId],
    queryFn: async () => {
      const { count } = await supabase
        .from('votes')
        .select('*', { count: 'exact', head: true })
        .eq('election_id', electionId)
        .eq('voter_id', userId);
      return (count ?? 0) > 0;
    },
    enabled: !!electionId && !!userId,
  });
}
