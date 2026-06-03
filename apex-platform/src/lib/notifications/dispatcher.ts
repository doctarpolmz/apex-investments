// Unified notification dispatcher — routes to email, WhatsApp, push
import { sendEmail, buildContributionReminderEmail, buildMeetingNoticeEmail, buildElectionOpenEmail, buildDividendEmail, buildWelcomeEmail } from './email';
import { sendWhatsAppText, WHATSAPP_MESSAGES } from './whatsapp';
import { supabase } from '@/lib/supabase/client';
import { generateId } from '@/lib/utils';

export type NotificationChannel = 'EMAIL' | 'WHATSAPP' | 'PUSH' | 'SMS';
export type NotificationType =
  | 'CONTRIBUTION_REMINDER'
  | 'MEETING_NOTICE'
  | 'ELECTION_OPEN'
  | 'ELECTION_RESULTS'
  | 'DIVIDEND_DECLARED'
  | 'MEMBER_APPROVED'
  | 'PENALTY_ALERT'
  | 'INVESTMENT_VOTE'
  | 'SYSTEM_ALERT';

export interface NotificationRecipient {
  userId: string;
  email: string;
  phone?: string;
  whatsapp?: string;
  name: string;
}

export interface NotificationPayload {
  type: NotificationType;
  recipients: NotificationRecipient[];
  channels: NotificationChannel[];
  data: Record<string, unknown>;
}

export async function dispatchNotification(payload: NotificationPayload): Promise<{
  sent: number;
  failed: number;
  channels: Record<NotificationChannel, { sent: number; failed: number }>;
}> {
  const results: Record<string, { sent: number; failed: number }> = {
    EMAIL: { sent: 0, failed: 0 },
    WHATSAPP: { sent: 0, failed: 0 },
    PUSH: { sent: 0, failed: 0 },
    SMS: { sent: 0, failed: 0 },
  };

  for (const recipient of payload.recipients) {
    // Save to database for in-app
    const title = getNotificationTitle(payload.type, payload.data);
    const message = getNotificationMessage(payload.type, payload.data, recipient.name);

    await supabase.from('notifications').insert({
      id: generateId(),
      user_id: recipient.userId,
      type: payload.type,
      title,
      message,
      data: payload.data,
      is_read: false,
      channels: payload.channels,
      created_at: new Date().toISOString(),
    });

    // Email
    if (payload.channels.includes('EMAIL') && recipient.email) {
      try {
        const emailPayload = buildEmailPayload(payload.type, payload.data, recipient);
        if (emailPayload) {
          await sendEmail({ ...emailPayload, to: recipient.email });
          results.EMAIL.sent++;
        }
      } catch { results.EMAIL.failed++; }
    }

    // WhatsApp
    if (payload.channels.includes('WHATSAPP') && (recipient.whatsapp ?? recipient.phone)) {
      try {
        const waMessage = buildWhatsAppMessage(payload.type, payload.data, recipient.name);
        if (waMessage) {
          await sendWhatsAppText(recipient.whatsapp ?? recipient.phone!, waMessage);
          results.WHATSAPP.sent++;
        }
      } catch { results.WHATSAPP.failed++; }
    }
  }

  const totalSent = Object.values(results).reduce((s, r) => s + r.sent, 0);
  const totalFailed = Object.values(results).reduce((s, r) => s + r.failed, 0);
  return { sent: totalSent, failed: totalFailed, channels: results as Record<NotificationChannel, { sent: number; failed: number }> };
}

function getNotificationTitle(type: NotificationType, data: Record<string, unknown>): string {
  const titles: Record<NotificationType, string> = {
    CONTRIBUTION_REMINDER: `Contribution Due — ${data.period}`,
    MEETING_NOTICE: `Meeting: ${data.meetingTitle}`,
    ELECTION_OPEN: `Voting Open: ${data.electionTitle}`,
    ELECTION_RESULTS: `Election Results: ${data.electionTitle}`,
    DIVIDEND_DECLARED: `Dividend Declared — FY${data.year}`,
    MEMBER_APPROVED: 'Membership Approved',
    PENALTY_ALERT: 'Penalty Applied to Your Account',
    INVESTMENT_VOTE: `Investment Vote: ${data.proposalTitle}`,
    SYSTEM_ALERT: `${data.alertTitle}`,
  };
  return titles[type] ?? type;
}

