import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';

export async function GET() {
  const checks: Record<string, { status: string; latency?: number; error?: string }> = {};

  // Database check
  const dbStart = Date.now();
  try {
    await supabase.from('roles').select('id').limit(1);
    checks.database = { status: 'healthy', latency: Date.now() - dbStart };
  } catch (err) {
    checks.database = { status: 'unhealthy', error: String(err) };
  }

  // Auth check
  try {
    const { data } = await supabase.auth.getSession();
    checks.auth = { status: 'healthy' };
  } catch (err) {
    checks.auth = { status: 'unhealthy', error: String(err) };
  }

  // Storage check
  try {
    await supabase.storage.listBuckets();
    checks.storage = { status: 'healthy' };
  } catch (err) {
    checks.storage = { status: 'degraded', error: 'Storage may not be configured' };
  }

  const allHealthy = Object.values(checks).every(c => c.status === 'healthy');

  return NextResponse.json({
    status: allHealthy ? 'healthy' : 'degraded',
    version: process.env.NEXT_PUBLIC_APP_VERSION ?? '1.0.0',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
    checks,
    uptime: process.uptime(),
  }, { status: allHealthy ? 200 : 503 });
}
