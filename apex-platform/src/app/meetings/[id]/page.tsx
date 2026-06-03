'use client';
import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Calendar, ArrowLeft, Users, MapPin, Video, Clock, CheckCircle,
  FileText, Plus, Download, Edit, Check, AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { formatDateTime, formatDate } from '@/utils/formatters';
import { StatusBadge, ConfirmDialog } from '@/components/shared';
import { toast } from 'sonner';
import { isQuorumMet } from '@/utils/calculations';

const MOCK_MEETING = {
  id: '1', title: 'May 2026 Monthly General Meeting',
  type: 'MONTHLY_GENERAL', status: 'SCHEDULED',
  scheduledDate: '2026-05-31T10:00:00Z',
  venue: 'Kampala Serena Hotel, Conference Room A',
  virtualLink: 'https://meet.google.com/abc-defg-hij',
  isHybrid: true,
  agenda: [
    { id: 'a1', order: 1, title: 'Opening and Welcome', presenter: 'Chairperson', duration: 5, status: 'PENDING', notes: '' },
    { id: 'a2', order: 2, title: 'Confirmation of Quorum and Apologies', presenter: 'Secretary', duration: 3, status: 'PENDING', notes: '' },
    { id: 'a3', order: 3, title: 'Confirmation of Previous Minutes', presenter: 'Secretary', duration: 10, status: 'PENDING', notes: '' },
    { id: 'a4', order: 4, title: 'Matters Arising from Previous Minutes', presenter: 'All', duration: 15, status: 'PENDING', notes: '' },
    { id: 'a5', order: 5, title: 'Treasurer\'s Financial Report — April 2026', presenter: 'Treasurer', duration: 20, status: 'PENDING', notes: '' },
    { id: 'a6', order: 6, title: 'Investment Sub-Committee Report', presenter: 'Investment Officer', duration: 15, status: 'PENDING', notes: '' },
    { id: 'a7', order: 7, title: 'Review of Investment Proposal AIS-INV-005', presenter: 'Investment Officer', duration: 30, status: 'PENDING', notes: '' },
    { id: 'a8', order: 8, title: 'Contribution Compliance Update', presenter: 'Treasurer', duration: 10, status: 'PENDING', notes: '' },
    { id: 'a9', order: 9, title: 'Election Announcement — 2026 Executive Elections', presenter: 'Chairperson', duration: 10, status: 'PENDING', notes: '' },
    { id: 'a10', order: 10, title: 'Any Other Business', presenter: 'All', duration: 10, status: 'PENDING', notes: '' },
    { id: 'a11', order: 11, title: 'Closure', presenter: 'Chairperson', duration: 5, status: 'PENDING', notes: '' },
  ],
};

const MOCK_ATTENDANCE = [
  { id: '1', memberName: 'David Kamya', memberNumber: 'AIS-0001', status: 'PRESENT', joinTime: null },
  { id: '2', memberName: 'Sarah Nakato', memberNumber: 'AIS-0002', status: 'PRESENT', joinTime: null },
  { id: '3', memberName: 'Robert Ssemakula', memberNumber: 'AIS-0003', status: 'PRESENT', joinTime: null },
  { id: '4', memberName: 'Grace Achieng', memberNumber: 'AIS-0004', status: 'PRESENT', joinTime: null },
  { id: '5', memberName: 'Michael Okello', memberNumber: 'AIS-0005', status: 'ABSENT_UNEXCUSED', joinTime: null },
  { id: '6', memberName: 'Patience Kyomugisha', memberNumber: 'AIS-0006', status: 'ABSENT_EXCUSED', joinTime: null },
];

