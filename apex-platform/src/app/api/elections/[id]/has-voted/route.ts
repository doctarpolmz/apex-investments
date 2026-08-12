import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    if (!userId) return NextResponse.json({ hasVoted: false });

    const vote = await prisma.vote.findFirst({
      where: { electionId: params.id, voterId: userId },
    });
    return NextResponse.json({ hasVoted: !!vote });
  } catch (err) {
    return NextResponse.json({ hasVoted: false });
  }
}
