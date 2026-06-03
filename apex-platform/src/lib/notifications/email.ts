// Apex Email Notification Service
// Uses Supabase Edge Functions or SMTP for email delivery

export interface EmailPayload {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
}

const FROM_ADDRESS = process.env.EMAIL_FROM ?? 'Apex Syndicate <noreply@apexsyndicate.ug>';
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://apex.ug';

// ── Send email via Supabase Edge Function ─────────────────────
export async function sendEmail(payload: EmailPayload): Promise<void> {
  const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/send-email`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
    },
    body: JSON.stringify({ ...payload, from: payload.from ?? FROM_ADDRESS }),
  });
  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Email send failed: ${err}`);
  }
}

// ── Email templates ───────────────────────────────────────────
function baseTemplate(content: string, title: string): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <style>
    body { font-family: 'Inter', Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 20px; }
    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .header { background: #0A1628; padding: 24px 32px; }
    .logo { display: inline-flex; align-items: center; gap: 12px; }
    .logo-mark { width: 36px; height: 36px; background: #C9A84C; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 18px; color: #0A1628; }
    .logo-text { color: white; font-size: 14px; font-weight: 700; }
    .logo-sub { color: rgba(201,168,76,0.7); font-size: 11px; }
    .content { padding: 32px; }
    h1 { color: #0A1628; font-size: 22px; margin: 0 0 16px; }
    p { color: #555; line-height: 1.6; margin: 0 0 12px; }
    .highlight { background: #f0f7ff; border-left: 4px solid #C9A84C; padding: 12px 16px; border-radius: 0 6px 6px 0; margin: 16px 0; }
    .btn { display: inline-block; background: #C9A84C; color: #0A1628; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 700; font-size: 14px; margin: 16px 0; }
    .footer { background: #f8f8f8; padding: 20px 32px; text-align: center; font-size: 11px; color: #999; border-top: 1px solid #eee; }
    table.detail { width: 100%; border-collapse: collapse; margin: 16px 0; }
    table.detail td { padding: 8px 12px; border-bottom: 1px solid #eee; font-size: 13px; }
    table.detail td:first-child { color: #888; }
    table.detail td:last-child { font-weight: 600; text-align: right; }
  </style>
</head>
<body>
<div class="container">
  <div class="header">
    <div class="logo">
      <div class="logo-mark">A</div>
      <div>
        <div class="logo-text">APEX INVESTMENT SYNDICATE</div>
        <div class="logo-sub">Investment Platform</div>
      </div>
    </div>
  </div>
  <div class="content">
    ${content}
  </div>
  <div class="footer">
    <p>Apex Investment Syndicate Platform · Kampala, Uganda</p>
    <p>This is an automated notification. Do not reply to this email.</p>
    <p>© ${new Date().getFullYear()} Apex Investment Syndicate. All rights reserved.</p>
  </div>
</div>
</body>
</html>`;
}

// Contribution reminder
export function buildContributionReminderEmail(data: {
  memberName: string; period: string; amount: number; dueDate: string;
}): EmailPayload {
  const content = `
    <h1>Contribution Reminder</h1>
    <p>Dear ${data.memberName},</p>
    <p>This is a reminder that your monthly contribution is due.</p>
    <div class="highlight">
      <table class="detail">
        <tr><td>Period</td><td>${data.period}</td></tr>
        <tr><td>Amount Due</td><td>UGX ${data.amount.toLocaleString()}</td></tr>
        <tr><td>Due Date</td><td>${data.dueDate}</td></tr>
      </table>
    </div>
    <p>Please make payment to the syndicate account to avoid a penalty charge of 10% (UGX ${(data.amount * 0.1).toLocaleString()}).</p>
    <a href="${APP_URL}/dashboard" class="btn">View Dashboard →</a>
    <p>Payment methods: Bank Transfer, MTN Mobile Money, Airtel Money.</p>`;
  return {
    subject: `Contribution Reminder — ${data.period}`,
    html: baseTemplate(content, 'Contribution Reminder'),
    to: '',
  };
}

// Meeting notice
export function buildMeetingNoticeEmail(data: {
  memberName: string; meetingTitle: string; date: string; venue: string;
  virtualLink?: string; agendaItems: string[];
}): EmailPayload {
  const agendaHtml = data.agendaItems.map((item, i) => `<tr><td>${i + 1}</td><td>${item}</td></tr>`).join('');
  const content = `
    <h1>Meeting Notice</h1>
    <p>Dear ${data.memberName},</p>
    <p>You are hereby notified of the following meeting:</p>
    <div class="highlight">
      <table class="detail">
        <tr><td>Meeting</td><td>${data.meetingTitle}</td></tr>
        <tr><td>Date & Time</td><td>${data.date}</td></tr>
        <tr><td>Venue</td><td>${data.venue}</td></tr>
        ${data.virtualLink ? `<tr><td>Virtual Link</td><td><a href="${data.virtualLink}">${data.virtualLink}</a></td></tr>` : ''}
      </table>
    </div>
    <h2 style="font-size:16px;">Agenda</h2>
    <table class="detail">${agendaHtml}</table>
    <a href="${APP_URL}/meetings" class="btn">View Meeting Details →</a>
    <p>Please confirm your attendance. Absence without apology attracts a penalty of UGX 20,000.</p>`;
  return {
    subject: `Meeting Notice — ${data.meetingTitle}`,
    html: baseTemplate(content, 'Meeting Notice'),
    to: '',
  };
}

// Election open
export function buildElectionOpenEmail(data: {
  memberName: string; electionTitle: string; votingEnd: string;
  electionUrl: string;
}): EmailPayload {
  const content = `
    <h1>Voting Is Now Open</h1>
    <p>Dear ${data.memberName},</p>
    <p>Voting is now open for the following election. Your participation is important.</p>
    <div class="highlight">
      <p><strong>${data.electionTitle}</strong></p>
      <p>Voting closes: <strong>${data.votingEnd}</strong></p>
    </div>
    <a href="${data.electionUrl}" class="btn">Cast Your Vote Now →</a>
    <p>Your ballot is anonymous and end-to-end encrypted. Results will be announced after voting closes.</p>`;
  return {
    subject: `Vote Now: ${data.electionTitle}`,
    html: baseTemplate(content, 'Voting Open'),
    to: '',
  };
}

// Dividend declared
export function buildDividendEmail(data: {
  memberName: string; financialYear: number; units: number;
  perUnit: number; totalAmount: number;
}): EmailPayload {
  const content = `
    <h1>Dividend Declared — FY${data.financialYear}</h1>
    <p>Dear ${data.memberName},</p>
    <p>We are pleased to inform you that the Board has declared a dividend for the financial year ${data.financialYear}.</p>
    <div class="highlight">
      <table class="detail">
        <tr><td>Your Units</td><td>${data.units}</td></tr>
        <tr><td>Per-Unit Amount</td><td>UGX ${data.perUnit.toLocaleString()}</td></tr>
        <tr><td>Your Total Dividend</td><td><strong>UGX ${data.totalAmount.toLocaleString()}</strong></td></tr>
        <tr><td>Payment Timeline</td><td>Within 30 days</td></tr>
      </table>
    </div>
    <a href="${APP_URL}/finance/dividends" class="btn">View Dividend Details →</a>`;
  return {
    subject: `Dividend Declared — FY${data.financialYear} | UGX ${data.totalAmount.toLocaleString()}`,
    html: baseTemplate(content, 'Dividend Declared'),
    to: '',
  };
}

// Welcome / onboarding
export function buildWelcomeEmail(data: {
  memberName: string; memberNumber: string; loginUrl: string;
}): EmailPayload {
  const content = `
    <h1>Welcome to Apex Investment Syndicate!</h1>
    <p>Dear ${data.memberName},</p>
    <p>Your membership application has been approved. You have been registered as a <strong>Probationary Member</strong>.</p>
    <div class="highlight">
      <table class="detail">
        <tr><td>Member Number</td><td>${data.memberNumber}</td></tr>
        <tr><td>Status</td><td>Probationary (3 months)</td></tr>
        <tr><td>Monthly Contribution</td><td>UGX 100,000/month</td></tr>
      </table>
    </div>
    <a href="${data.loginUrl}" class="btn">Access Your Portal →</a>
    <p>Please ensure your monthly contributions are paid on time to maintain good standing.</p>`;
  return {
    subject: `Welcome to Apex Investment Syndicate — ${data.memberNumber}`,
    html: baseTemplate(content, 'Welcome'),
    to: '',
  };
}
