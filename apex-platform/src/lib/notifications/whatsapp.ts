// WhatsApp Business API notification service
// Uses Meta's Cloud API (WhatsApp Business Platform)

const WHATSAPP_API_URL = process.env.WHATSAPP_API_URL ?? 'https://graph.facebook.com/v18.0';
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
const ACCESS_TOKEN = process.env.WHATSAPP_API_TOKEN;

export interface WhatsAppTextMessage {
  to: string; // Format: 256700000000 (no +)
  message: string;
}

export interface WhatsAppTemplateMessage {
  to: string;
  templateName: string;
  languageCode?: string;
  components?: Array<{
    type: 'body' | 'header' | 'footer';
    parameters: Array<{ type: 'text'; text: string }>;
  }>;
}

// Normalise Uganda phone to WhatsApp format
function normalisePhone(phone: string): string {
  const clean = phone.replace(/\s+/g, '').replace(/^0/, '256').replace(/^\+/, '');
  return clean;
}

// Send a plain text message
export async function sendWhatsAppText(to: string, message: string): Promise<void> {
  if (!PHONE_NUMBER_ID || !ACCESS_TOKEN) {
    console.warn('WhatsApp credentials not configured — skipping notification');
    return;
  }

  const response = await fetch(`${WHATSAPP_API_URL}/${PHONE_NUMBER_ID}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${ACCESS_TOKEN}`,
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: normalisePhone(to),
      type: 'text',
      text: { preview_url: false, body: message },
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`WhatsApp send failed: ${JSON.stringify(error)}`);
  }
}

// Batch send to multiple members
export async function sendWhatsAppBulk(
  recipients: Array<{ phone: string; name: string }>,
  messageTemplate: (name: string) => string
): Promise<{ sent: number; failed: number }> {
  let sent = 0, failed = 0;
  for (const recipient of recipients) {
    try {
      await sendWhatsAppText(recipient.phone, messageTemplate(recipient.name));
      sent++;
      // Respect WhatsApp rate limits
      await new Promise(r => setTimeout(r, 200));
    } catch {
      failed++;
    }
  }
  return { sent, failed };
}

// Pre-built message templates
export const WHATSAPP_MESSAGES = {
  contributionReminder: (name: string, period: string, amount: number) =>
    `*Apex Investment Syndicate*\n\nDear ${name},\n\nThis is a reminder that your monthly contribution of *UGX ${amount.toLocaleString()}* for *${period}* is due.\n\nPlease make payment to avoid a 10% penalty.\n\nLogin: https://apex.ug`,

  meetingReminder: (name: string, title: string, date: string, venue: string) =>
    `*Apex Investment Syndicate*\n\nDear ${name},\n\nReminder: *${title}*\n📅 ${date}\n📍 ${venue}\n\nPlease confirm attendance.`,

  electionOpen: (name: string, election: string, closing: string) =>
    `*Apex Investment Syndicate*\n\nDear ${name},\n\n🗳️ Voting is now OPEN for:\n*${election}*\n\nVoting closes: ${closing}\n\nCast your vote: https://apex.ug/elections/active`,

  penaltyAlert: (name: string, amount: number, reason: string) =>
    `*Apex Investment Syndicate*\n\nDear ${name},\n\n⚠️ A penalty of *UGX ${amount.toLocaleString()}* has been applied to your account.\n\nReason: ${reason}\n\nPlease settle this at your earliest convenience.`,

  dividendDeclared: (name: string, year: number, amount: number) =>
    `*Apex Investment Syndicate*\n\nDear ${name},\n\n🎉 Dividend Declared for FY${year}!\n\nYour dividend: *UGX ${amount.toLocaleString()}*\n\nPayment within 30 days. Login for details.`,

  memberApproved: (name: string, memberNumber: string) =>
    `*Apex Investment Syndicate*\n\nDear ${name},\n\n✅ Your membership application has been APPROVED!\n\nMember Number: *${memberNumber}*\nStatus: Probationary Member\n\nWelcome to the family!`,
};
