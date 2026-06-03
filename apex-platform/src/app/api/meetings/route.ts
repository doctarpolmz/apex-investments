import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';
import { createMeetingSchema } from '@/lib/validators';
import { generateId } from '@/lib/utils';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const upcoming = searchParams.get('upcoming') === 'true';

  let query = supabase
    .from('meetings')
    .select('*, agendas(count), attendance(count)')
    .order('scheduled_date', { ascending: upcoming });

  if (status) query = query.eq('status', status);
  if (upcoming) query = query.gte('scheduled_date', new Date().toISOString());

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { scheduledTime, ...rest } = body;

  // Combine date and time
  const scheduledDate = rest.scheduledDate && scheduledTime
    ? new Date(`${rest.scheduledDate}T${scheduledTime}:00`).toISOString()
    : rest.scheduledDate;

  const parsed = createMeetingSchema.safeParse({ ...rest, scheduledDate: rest.scheduledDate });
  if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });

  const { data, error } = await supabase
    .from('meetings')
    .insert({
      id: generateId(),
      title: parsed.data.title,
      type: parsed.data.type,
      status: 'SCHEDULED',
      scheduled_date: scheduledDate,
      venue: parsed.data.venue,
      virtual_link: parsed.data.virtualLink,
      is_hybrid: parsed.data.isHybrid,
      committee_id: parsed.data.committeeId,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data }, { status: 201 });
}
