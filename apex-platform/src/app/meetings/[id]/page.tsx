'use client';
import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Video, Clock, MapPin, FileText, Plus, Download, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { formatDateTime } from '@/utils/formatters';
import { StatusBadge } from '@/components/shared';
import { toast } from 'sonner';
import { isQuorumMet } from '@/utils/calculations';
import { useQuery } from '@tanstack/react-query';

function useMeetingDetail(id: string) {
  return useQuery({
    queryKey: ['meeting-detail', id],
    queryFn: async () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('apex_token') : null;
      const res = await fetch(`/api/meetings/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error('Meeting not found');
      return (await res.json()).data;
    },
    enabled: !!id,
    refetchInterval: 15000,
  });
}

export default function MeetingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [tab, setTab] = useState<'agenda' | 'attendance' | 'minutes' | 'resolutions'>('agenda');
  const [minutesText, setMinutesText] = useState('');
  const [savingAttendance, setSavingAttendance] = useState(false);
  const [localAttendance, setLocalAttendance] = useState<Record<string, string>>({});

  const { data: meeting, isLoading, refetch } = useMeetingDetail(id);

  const agendaItems = meeting?.agendaItems ?? [];
  const attendance = meeting?.attendance ?? [];
  const presentCount = meeting?.presentCount ?? 0;
  const totalEligible = meeting?.totalEligible ?? 20;
  const quorum = isQuorumMet(presentCount, totalEligible);

  const getStatus = (a: any) => localAttendance[a.memberId] ?? a.status;

  const saveAttendance = async () => {
    setSavingAttendance(true);
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('apex_token') : null;
      const records = attendance.map((a: any) => ({
        memberId: a.memberId,
        status: localAttendance[a.memberId] ?? a.status,
      }));
      const res = await fetch(`/api/meetings/${id}/attendance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ records }),
      });
      if (!res.ok) throw new Error('Failed');
      toast.success('Attendance saved to database');
      refetch();
    } catch (e: any) { toast.error(e.message); }
    finally { setSavingAttendance(false); }
  };

  const saveMinutes = async (status: 'DRAFT' | 'FINAL') => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('apex_token') : null;
      const text = minutesText || meeting?.minutes || '';
      const res = await fetch(`/api/meetings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ action: 'save-minutes', minutes: text, status }),
      });
      if (!res.ok) throw new Error('Failed to save minutes');
      toast.success(status === 'DRAFT' ? 'Draft saved to database' : 'Minutes finalized and saved');
      refetch();
    } catch (e: any) { toast.error(e.message); }
  };

  const tabs = ['agenda', 'attendance', 'minutes', 'resolutions'] as const;

  if (isLoading) return (
    <AppLayout>
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 border-2 border-apex-gold border-t-transparent rounded-full animate-spin" />
      </div>
    </AppLayout>
  );

  if (!meeting) return (
    <AppLayout>
      <div className="text-center py-16">
        <h2 className="text-xl font-bold mb-2">Meeting not found</h2>
        <button onClick={() => router.push('/meetings')} className="text-apex-gold hover:underline">← Back</button>
      </div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto pb-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> All Meetings
          </button>
          <button className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-muted">
            <Download className="h-4 w-4" /> Minutes PDF
          </button>
        </div>

        {/* Meeting card */}
        <div className="apex-card p-6">
          <div className="flex items-center gap-2 mb-2">
            <StatusBadge status={meeting.status} />
            {(meeting.isHybrid || meeting.is_hybrid) && (
              <span className="text-xs text-blue-500 flex items-center gap-1"><Video className="h-3 w-3" /> Hybrid</span>
            )}
          </div>
          <h1 className="text-xl font-bold">{meeting.title}</h1>
          <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{formatDateTime(meeting.scheduledDate)}</span>
            {meeting.venue && <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{meeting.venue}</span>}
            {meeting.virtualLink && (
              <a href={meeting.virtualLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-blue-500 hover:underline">
                <Video className="h-3.5 w-3.5" /> Join Online
              </a>
            )}
          </div>

          {/* Quorum bar */}
          <div className="mt-4 pt-4 border-t">
            <div className="flex justify-between mb-1.5">
              <span className="text-sm font-medium">Attendance / Quorum</span>
              <span className={cn('text-sm font-semibold', quorum.met ? 'text-emerald-500' : 'text-amber-500')}>
                {presentCount}/{totalEligible} ({quorum.percentage.toFixed(0)}%) {quorum.met ? '✓ Quorum Met' : `— Need ${quorum.required}%`}
              </span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div className={cn('h-full rounded-full', quorum.met ? 'bg-emerald-500' : 'bg-amber-500')}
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
            <div className="p-4 border-b flex justify-between items-center">
              <h3 className="font-semibold">Meeting Agenda</h3>
              <span className="text-xs text-muted-foreground">{agendaItems.reduce((s: number, i: any) => s + (i.duration || 0), 0)} min total</span>
            </div>
            {agendaItems.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground text-sm">No agenda items added yet.</div>
            ) : (
              <div className="divide-y">
                {agendaItems.map((item: any) => (
                  <div key={item.id} className="p-4 flex gap-4">
                    <div className="h-7 w-7 rounded-full bg-apex-gold/10 flex items-center justify-center text-xs font-bold text-apex-gold flex-shrink-0">
                      {item.order}
                    </div>
                    <div>
                      <div className="font-medium text-sm">{item.title}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {item.presenter && `${item.presenter} · `}{item.duration && `${item.duration} min`}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Attendance */}
        {tab === 'attendance' && (
          <div className="apex-card overflow-hidden">
            <div className="p-4 border-b flex justify-between items-center">
              <h3 className="font-semibold">Attendance ({attendance.length})</h3>
              <button onClick={saveAttendance} disabled={savingAttendance}
                className="flex items-center gap-1.5 text-xs bg-apex-gold text-apex-navy px-3 py-1.5 rounded-lg font-medium hover:bg-apex-gold-light disabled:opacity-60">
                {savingAttendance
                  ? <span className="h-3 w-3 border border-apex-navy border-t-transparent rounded-full animate-spin" />
                  : <Check className="h-3.5 w-3.5" />}
                Save to Database
              </button>
            </div>
            {attendance.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground text-sm">No attendance records yet.</div>
            ) : (
              <>
                <div className="divide-y">
                  {attendance.map((m: any) => (
                    <div key={m.id} className="flex items-center justify-between p-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-sm font-bold">
                          {(m.member?.fullName ?? '?').charAt(0)}
                        </div>
                        <div>
                          <div className="font-medium text-sm">{m.member?.fullName}</div>
                          <div className="text-xs font-mono text-muted-foreground">{m.member?.memberNumber}</div>
                        </div>
                      </div>
                      <select value={getStatus(m)}
                        onChange={e => setLocalAttendance(p => ({ ...p, [m.memberId]: e.target.value }))}
                        className={cn('text-xs px-2 py-1 rounded-lg border font-medium',
                          getStatus(m) === 'PRESENT' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                            : getStatus(m) === 'ABSENT_EXCUSED' ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                            : 'bg-red-500/10 text-red-500 border-red-500/30')}>
                        <option value="PRESENT">Present</option>
                        <option value="ABSENT_EXCUSED">Absent (Excused)</option>
                        <option value="ABSENT_UNEXCUSED">Absent (Unexcused)</option>
                        <option value="VIRTUAL">Virtual</option>
                        <option value="PROXY">Proxy</option>
                      </select>
                    </div>
                  ))}
                </div>
                <div className="p-4 border-t bg-muted/30 flex gap-4 text-sm">
                  {[
                    { l: 'Present', c: attendance.filter((a: any) => getStatus(a) === 'PRESENT').length, col: 'text-emerald-500' },
                    { l: 'Excused', c: attendance.filter((a: any) => getStatus(a) === 'ABSENT_EXCUSED').length, col: 'text-amber-500' },
                    { l: 'Absent', c: attendance.filter((a: any) => getStatus(a) === 'ABSENT_UNEXCUSED').length, col: 'text-red-500' },
                  ].map(s => <span key={s.l} className={cn('font-medium', s.col)}>{s.c} {s.l}</span>)}
                </div>
              </>
            )}
          </div>
        )}

        {/* Minutes */}
        {tab === 'minutes' && (
          <div className="apex-card p-5">
            <h3 className="font-semibold mb-3">Meeting Minutes</h3>
            <p className="text-xs text-muted-foreground mb-3">Minutes are saved directly to the database.</p>
            <textarea
              value={minutesText || meeting.minutes || ''}
              onChange={e => setMinutesText(e.target.value)}
              placeholder="Type meeting minutes here..."
              rows={16}
              className="w-full px-3 py-3 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring resize-none font-mono"
            />
            <div className="flex gap-3 mt-3">
              <button onClick={() => saveMinutes('DRAFT')} className="flex items-center gap-2 px-4 py-2 rounded-lg border text-sm hover:bg-muted">
                <FileText className="h-4 w-4" /> Save Draft
              </button>
              <button onClick={() => saveMinutes('FINAL')} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light">
                <Check className="h-4 w-4" /> Finalize Minutes
              </button>
            </div>
          </div>
        )}

        {/* Resolutions */}
        {tab === 'resolutions' && (
          <div className="apex-card p-5">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold">Resolutions ({(meeting.resolutions ?? []).length})</h3>
              <button onClick={() => toast.info('Go to Governance → Resolutions to add resolutions for this meeting')}
                className="flex items-center gap-1.5 text-xs bg-apex-gold text-apex-navy px-3 py-1.5 rounded-lg font-medium hover:bg-apex-gold-light">
                <Plus className="h-3.5 w-3.5" /> Add Resolution
              </button>
            </div>
            {(meeting.resolutions ?? []).length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No resolutions recorded for this meeting yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {(meeting.resolutions ?? []).map((r: any) => (
                  <div key={r.id} className="p-4 rounded-lg border">
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <h4 className="font-medium text-sm">{r.title}</h4>
                      <StatusBadge status={r.status} size="xs" />
                    </div>
                    <p className="text-xs text-muted-foreground">{r.description}</p>
                    {r.votesFor != null && (
                      <div className="text-xs text-muted-foreground mt-2">
                        For: {r.votesFor} | Against: {r.votesAgainst} | Abstain: {r.votesAbstain}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
