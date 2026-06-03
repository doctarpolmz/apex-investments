const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

function loadEnv(envPath) {
  const content = fs.readFileSync(envPath, 'utf8');
  const lines = content.split(/\r?\n/);
  const env = {};
  for (const line of lines) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)=(.*)$/);
    if (m) {
      env[m[1]] = m[2];
    }
  }
  return env;
}

async function main() {
  const envPath = path.resolve(__dirname, '..', '.env.local');
  if (!fs.existsSync(envPath)) {
    console.error('.env.local not found at', envPath);
    process.exit(2);
  }
  const env = loadEnv(envPath);
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !anon) {
    console.error('Supabase URL or key missing in .env.local');
    process.exit(2);
  }

  const supabase = createClient(url, anon);

  const email = process.argv[2];
  const password = process.argv[3];
  if (!email || !password) {
    console.error('Usage: node test-supabase-login.js <email> <password>');
    process.exit(2);
  }

  try {
    const res = await supabase.auth.signInWithPassword({ email, password });
    console.log('RESULT', JSON.stringify(res, null, 2));
  } catch (err) {
    console.error('ERROR', err instanceof Error ? err.message : err);
    process.exit(1);
  }
}

main();
