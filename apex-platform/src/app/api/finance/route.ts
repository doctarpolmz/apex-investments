import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';
import { recordContributionSchema, navRecordSchema, createPenaltySchema } from '@/lib/validators';
import {
  calculateNAV, calculateUnitValue, calculateUnitsFromContribution,
  calculateLatePenalty, getCurrentPeriod,
} from '@/utils/calculations';
import { generateId } from '@/lib/utils';

// ── Handler Dispatcher ────────────────────────────────────────
export async function POST(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const action = searchParams.get('action');
  
  switch (action) {
    case 'contribution':
      return handleContribution(req);
    case 'nav':
      return handleNav(req);
    case 'penalty':
      return handlePenalty(req);
    default:
      return NextResponse.json({ error: 'Invalid action. Use ?action=contribution|nav|penalty' }, { status: 400 });
  }
}

// ── Contributions ─────────────────────────────────────────────
async function handleContribution(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = recordContributionSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });

    // Get latest NAV for unit calculation
    const { data: latestNav } = await supabase
      .from('nav_records')
      .select('unit_value')
      .order('record_date', { ascending: false })
      .limit(1)
      .single();

    const unitValue = latestNav?.unit_value ?? 100000;
    const unitsAllocated = calculateUnitsFromContribution(parsed.data.amount, unitValue);

    // Check for existing contribution this period to flag duplicates
    if (parsed.data.period) {
      const { count } = await supabase
        .from('contributions')
        .select('*', { count: 'exact', head: true })
        .eq('member_id', parsed.data.memberId)
        .eq('period', parsed.data.period)
        .eq('type', 'MONTHLY')
        .eq('status', 'CONFIRMED');

      if ((count ?? 0) > 0) {
        return NextResponse.json({ error: 'Contribution already confirmed for this period' }, { status: 409 });
      }
    }

    const { data, error } = await supabase
      .from('contributions')
      .insert({
        id: generateId(),
        member_id: parsed.data.memberId,
        type: parsed.data.type,
        amount: parsed.data.amount,
        period: parsed.data.period,
        payment_date: parsed.data.paymentDate,
        status: 'CONFIRMED',
        payment_method: parsed.data.paymentMethod,
        reference: parsed.data.reference,
        bank_ref: parsed.data.bankRef,
        notes: parsed.data.notes,
        units_allocated: unitsAllocated,
        unit_value_at_time: unitValue,
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    // Update member units
    await supabase.rpc('add_member_units', {
      p_member_id: parsed.data.memberId,
      p_units: unitsAllocated,
    });

    return NextResponse.json({ data, unitsAllocated }, { status: 201 });
  } catch (err) {
    console.error('Contribution error:', err);
    return NextResponse.json({ error: 'Failed to record contribution' }, { status: 500 });
  }
}

// ── NAV Records ───────────────────────────────────────────────
async function handleNav(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = navRecordSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });

    const totalNav = calculateNAV({
      bankBalance: parsed.data.totalBankBalance,
      sovereignBondValue: parsed.data.sovereignBondValue,
      propertyValue: parsed.data.propertyValue,
      otherAssets: parsed.data.otherAssetValue,
      totalLiabilities: parsed.data.totalLiabilities,
    });

    const unitValue = calculateUnitValue(totalNav, parsed.data.totalUnitsIssued);

    const { data, error } = await supabase
      .from('nav_records')
      .insert({ ...parsed.data, total_nav: totalNav, unit_value: unitValue })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data, totalNav, unitValue }, { status: 201 });
  } catch (err) {
    console.error('NAV error:', err);
    return NextResponse.json({ error: 'Failed to record NAV' }, { status: 500 });
  }
}

// ── Penalties ─────────────────────────────────────────────────
async function handlePenalty(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createPenaltySchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });

    const { data, error } = await supabase
      .from('penalties')
      .insert({ ...parsed.data, id: generateId(), status: 'OUTSTANDING' })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data }, { status: 201 });
  } catch (err) {
    console.error('Penalty error:', err);
    return NextResponse.json({ error: 'Failed to create penalty' }, { status: 500 });
  }
}

// ── Auto-generate monthly penalties ───────────────────────────
export async function generateMonthlyPenalties() {
  const period = getCurrentPeriod();

  // Find members who haven't paid this month
  const { data: members } = await supabase
    .from('members')
    .select('id')
    .eq('status', 'ACTIVE');

  const { data: paidThisMonth } = await supabase
    .from('contributions')
    .select('member_id')
    .eq('period', period)
    .eq('type', 'MONTHLY')
    .eq('status', 'CONFIRMED');

  const paidIds = new Set(paidThisMonth?.map(c => c.member_id) ?? []);
  const defaulters = members?.filter(m => !paidIds.has(m.id)) ?? [];

  const penaltyAmount = calculateLatePenalty(100000); // 10% of monthly contribution

  const penalties = defaulters.map(m => ({
    id: generateId(),
    member_id: m.id,
    type: 'LATE_PAYMENT',
    amount: penaltyAmount,
    reason: `Late payment penalty for ${period}`,
    period,
    status: 'OUTSTANDING',
  }));

  if (penalties.length > 0) {
    await supabase.from('penalties').insert(penalties);
  }

  return { generated: penalties.length };
}

