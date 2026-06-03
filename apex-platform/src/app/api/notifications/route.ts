import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';
import { z } from 'zod';
import { generateId } from '@/lib/utils';

const sendSchema = z.object({
  userIds: z.array(z.string().uuid()).min(1),
  type: z.string(),
  title: z.string(),
  message: z.string(),
  channels: z.array(z.string()).default(['PUSH']),
  data: z.record(z.unknown()).optional(),
});

// GET /api/notifications — user's notifications
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get('userId');
  const unreadOnly = searchParams.get('unread') === 'true';

  if (!userId) return NextResponse.json({ error: 'userId required' }, { status: 400 });

  let query = supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);

  if (unreadOnly) query = query.eq('is_read', false);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const unreadCount = (data ?? []).filter((n: { is_read: boolean }) => !n.is_read).length;
  return NextResponse.json({ data, unreadCount });
}

// POST /api/notifications — send notification
export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = sendSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });

  const notifications = parsed.data.userIds.map(userId => ({
    id: generateId(),
    user_id: userId,
    type: parsed.data.type,
    title: parsed.data.title,
    message: parsed.data.message,
    channels: parsed.data.channels,
    data: parsed.data.data,
    is_read: false,
    created_at: new Date().toISOString(),
  }));

  const { error } = await supabase.from('notifications').insert(notifications);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json({ sent: notifications.length, ids: notifications.map(n => n.id) }, { status: 201 });
}

// PATCH /api/notifications — mark as read
export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const { ids, userId, markAll } = body;

  if (markAll && userId) {
    await supabase.from('notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('user_id', userId);
    return NextResponse.json({ updated: 'all' });
  }

  if (ids?.length) {
    await supabase.from('notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .in('id', ids);
    return NextResponse.json({ updated: ids.length });
  }

  return NextResponse.json({ error: 'Provide ids or markAll=true with userId' }, { status: 400 });
}
