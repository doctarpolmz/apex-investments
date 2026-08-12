import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateId } from '@/lib/utils';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { votes, voterId, votingWeight = 1 } = await req.json();

    // Check if already voted
    const alreadyVoted = await prisma.vote.findFirst({
      where: { electionId: params.id, voterId },
    });
    if (alreadyVoted) {
      return NextResponse.json({ error: 'You have already voted in this election' }, { status: 409 });
    }

    // Record votes
    for (const v of votes as Array<{ positionId: string; candidateId: string }>) {
      await prisma.vote.create({
        data: {
          id: generateId(),
          electionId: params.id,
          positionId: v.positionId,
          candidateId: v.candidateId,
          voterId,
          votingWeight,
          isAnonymous: true,
        },
      });
    }

    // Increment total votes cast
    await prisma.election.update({
      where: { id: params.id },
      data: { totalVotesCast: { increment: 1 } },
    });

    return NextResponse.json({ message: 'Ballot cast successfully' }, { status: 201 });
  } catch (err) {
    console.error('Vote POST error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
