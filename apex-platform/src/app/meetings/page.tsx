'use client';
import { useState } from 'react';
import Link from 'next/link';
import {
  Calendar, Plus, Video, MapPin, Users, Clock,
  CheckCircle, AlertCircle, FileText, ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDate, formatDateTime } from '@/utils/formatters';
import { AppLayout } from '@/components/layout/AppLayout';
import type { Meeting } from '@/types';

const MOCK_MEETINGS: Meeting[] = [
  {
    id: '1', title: 'May 2026 Monthly General Meeting',
    type: 'MONTHLY_GENERAL', status: 'SCHEDULED',
    scheduledDate: '2026-05-31T10:00:00Z',
    venue: 'Kampala Serena Hotel, Conference Room A',
    virtualLink: 'https://meet.google.com/abc-defg-hij',
    isHybrid: true, quorumAchieved: undefined,
    attendanceCount: 0, createdAt: '2026-05-01',
  },
  {
    id: '2', title: '2026 Annual General Meeting (AGM)',
    type: 'AGM', status: 'SCHEDULED',
    scheduledDate: '2026-06-28T09:00:00Z',
    venue: 'Speke Resort Munyonyo, Conference Hall',
    isHybrid: true, createdAt: '2026-05-10',
  },
  {
    id: '3', title: 'Investment Sub-Committee — Kyebando Review',
    type: 'COMMITTEE', status: 'COMPLETED',
    scheduledDate: '2026-05-15T14:00:00Z',
    actualStartTime: '2026-05-15T14:08:00Z',
    venue: 'Board Room, Nakumatt Building',
    isHybrid: false, quorumAchieved: true,
    attendanceCount: 7, createdAt: '2026-05-08',
  },
  {
    id: '4', title: 'April 2026 Monthly General Meeting',
    type: 'MONTHLY_GENERAL', status: 'COMPLETED',
    scheduledDate: '2026-04-26T10:00:00Z',
    actualStartTime: '2026-04-26T10:15:00Z',
    venue: 'Silver Springs Hotel, Bugolobi',
    isHybrid: true, quorumAchieved: true,
    attendanceCount: 17, createdAt: '2026-04-01',
  },
];

const MEETING_TYPE_COLORS: Record<string, string> = {
  AGM: 'bg-apex-gold/20 text-apex-gold',
  SGM: 'bg-amber-500/20 text-amber-500',
  MONTHLY_GENERAL: 'bg-blue-500/20 text-blue-500',
  EXECUTIVE: 'bg-purple-500/20 text-purple-500',
  COMMITTEE: 'bg-emerald-500/20 text-emerald-500',
  EMERGENCY: 'bg-red-500/20 text-red-500',
};

const TYPE_LABELS: Record<string, string> = {
  AGM: 'Annual General Meeting',
  SGM: 'Special General Meeting',
  MONTHLY_GENERAL: 'Monthly Meeting',
  EXECUTIVE: 'Executive Meeting',
  COMMITTEE: 'Committee Meeting',
  EMERGENCY: 'Emergency Meeting',
};

