import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';
import { investmentProposalSchema } from '@/lib/validators';
import { generateId } from '@/lib/utils';

// GET /api/investments — list active investments
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type') ?? 'investments'; // 'investments' or 'proposals'
  const status = searchParams.get('status');

  if (type === 'proposals') {
    let query = supabase
      .from('investment_proposals')
      .select('*, proposer:members(full_name, member_number)')
      .order('submitted_at', { ascending: false });
    if (status) query = query.eq('status', status);
    const { data, error } = await query;
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data });
  }

  let query = supabase
    .from('investments')
    .select('*')
    .order('acquisition_date', { ascending: false });
  if (status) query = query.eq('status', status);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  // Calculate portfolio summary
  const totalCost = (data ?? []).reduce((s: number, i: { acquisition_cost: number }) => s + i.acquisition_cost, 0);
  const totalValue = (data ?? []).reduce((s: number, i: { current_value: number }) => s + (i.current_value ?? 0), 0);

  return NextResponse.json({
    data,
    summary: { totalCost, totalValue, totalReturn: totalValue - totalCost, count: data?.length ?? 0 },
  });
}

// POST /api/investments — submit proposal
export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = investmentProposalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0].message, details: parsed.error.errors }, { status: 400 });
  }

  const { count } = await supabase
    .from('investment_proposals')
    .select('*', { count: 'exact', head: true });

  const proposalNumber = `AIS-INV-${String((count ?? 0) + 1).padStart(3, '0')}`;

  const { data, error } = await supabase
    .from('investment_proposals')
    .insert({
      id: generateId(),
      proposal_number: proposalNumber,
      ...parsed.data,
      proposed_by: body.proposedBy,
      status: 'SUBMITTED',
      submitted_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data, proposalNumber }, { status: 201 });
}
