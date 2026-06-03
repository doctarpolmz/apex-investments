// Supabase Edge Function: send-email
// Deploy with: supabase functions deploy send-email
// File location: supabase/functions/send-email/index.ts

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { SmtpClient } from 'https://deno.land/x/smtp@v0.7.0/mod.ts';

const SMTP_HOST = Deno.env.get('SMTP_HOST') ?? '';
const SMTP_PORT = parseInt(Deno.env.get('SMTP_PORT') ?? '587');
const SMTP_USER = Deno.env.get('SMTP_USER') ?? '';
const SMTP_PASS = Deno.env.get('SMTP_PASS') ?? '';
const EMAIL_FROM = Deno.env.get('EMAIL_FROM') ?? 'Apex Syndicate <noreply@apexsyndicate.ug>';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { to, subject, html, text, from } = await req.json();

    const client = new SmtpClient();
    await client.connectTLS({ host: SMTP_HOST, port: SMTP_PORT, username: SMTP_USER, password: SMTP_PASS });

    const toAddresses = Array.isArray(to) ? to : [to];
    for (const address of toAddresses) {
      await client.send({
        from: from ?? EMAIL_FROM,
        to: address,
        subject,
        html,
        content: text ?? '',
      });
    }

    await client.close();
    return new Response(JSON.stringify({ success: true, count: toAddresses.length }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