export default function MeetingsPage() {
  const [tab, setTab] = useState<'upcoming' | 'past' | 'all'>('upcoming');

  const now = new Date();
  const filtered = MOCK_MEETINGS.filter(m => {
    const d = new Date(m.scheduledDate);
    if (tab === 'upcoming') return d >= now || m.status === 'SCHEDULED';
    if (tab === 'past') return m.status === 'COMPLETED';
    return true;
  });

  const upcoming = MOCK_MEETINGS.filter(m => new Date(m.scheduledDate) >= now && m.status === 'SCHEDULED');

  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Calendar className="h-6 w-6 text-apex-gold" /> Meetings
            </h1>
            <p className="text-muted-foreground text-sm">Schedule, attend, and manage syndicate meetings</p>
          </div>
          <Link href="/meetings/create">
            <span className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light cursor-pointer">
              <Plus className="h-4 w-4" /> Schedule Meeting
            </span>
          </Link>
        </div>

        {/* Upcoming alert */}
        {upcoming.length > 0 && (
          <div className="apex-card p-4 border-apex-gold/30 bg-apex-gold/5">
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-apex-gold flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-apex-gold">Next Meeting</div>
                <div className="text-sm font-medium mt-0.5">{upcoming[0].title}</div>
                <div className="flex flex-wrap gap-3 mt-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatDateTime(upcoming[0].scheduledDate)}
                  </span>
                  {upcoming[0].venue && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {upcoming[0].venue}
                    </span>
                  )}
                  {upcoming[0].isHybrid && (
                    <span className="flex items-center gap-1 text-blue-500">
                      <Video className="h-3 w-3" /> Hybrid (in-person + online)
                    </span>
                  )}
                </div>
              </div>
              <Link href={`/meetings/${upcoming[0].id}`} className="ml-auto">
                <span className="flex items-center gap-1 text-xs text-apex-gold hover:underline whitespace-nowrap cursor-pointer">
                  View Details <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Meetings', value: MOCK_MEETINGS.length, color: 'text-foreground' },
            { label: 'Upcoming', value: upcoming.length, color: 'text-apex-gold' },
            { label: 'Completed', value: MOCK_MEETINGS.filter(m => m.status === 'COMPLETED').length, color: 'text-emerald-500' },
            { label: 'Avg Attendance', value: '85%', color: 'text-blue-500' },
          ].map(s => (
            <div key={s.label} className="apex-card p-4 text-center">
              <div className={cn('text-2xl font-bold', s.color)}>{s.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-muted rounded-lg w-fit">
          {(['upcoming', 'past', 'all'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                'px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors',
                tab === t ? 'bg-background shadow' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Meetings list */}
        <div className="space-y-4">
          {filtered.map(meeting => {
            const isUpcoming = new Date(meeting.scheduledDate) >= now && meeting.status === 'SCHEDULED';
            return (
              <div key={meeting.id} className={cn('apex-card p-5 hover:shadow-md transition-shadow', isUpcoming && 'border-apex-gold/20')}>
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 text-center">
                    <div className="text-lg font-bold text-apex-gold leading-none">
                      {new Date(meeting.scheduledDate).getDate()}
                    </div>
                    <div className="text-[10px] text-muted-foreground uppercase">
                      {new Date(meeting.scheduledDate).toLocaleDateString('en-UG', { month: 'short' })}
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      {new Date(meeting.scheduledDate).getFullYear()}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-semibold text-sm">{meeting.title}</h3>
                      <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-medium', MEETING_TYPE_COLORS[meeting.type])}>
                        {TYPE_LABELS[meeting.type]}
                      </span>
                      {meeting.isHybrid && (
                        <span className="text-[10px] text-blue-500 flex items-center gap-1">
                          <Video className="h-3 w-3" /> Hybrid
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(meeting.scheduledDate).toLocaleTimeString('en-UG', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {meeting.venue && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {meeting.venue}
                        </span>
                      )}
                      {meeting.attendanceCount !== undefined && meeting.attendanceCount > 0 && (
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {meeting.attendanceCount} attended
                        </span>
                      )}
                    </div>

                    {meeting.status === 'COMPLETED' && (
                      <div className="flex items-center gap-3 mt-2">
                        {meeting.quorumAchieved !== undefined && (
                          <span className={cn('flex items-center gap-1 text-xs', meeting.quorumAchieved ? 'text-emerald-500' : 'text-red-500')}>
                            {meeting.quorumAchieved ? <CheckCircle className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
                            Quorum {meeting.quorumAchieved ? 'achieved' : 'not met'}
                          </span>
                        )}
                        <span className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground cursor-pointer">
                          <FileText className="h-3.5 w-3.5" /> View Minutes
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <span className={cn(
                      'text-xs px-2.5 py-1 rounded-full font-medium',
                      meeting.status === 'SCHEDULED' ? 'bg-apex-gold/20 text-apex-gold'
                        : meeting.status === 'COMPLETED' ? 'bg-emerald-500/20 text-emerald-500'
                        : meeting.status === 'IN_PROGRESS' ? 'bg-blue-500/20 text-blue-500 animate-pulse'
                        : 'bg-muted text-muted-foreground'
                    )}>
                      {meeting.status}
                    </span>
                    <Link href={`/meetings/${meeting.id}`}>
                      <span className="flex items-center gap-1 text-xs border rounded-lg px-3 py-1.5 hover:bg-muted transition-colors cursor-pointer">
                        <ChevronRight className="h-3.5 w-3.5" /> View
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
