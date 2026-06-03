'use client';
import { Bell, Check, CheckCheck, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNotificationStore } from '@/store';
import { formatRelativeTime } from '@/utils/formatters';

export default function NotificationsPage() {
  const { notifications, markRead, markAllRead } = useNotificationStore();
  const demo = [
    { id: '1', type: 'CONTRIBUTION_REMINDER', title: 'May 2026 Contribution Due', message: 'Your monthly contribution of UGX 100,000 for May 2026 is due by end of month.', isRead: false, createdAt: new Date(Date.now() - 3600000).toISOString() },
    { id: '2', type: 'ELECTION_OPEN', title: 'Voting Now Open', message: '2026 Executive Committee Election is now open. Cast your vote before May 28, 2026.', isRead: false, createdAt: new Date(Date.now() - 7200000).toISOString() },
    { id: '3', type: 'MEETING_NOTICE', title: 'May Meeting Scheduled', message: 'Monthly General Meeting scheduled for May 31, 2026 at Serena Hotel, 10:00 AM.', isRead: true, createdAt: new Date(Date.now() - 86400000).toISOString() },
    { id: '4', type: 'DIVIDEND_DECLARED', title: 'Dividend Declared', message: 'FY 2025 dividend of UGX 52 per unit has been declared. Payment within 30 days.', isRead: true, createdAt: new Date(Date.now() - 172800000).toISOString() },
  ];
  const all = [...notifications, ...demo];
  const unread = all.filter(n => !n.isRead).length;

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Bell className="h-6 w-6 text-apex-gold" /> Notifications</h1>
          <p className="text-muted-foreground text-sm">{unread} unread notification{unread !== 1 ? 's' : ''}</p>
        </div>
        {unread > 0 && (
          <button onClick={markAllRead} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <CheckCheck className="h-4 w-4" /> Mark all read
          </button>
        )}
      </div>
      <div className="apex-card divide-y">
        {all.map(n => (
          <div key={n.id} className={cn('flex gap-4 p-4 transition-colors', !n.isRead && 'bg-primary/5')}>
            <div className={cn('h-2 w-2 rounded-full mt-2 flex-shrink-0', n.isRead ? 'bg-transparent' : 'bg-apex-gold')} />
            <div className="flex-1">
              <div className="font-medium text-sm">{n.title}</div>
              <div className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{n.message}</div>
              <div className="text-[10px] text-muted-foreground/60 mt-1">{formatRelativeTime(n.createdAt)}</div>
            </div>
            {!n.isRead && (
              <button onClick={() => markRead(n.id)} className="p-1.5 rounded hover:bg-muted text-muted-foreground">
                <Check className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
