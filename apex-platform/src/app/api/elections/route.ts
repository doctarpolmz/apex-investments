import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';
import { createElectionSchema } from '@/lib/validators';
import { generateId } from '@/lib/utils';
import { isQuorumMet } from '@/utils/calculations';

// GET /api/elections
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');

  let query = supabase
    .from('elections')
    .select('*, positions:election_positions(*, candidates(*, member:members(full_name, member_number)))')
    .order('created_at', { ascending: false });

  if (status) query = query.eq('status', status);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data });
}

// POST /api/elections
export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = createElectionSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message, details: parsed.error.errors }, { status: 400 });

  const { data, error } = await supabase
    .from('elections')
    .insert({ ...parsed.data, id: generateId(), status: 'DRAFT', total_votes_cast: 0 })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data }, { status: 201 });
}
