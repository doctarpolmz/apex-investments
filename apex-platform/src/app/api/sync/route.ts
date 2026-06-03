import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';
import { z } from 'zod';

const syncPushSchema = z.object({
  deviceId: z.string(),
  userId: z.string().uuid().optional(),
  since: z.string().optional(),
  queue: z.array(z.object({
    action: z.enum(['INSERT', 'UPDATE', 'DELETE']),
    entityType: z.string(),
    entityId: z.string().optional(),
    payload: z.record(z.unknown()),
    timestamp: z.string(),
  })),
});

// POST /api/sync — push offline queue to server
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = syncPushSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: 'Invalid sync payload' }, { status: 400 });

    const { deviceId, userId, queue } = parsed.data;
    const results = { processed: 0, errors: 0, conflicts: 0 };

    // Log sync session
    const { data: syncLog } = await supabase
      .from('sync_logs')
      .insert({ device_id: deviceId, user_id: userId, sync_type: 'PUSH', status: 'IN_PROGRESS', started_at: new Date().toISOString() })
      .select()
      .single();

    for (const item of queue) {
      try {
        const table = item.entityType.toLowerCase() + 's';
        if (item.action === 'INSERT') {
          await supabase.from(table).upsert(item.payload, { onConflict: 'id' });
        } else if (item.action === 'UPDATE') {
          await supabase.from(table).update(item.payload).eq('id', (item.payload as { id: string }).id);
        } else if (item.action === 'DELETE') {
          await supabase.from(table).delete().eq('id', (item.payload as { id: string }).id);
        }
        results.processed++;
      } catch {
        results.errors++;
      }
    }

    // Mark sync complete
    if (syncLog) {
      await supabase.from('sync_logs').update({
        status: results.errors === 0 ? 'COMPLETED' : 'PARTIAL',
        record_count: results.processed,
        error_count: results.errors,
        completed_at: new Date().toISOString(),
      }).eq('id', syncLog.id);
    }

    return NextResponse.json({ ...results, syncId: syncLog?.id });
  } catch {
    return NextResponse.json({ error: 'Sync failed' }, { status: 500 });
  }
}

// GET /api/sync?since=ISO_DATE — pull changes since last sync
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const since = searchParams.get('since') ?? new Date(0).toISOString();

  try {
    const [members, contributions, nav, meetings, elections, investments] = await Promise.all([
      supabase.from('members').select('*').gte('updated_at', since),
      supabase.from('contributions').select('*').gte('created_at', since),
      supabase.from('nav_records').select('*').gte('created_at', since),
      supabase.from('meetings').select('*').gte('updated_at', since),
      supabase.from('elections').select('*').gte('updated_at', since),
      supabase.from('investments').select('*').gte('updated_at', since),
    ]);

    return NextResponse.json({
      members: members.data ?? [],
      contributions: contributions.data ?? [],
      navRecords: nav.data ?? [],
      meetings: meetings.data ?? [],
      elections: elections.data ?? [],
      investments: investments.data ?? [],
      syncedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({ error: 'Pull failed' }, { status: 500 });
  }
}
