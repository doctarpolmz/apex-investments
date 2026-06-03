'use client';
import { useState } from 'react';
import { Users, Download, CheckCircle, XCircle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageHeader } from '@/components/shared';
import { formatDate } from '@/utils/formatters';
import { isQuorumMet } from '@/utils/calculations';
import { toast } from 'sonner';

const MEETINGS_WITH_ATTENDANCE = [
  { id:'1', title:'April 2026 Monthly General Meeting', date:'2026-04-26', type:'MONTHLY_GENERAL',
    records:[
      {name:'David Kamya',number:'AIS-0001',status:'PRESENT'},{name:'Sarah Nakato',number:'AIS-0002',status:'PRESENT'},
      {name:'Robert Ssemakula',number:'AIS-0003',status:'PRESENT'},{name:'Grace Achieng',number:'AIS-0004',status:'PRESENT'},
      {name:'Michael Okello',number:'AIS-0005',status:'ABSENT_UNEXCUSED'},{name:'Patience Kyomugisha',number:'AIS-0006',status:'ABSENT_EXCUSED'},
      {name:'James Lutaaya',number:'AIS-0007',status:'PRESENT'},{name:'Florence Atim',number:'AIS-0008',status:'VIRTUAL'},
      {name:'Hassan Kirya',number:'AIS-0009',status:'PRESENT'},{name:'Betty Namukasa',number:'AIS-0010',status:'PRESENT'},
      {name:'Samuel Rwabwogo',number:'AIS-0011',status:'PRESENT'},{name:'Martha Auma',number:'AIS-0012',status:'PRESENT'},
      {name:'Peter Ssali',number:'AIS-0013',status:'PRESENT'},{name:'Diana Nakanwagi',number:'AIS-0014',status:'PRESENT'},
      {name:'Joseph Muwanga',number:'AIS-0015',status:'ABSENT_EXCUSED'},{name:'Rose Atuhaire',number:'AIS-0016',status:'PRESENT'},
      {name:'Victor Kabugo',number:'AIS-0017',status:'PRESENT'},
    ]},
];

const STATUS_COLORS:Record<string,string>={PRESENT:'text-emerald-500',VIRTUAL:'text-blue-500',ABSENT_EXCUSED:'text-amber-500',ABSENT_UNEXCUSED:'text-red-500',PROXY:'text-purple-500'};
const STATUS_ICONS:Record<string,React.ElementType>={PRESENT:CheckCircle,VIRTUAL:CheckCircle,ABSENT_EXCUSED:Clock,ABSENT_UNEXCUSED:XCircle,PROXY:Users};

export default function AttendancePage() {
  const [selected, setSelected] = useState(MEETINGS_WITH_ATTENDANCE[0]);

  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        <PageHeader title="Attendance Records" subtitle="Meeting attendance registers and quorum tracking" icon={Users}
          actions={<button className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-muted"><Download className="h-4 w-4"/>Export Register</button>}
        />
        <div className="apex-card p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-semibold">{selected.title}</h3>
              <p className="text-xs text-muted-foreground">{formatDate(selected.date)}</p>
            </div>
          </div>
          {(() => {
            const present = selected.records.filter(r=>r.status==='PRESENT'||r.status==='VIRTUAL'||r.status==='PROXY').length;
            const q = isQuorumMet(present, 20);
            return (
              <div>
                <div className="flex items-center justify-between mb-2 text-sm">
                  <span>Turnout</span>
                  <span className={cn('font-medium',q.met?'text-emerald-500':'text-amber-500')}>
                    {present}/{20} ({q.percentage.toFixed(0)}%) {q.met?'— Quorum Met ✓':'— Quorum NOT Met ✗'}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden mb-4">
                  <div className={cn('h-full rounded-full',q.met?'bg-emerald-500':'bg-amber-500')} style={{width:`${Math.min(100,q.percentage)}%`}}/>
                </div>
              </div>
            );
          })()}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
            {['PRESENT','VIRTUAL','ABSENT_EXCUSED','ABSENT_UNEXCUSED'].map(s=>{
              const count=selected.records.filter(r=>r.status===s).length;
              const Icon=STATUS_ICONS[s]??CheckCircle;
              return <div key={s} className={cn('flex items-center gap-2 p-2 rounded-lg bg-muted/50 text-xs')}>
                <Icon className={cn('h-3.5 w-3.5',STATUS_COLORS[s])}/><span className="text-muted-foreground">{s.replace(/_/g,' ')}: <strong>{count}</strong></span>
              </div>;
            })}
          </div>
          <table className="apex-table">
            <thead><tr><th>Member</th><th>Status</th></tr></thead>
            <tbody>
              {selected.records.map(r=>{
                const Icon=STATUS_ICONS[r.status]??CheckCircle;
                return <tr key={r.number}>
                  <td><div className="font-medium text-sm">{r.name}</div><div className="text-xs font-mono text-muted-foreground">{r.number}</div></td>
                  <td><span className={cn('flex items-center gap-1 text-xs font-medium',STATUS_COLORS[r.status]??'text-muted-foreground')}><Icon className="h-3.5 w-3.5"/>{r.status.replace(/_/g,' ')}</span></td>
                </tr>;
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}
