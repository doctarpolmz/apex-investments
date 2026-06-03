'use client';
import { useState } from 'react';
import {
  Megaphone, Pin, Plus, Eye, Bell, Calendar,
  AlertTriangle, Info, CheckCircle, ChevronDown
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageHeader } from '@/components/shared';
import { formatDateTime, formatRelativeTime } from '@/utils/formatters';
import { useAuthStore } from '@/store';
import { toast } from 'sonner';

type AnnouncementType = 'GENERAL' | 'URGENT' | 'FINANCIAL' | 'ELECTION' | 'MEETING';

const TYPE_CONFIG: Record<AnnouncementType, { color: string; icon: React.ElementType; label: string }> = {
  GENERAL:   { color: 'bg-blue-500/10 text-blue-500 border-blue-500/20',    icon: Info,          label: 'General' },
  URGENT:    { color: 'bg-red-500/10 text-red-500 border-red-500/20',       icon: AlertTriangle, label: 'Urgent' },
  FINANCIAL: { color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20', icon: CheckCircle, label: 'Financial' },
  ELECTION:  { color: 'bg-apex-gold/10 text-apex-gold border-apex-gold/20', icon: Bell,          label: 'Election' },
  MEETING:   { color: 'bg-purple-500/10 text-purple-500 border-purple-500/20', icon: Calendar,    label: 'Meeting' },
};

const MOCK_ANNOUNCEMENTS = [
  {
    id: '1', type: 'ELECTION' as AnnouncementType, isPinned: true,
    title: '2026 Executive Committee Elections — Voting Now Open',
    body: 'Voting is now open for the 2026 Executive Committee Elections. All active members with voting rights are required to participate. Voting closes on May 28, 2026 at 5:00 PM. Your ballot is anonymous and encrypted. Visit the Elections module to cast your vote.',
    author: 'Electoral Officer — Rose Atuhaire',
    createdAt: '2026-05-25T08:00:00Z',
    readBy: 14,
    totalRecipients: 20,
  },
  {
    id: '2', type: 'FINANCIAL' as AnnouncementType, isPinned: true,
    title: 'FY2025 Dividend Declared — UGX 6,137 per unit',
    body: 'The Board is pleased to announce that a dividend of UGX 6,137 per unit has been declared for the financial year ending December 31, 2025. Total net profit was UGX 3.2M, of which UGX 2.24M (70%) is distributed and UGX 960,000 (30%) reinvested. Payments will be made in instalments by May 31, 2026.',
    author: 'Treasurer — Sarah Nakato',
    createdAt: '2026-05-01T09:00:00Z',
    readBy: 18,
    totalRecipients: 20,
  },
  {
    id: '3', type: 'MEETING' as AnnouncementType, isPinned: false,
    title: 'May 2026 Monthly General Meeting — Saturday, May 31',
    body: 'This is to give notice of the May 2026 Monthly General Meeting scheduled for Saturday, 31 May 2026 at 10:00 AM. Venue: Kampala Serena Hotel, Conference Room A. The meeting will also be held virtually via Google Meet. Please ensure attendance as absence will attract a penalty of UGX 20,000.',
    author: 'Secretary — Robert Ssemakula',
    createdAt: '2026-05-10T08:00:00Z',
    readBy: 17,
    totalRecipients: 20,
  },
  {
    id: '4', type: 'FINANCIAL' as AnnouncementType, isPinned: false,
    title: 'Q1 2026 NAV Update — Unit Value Remains UGX 100,000',
    body: 'Following the Q1 2026 NAV recalculation on April 5, 2026, the total Net Asset Value stands at UGX 36.5 million with 365 units issued. The unit value remains at UGX 100,000 per unit. The NAV report is available in the Finance module for review.',
    author: 'Treasurer — Sarah Nakato',
    createdAt: '2026-04-06T10:00:00Z',
    readBy: 20,
    totalRecipients: 20,
  },
  {
    id: '5', type: 'GENERAL' as AnnouncementType, isPinned: false,
    title: 'Investment Proposal AIS-INV-003 — Due Diligence Update',
    body: 'The Investment Sub-Committee wishes to inform members that due diligence on the Kyebando Residential Complex (AIS-INV-003) is in progress. The title search is complete and clear. Physical verification is scheduled for June 3, 2026. A full report will be shared before the member vote.',
    author: 'Investment Officer — Michael Okello',
    createdAt: '2026-05-20T14:00:00Z',
    readBy: 12,
    totalRecipients: 20,
  },
];

export default function AnnouncementsPage() {
  const { user } = useAuthStore();
  const [composeOpen, setComposeOpen] = useState(false);
  const [filter, setFilter] = useState<AnnouncementType | ''>('');
  const [expanded, setExpanded] = useState<string | null>('1');
  const [form, setForm] = useState({ type: 'GENERAL', title: '', body: '', isPinned: false });

  const isAdmin = user?.role && ['SUPER_ADMIN', 'CHAIRPERSON', 'SECRETARY', 'VICE_CHAIRPERSON'].includes(user.role);

  const filtered = MOCK_ANNOUNCEMENTS
    .filter(a => !filter || a.type === filter)
    .sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0));

  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        <PageHeader
          title="Announcement Board"
          subtitle="Official communications, notices, and announcements"
          icon={Megaphone}
          actions={
            isAdmin ? (
              <button onClick={() => setComposeOpen(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light">
                <Plus className="h-4 w-4" /> Post Announcement
              </button>
            ) : undefined
          }
        />

        {/* Filter tabs */}
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setFilter('')}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors',
              !filter ? 'bg-apex-gold text-apex-navy border-apex-gold' : 'hover:bg-muted')}>
            All
          </button>
          {(Object.keys(TYPE_CONFIG) as AnnouncementType[]).map(t => {
            const config = TYPE_CONFIG[t];
            return (
              <button key={t} onClick={() => setFilter(t === filter ? '' : t)}
                className={cn('px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors',
                  filter === t ? 'bg-apex-gold text-apex-navy border-apex-gold' : 'hover:bg-muted')}>
                {config.label}
              </button>
            );
          })}
        </div>

        {/* Announcements */}
        <div className="space-y-3">
          {filtered.map(announcement => {
            const config = TYPE_CONFIG[announcement.type];
            const Icon = config.icon;
            const isExpanded = expanded === announcement.id;

            return (
              <div key={announcement.id} className={cn(
                'apex-card overflow-hidden transition-all',
                announcement.isPinned && 'border-apex-gold/30',
                announcement.type === 'URGENT' && 'border-red-500/30'
              )}>
                <button
                  onClick={() => setExpanded(isExpanded ? null : announcement.id)}
                  className="w-full text-left p-5"
                >
                  <div className="flex items-start gap-3">
                    <div className={cn('flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border flex-shrink-0', config.color)}>
                      <Icon className="h-3 w-3" />
                      {config.label}
                    </div>
                    {announcement.isPinned && (
                      <div className="flex items-center gap-1 text-apex-gold text-xs font-medium flex-shrink-0">
                        <Pin className="h-3 w-3" /> Pinned
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm leading-tight">{announcement.title}</h3>
                      <div className="flex flex-wrap gap-3 mt-1 text-xs text-muted-foreground">
                        <span>{announcement.author}</span>
                        <span>·</span>
                        <span>{formatRelativeTime(announcement.createdAt)}</span>
                        <span>·</span>
                        <span className="flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          {announcement.readBy}/{announcement.totalRecipients} members read
                        </span>
                      </div>
                    </div>
                    <ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform flex-shrink-0', isExpanded && 'rotate-180')} />
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-5 pb-5 pt-0">
                    <div className="pt-4 border-t">
                      <p className="text-sm text-muted-foreground leading-relaxed">{announcement.body}</p>
                      <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                        <span>{formatDateTime(announcement.createdAt)}</span>
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {announcement.readBy} read
                          </span>
                          <div className="h-1.5 w-20 rounded-full bg-muted overflow-hidden">
                            <div className="h-full rounded-full bg-emerald-500"
                              style={{ width: `${(announcement.readBy / announcement.totalRecipients) * 100}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Compose modal */}
        {composeOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60" onClick={() => setComposeOpen(false)} />
            <div className="relative apex-card p-6 max-w-lg w-full z-10 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold flex items-center gap-2">
                  <Megaphone className="h-4 w-4 text-apex-gold" /> Post Announcement
                </h3>
                <button onClick={() => setComposeOpen(false)} className="text-muted-foreground hover:text-foreground text-xl">×</button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(Object.entries(TYPE_CONFIG) as [AnnouncementType, typeof TYPE_CONFIG[AnnouncementType]][]).map(([type, config]) => (
                      <button key={type} onClick={() => setForm(f => ({ ...f, type }))}
                        className={cn('flex items-center gap-1.5 px-2 py-2 rounded-lg border text-xs font-medium transition-all',
                          form.type === type ? 'border-apex-gold bg-apex-gold/10 text-apex-gold' : 'hover:bg-muted')}>
                        <config.icon className="h-3 w-3" />
                        {config.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Title *</label>
                  <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="Announcement title"
                    className="w-full px-3 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring" />
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Body *</label>
                  <textarea value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
                    placeholder="Write your announcement..."
                    rows={5}
                    className="w-full px-3 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring resize-none" />
                </div>

                <div className="flex items-center gap-3">
                  <button onClick={() => setForm(f => ({ ...f, isPinned: !f.isPinned }))}
                    className={cn('relative h-5 w-10 rounded-full transition-colors', form.isPinned ? 'bg-apex-gold' : 'bg-muted-foreground/30')}>
                    <span className={cn('absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform', form.isPinned ? 'translate-x-5' : 'translate-x-0.5')} />
                  </button>
                  <label className="text-sm font-medium">Pin this announcement</label>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={() => setComposeOpen(false)} className="flex-1 py-2 rounded-lg border text-sm hover:bg-muted">Cancel</button>
                <button
                  onClick={() => {
                    if (!form.title || !form.body) { toast.error('Title and body required'); return; }
                    toast.success('Announcement posted to all members');
                    setComposeOpen(false);
                    setForm({ type: 'GENERAL', title: '', body: '', isPinned: false });
                  }}
                  className="flex-1 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light"
                >
                  Post Announcement
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
