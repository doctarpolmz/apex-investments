import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';
import { generateId } from '@/lib/utils';
import { z } from 'zod';

const castVoteSchema = z.object({
  voterId: z.string().uuid(),
  votes: z.array(z.object({
    positionId: z.string().uuid(),
    candidateId: z.string().uuid(),
  })).min(1),
  isProxy: z.boolean().default(false),
  proxyFor: z.string().uuid().optional(),
});

// POST /api/elections/[id]/vote
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const parsed = castVoteSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });

    const electionId = params.id;

    // Verify election is open
    const { data: election } = await supabase
      .from('elections')
      .select('status, voting_end, is_anonymous, allow_proxy')
      .eq('id', electionId)
      .single();

    if (!election) return NextResponse.json({ error: 'Election not found' }, { status: 404 });
    if (election.status !== 'VOTING_OPEN') return NextResponse.json({ error: 'Voting is not open' }, { status: 403 });
    if (new Date(election.voting_end) < new Date()) return NextResponse.json({ error: 'Voting period has ended' }, { status: 403 });

    // Anti-double-vote check
    const { count: alreadyVoted } = await supabase
      .from('votes')
      .select('*', { count: 'exact', head: true })
      .eq('election_id', electionId)
      .eq('voter_id', parsed.data.voterId);

    if ((alreadyVoted ?? 0) > 0) return NextResponse.json({ error: 'You have already voted in this election' }, { status: 409 });

    // Get voter's unit weight for unitized voting
    const { data: unitHolding } = await supabase
      .from('units')
      .select('units')
      .eq('member_id', parsed.data.voterId)
      .single();

    const { count: totalUnits } = await supabase
      .from('units')
      .select('units', { count: 'exact', head: true });

    const votingWeight = unitHolding?.units && totalUnits
      ? unitHolding.units / totalUnits
      : 1.0;

    // Insert all vote records
    const voteRecords = parsed.data.votes.map(v => ({
      id: generateId(),
      election_id: electionId,
      position_id: v.positionId,
      voter_id: parsed.data.voterId,
      candidate_id: v.candidateId,
      voting_weight: votingWeight,
      is_proxy: parsed.data.isProxy,
      proxy_for: parsed.data.proxyFor,
      // Encrypt ballot - in production use a proper encryption key
      encrypted_ballot: election.is_anonymous
        ? btoa(JSON.stringify({ c: v.candidateId, t: Date.now(), nonce: generateId() }))
        : null,
      ip_address: req.headers.get('x-forwarded-for') ?? 'unknown',
      casted_at: new Date().toISOString(),
    }));

    const { error: voteError } = await supabase.from('votes').insert(voteRecords);
    if (voteError) return NextResponse.json({ error: voteError.message }, { status: 400 });

    // Update candidate vote counts
    for (const v of parsed.data.votes) {
      await supabase
        .from('candidates')
        .update({ votes_received: supabase.rpc('increment', { row_id: v.candidateId }) as unknown as number })
        .eq('id', v.candidateId);
    }

    // Update total votes on election
    await supabase
      .from('elections')
      .update({ total_votes_cast: (election as { total_votes_cast?: number }).total_votes_cast + 1 ?? 1 })
      .eq('id', electionId);

    return NextResponse.json({ message: 'Vote cast successfully', ballotId: voteRecords[0].id }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
