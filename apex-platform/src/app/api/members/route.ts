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
    
    // Validate pagination parameters with limits
    const page = Math.max(1, Math.min(1000, parseInt(searchParams.get('page') ?? '1')));
    const limit = Math.max(1, Math.min(500, parseInt(searchParams.get('limit') ?? '50'))); // Max 500 per page
    const offset = (page - 1) * limit;

    // Sanitize search input
    let searchQuery = search ? String(search).trim().substring(0, 200) : '';

    let query = supabase
      .from('members')
      .select('id, member_number, full_name, email, phone, status, good_standing, join_date, created_at', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (status) query = query.eq('status', status);
    if (searchQuery) {
      // Use safe pattern matching
      query = query.or(
        `full_name.ilike.%${searchQuery.replace(/[%_]/g, '\\$&')}%,email.ilike.%${searchQuery.replace(/[%_]/g, '\\$&')}%,member_number.ilike.%${searchQuery.replace(/[%_]/g, '\\$&')}%`
      );
    }

    const { data, error, count } = await query;
    if (error) {
      console.error('Members query error:', error);
      return NextResponse.json({ error: 'Failed to fetch members' }, { status: 400 });
    }

    return NextResponse.json({
      data,
      total: count ?? 0,
      page,
      limit,
      totalPages: Math.ceil((count ?? 0) / limit),
    });
  } catch (err) {
    console.error('Members endpoint error:', err);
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