export default function MeetingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [tab, setTab] = useState<'agenda' | 'attendance' | 'minutes' | 'resolutions'>('agenda');
  const [attendance, setAttendance] = useState(MOCK_ATTENDANCE);
  const [agendaItems, setAgendaItems] = useState(MOCK_MEETING.agenda);
  const [minutesText, setMinutesText] = useState('');

  const meeting = MOCK_MEETING;
  const presentCount = attendance.filter(a => a.status === 'PRESENT').length;
  const totalEligible = 20;
  const quorum = isQuorumMet(presentCount, totalEligible);

  const toggleAttendance = (id: string) => {
    setAttendance(a => a.map(m =>
      m.id === id
        ? { ...m, status: m.status === 'PRESENT' ? 'ABSENT_UNEXCUSED' : 'PRESENT' }
        : m
    ));
  };

  const tabs = ['agenda', 'attendance', 'minutes', 'resolutions'] as const;

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto pb-8 space-y-6">
        <div className="flex items-center justify-between">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> All Meetings
          </button>
          <div className="flex gap-2">
            <button className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-muted">
              <Download className="h-4 w-4" /> Minutes PDF
            </button>
          </div>
        </div>

        {/* Meeting header */}
        <div className="apex-card p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <StatusBadge status={meeting.status} />
                {meeting.isHybrid && <span className="text-xs text-blue-500 flex items-center gap-1"><Video className="h-3 w-3" /> Hybrid</span>}
              </div>
              <h1 className="text-xl font-bold">{meeting.title}</h1>
              <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{formatDateTime(meeting.scheduledDate)}</span>
                <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{meeting.venue}</span>
                {meeting.virtualLink && (
                  <a href={meeting.virtualLink} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-blue-500 hover:underline">
                    <Video className="h-3.5 w-3.5" /> Join Online
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Quorum status */}
          <div className="mt-4 pt-4 border-t">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Attendance / Quorum</span>
              <span className={cn('text-sm font-semibold', quorum.met ? 'text-emerald-500' : 'text-amber-500')}>
                {presentCount}/{totalEligible} ({quorum.percentage.toFixed(0)}%)
                {quorum.met ? ' — Quorum Met ✓' : ` — Need ${quorum.required}%`}
              </span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div className={cn('h-full rounded-full transition-all', quorum.met ? 'bg-emerald-500' : 'bg-amber-500')}
                style={{ width: `${Math.min(100, quorum.percentage)}%` }} />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-muted rounded-lg w-fit">
          {tabs.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={cn('px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors',
                tab === t ? 'bg-background shadow' : 'text-muted-foreground hover:text-foreground')}>
              {t}
            </button>
          ))}
        </div>

        {/* Agenda */}
        {tab === 'agenda' && (
          <div className="apex-card overflow-hidden">
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="font-semibold">Meeting Agenda</h3>
              <span className="text-xs text-muted-foreground">
                {agendaItems.reduce((s, i) => s + (i.duration || 0), 0)} min total
              </span>
            </div>
            <div className="divide-y">
              {agendaItems.map((item, i) => (
                <div key={item.id} className="p-4 flex gap-4 hover:bg-muted/30 transition-colors">
                  <div className="h-7 w-7 rounded-full bg-apex-gold/10 flex items-center justify-center flex-shrink-0 text-xs font-bold text-apex-gold">
                    {item.order}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm">{item.title}</div>
                    <div className="flex gap-3 mt-0.5 text-xs text-muted-foreground">
                      <span>Presenter: {item.presenter}</span>
                      <span>{item.duration} min</span>
                    </div>
                    {item.notes && <div className="text-xs text-muted-foreground mt-1 italic">{item.notes}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Attendance */}
        {tab === 'attendance' && (
          <div className="apex-card overflow-hidden">
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="font-semibold">Attendance Register</h3>
              <button onClick={() => toast.success('Attendance saved')}
                className="flex items-center gap-1.5 text-xs bg-apex-gold text-apex-navy px-3 py-1.5 rounded-lg font-medium hover:bg-apex-gold-light">
                <Check className="h-3.5 w-3.5" /> Save Attendance
              </button>
            </div>
            <div className="divide-y">
              {attendance.map(m => (
                <div key={m.id} className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-sm font-bold">
                      {m.memberName.charAt(0)}
                    </div>
                    <div>
                      <div className="font-medium text-sm">{m.memberName}</div>
                      <div className="text-xs font-mono text-muted-foreground">{m.memberNumber}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <select value={m.status}
                      onChange={e => setAttendance(a => a.map(x => x.id === m.id ? { ...x, status: e.target.value } : x))}
                      className={cn('text-xs px-2 py-1 rounded-lg border font-medium',
                        m.status === 'PRESENT' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                          : m.status === 'ABSENT_EXCUSED' ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                          : 'bg-red-500/10 text-red-500 border-red-500/30')}>
                      <option value="PRESENT">Present</option>
                      <option value="ABSENT_EXCUSED">Absent (Excused)</option>
                      <option value="ABSENT_UNEXCUSED">Absent (Unexcused)</option>
                      <option value="VIRTUAL">Virtual</option>
                      <option value="PROXY">Proxy</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 border-t bg-muted/30">
              <div className="flex gap-4 text-sm">
                {[
                  { label: 'Present', count: attendance.filter(a => a.status === 'PRESENT').length, color: 'text-emerald-500' },
                  { label: 'Excused', count: attendance.filter(a => a.status === 'ABSENT_EXCUSED').length, color: 'text-amber-500' },
                  { label: 'Unexcused', count: attendance.filter(a => a.status === 'ABSENT_UNEXCUSED').length, color: 'text-red-500' },
                ].map(s => (
                  <span key={s.label} className={cn('font-medium', s.color)}>{s.count} {s.label}</span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Minutes */}
        {tab === 'minutes' && (
          <div className="space-y-4">
            <div className="apex-card p-5">
              <h3 className="font-semibold mb-3">Meeting Minutes</h3>
              <p className="text-xs text-muted-foreground mb-3">Record official minutes here. These will be confirmed at the next meeting.</p>
              <textarea
                value={minutesText}
                onChange={e => setMinutesText(e.target.value)}
                placeholder="Type meeting minutes here... Include decisions made, discussions held, and action items assigned."
                rows={16}
                className="w-full px-3 py-3 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring resize-none font-mono"
              />
              <div className="flex gap-3 mt-3">
                <button onClick={() => toast.success('Minutes saved as draft')}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border text-sm hover:bg-muted">
                  <FileText className="h-4 w-4" /> Save Draft
                </button>
                <button onClick={() => toast.success('Minutes finalized and submitted for confirmation')}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light">
                  <Check className="h-4 w-4" /> Finalize Minutes
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Resolutions */}
        {tab === 'resolutions' && (
          <div className="apex-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Resolutions</h3>
              <button onClick={() => toast.success('Resolution form opened')}
                className="flex items-center gap-1.5 text-xs bg-apex-gold text-apex-navy px-3 py-1.5 rounded-lg font-medium hover:bg-apex-gold-light">
                <Plus className="h-3.5 w-3.5" /> Add Resolution
              </button>
            </div>
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-8 w-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No resolutions recorded yet for this meeting.</p>
              <p className="text-xs mt-1">Resolutions will appear here once added during or after the meeting.</p>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
