import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';
import { updateMemberSchema } from '@/lib/validators';

// GET /api/members/[id]
export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const { data, error } = await supabase
    .from('members')
    .select(`
      *,
      kyc:member_kyc(*),
      unit_holding:units(*),
      contributions(id, type, amount, period, status, payment_date),
      penalties(id, type, amount, status, reason),
      sponsor:members!sponsor_id(id, full_name, member_number)
    `)
    .eq('id', params.id)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 404 });
  return NextResponse.json({ data });
}

// PUT /api/members/[id]
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const parsed = updateMemberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('members')
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq('id', params.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data });
}

// DELETE /api/members/[id] — soft delete (set to WITHDRAWN)
export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await supabase
    .from('members')
    .update({ status: 'WITHDRAWN', exit_date: new Date().toISOString().split('T')[0] })
    .eq('id', params.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ message: 'Member withdrawn' });
}