function getNotificationMessage(type: NotificationType, data: Record<string, unknown>, name: string): string {
  const messages: Partial<Record<NotificationType, string>> = {
    CONTRIBUTION_REMINDER: `Dear ${name}, your UGX ${(data.amount as number).toLocaleString()} contribution for ${data.period} is due.`,
    MEETING_NOTICE: `${data.meetingTitle} scheduled for ${data.date} at ${data.venue}.`,
    ELECTION_OPEN: `Voting is now open for "${data.electionTitle}". Closes ${data.votingEnd}.`,
    DIVIDEND_DECLARED: `FY${data.year} dividend of UGX ${(data.totalAmount as number).toLocaleString()} has been declared.`,
    MEMBER_APPROVED: `Your membership application has been approved. Member #${data.memberNumber}.`,
    PENALTY_ALERT: `A penalty of UGX ${(data.amount as number).toLocaleString()} has been applied: ${data.reason}.`,
  };
  return messages[type] ?? 'You have a new notification.';
}

function buildEmailPayload(type: NotificationType, data: Record<string, unknown>, recipient: NotificationRecipient) {
  switch (type) {
    case 'CONTRIBUTION_REMINDER':
      return buildContributionReminderEmail({
        memberName: recipient.name,
        period: data.period as string,
        amount: data.amount as number,
        dueDate: data.dueDate as string,
      });
    case 'MEETING_NOTICE':
      return buildMeetingNoticeEmail({
        memberName: recipient.name,
        meetingTitle: data.meetingTitle as string,
        date: data.date as string,
        venue: data.venue as string,
        virtualLink: data.virtualLink as string | undefined,
        agendaItems: (data.agendaItems as string[]) ?? [],
      });
    case 'ELECTION_OPEN':
      return buildElectionOpenEmail({
        memberName: recipient.name,
        electionTitle: data.electionTitle as string,
        votingEnd: data.votingEnd as string,
        electionUrl: data.electionUrl as string,
      });
    case 'DIVIDEND_DECLARED':
      return buildDividendEmail({
        memberName: recipient.name,
        financialYear: data.year as number,
        units: data.units as number,
        perUnit: data.perUnit as number,
        totalAmount: data.totalAmount as number,
      });
    case 'MEMBER_APPROVED':
      return buildWelcomeEmail({
        memberName: recipient.name,
        memberNumber: data.memberNumber as string,
        loginUrl: `${process.env.NEXT_PUBLIC_APP_URL}/auth/login`,
      });
    default:
      return null;
  }
}

function buildWhatsAppMessage(type: NotificationType, data: Record<string, unknown>, name: string): string | null {
  switch (type) {
    case 'CONTRIBUTION_REMINDER':
      return WHATSAPP_MESSAGES.contributionReminder(name, data.period as string, data.amount as number);
    case 'MEETING_NOTICE':
      return WHATSAPP_MESSAGES.meetingReminder(name, data.meetingTitle as string, data.date as string, data.venue as string);
    case 'ELECTION_OPEN':
      return WHATSAPP_MESSAGES.electionOpen(name, data.electionTitle as string, data.votingEnd as string);
    case 'PENALTY_ALERT':
      return WHATSAPP_MESSAGES.penaltyAlert(name, data.amount as number, data.reason as string);
    case 'DIVIDEND_DECLARED':
      return WHATSAPP_MESSAGES.dividendDeclared(name, data.year as number, data.totalAmount as number);
    case 'MEMBER_APPROVED':
      return WHATSAPP_MESSAGES.memberApproved(name, data.memberNumber as string);
    default:
      return null;
  }
}
