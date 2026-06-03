import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';
import { registerMemberSchema } from '@/lib/validators';
import { generateMemberNumber } from '@/utils/calculations';

// GET /api/members
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') ?? '1');
    const limit = parseInt(searchParams.get('limit') ?? '50');
    const offset = (page - 1) * limit;

    let query = supabase
      .from('members')
      .select('*, kyc:member_kyc(kyc_status), units(units)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (status) query = query.eq('status', status);
    if (search) query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%,member_number.ilike.%${search}%`);

    const { data, error, count } = await query;
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    return NextResponse.json({
      data,
      total: count ?? 0,
      page,
      limit,
      totalPages: Math.ceil((count ?? 0) / limit),
    });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/members
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerMemberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message, details: parsed.error.errors }, { status: 400 });
    }

    // Get next sequence for member number
    const { count } = await supabase
      .from('members')
      .select('*', { count: 'exact', head: true });

    const memberNumber = generateMemberNumber((count ?? 0) + 1);
    const probationEnd = new Date();
    probationEnd.setMonth(probationEnd.getMonth() + 3);

    const newMember = {
      ...parsed.data,
      member_number: memberNumber,
      status: 'PROBATIONARY',
      good_standing: false,
      voting_rights_active: false,
      can_hold_office: false,
      probation_end_date: probationEnd.toISOString().split('T')[0],
      join_date: new Date().toISOString().split('T')[0],
    };

    const { data, error } = await supabase
      .from('members')
      .insert(newMember)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
