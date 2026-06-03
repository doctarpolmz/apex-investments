'use client';
import { useState } from 'react';
import { AlertTriangle, Plus, Download, CheckCircle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDate, formatCurrency } from '@/utils/formatters';
import { StatusBadge, PageHeader, ConfirmDialog } from '@/components/shared';
import { PENALTY_RATE_LATE, PENALTY_RATE_MISSED_MEETING } from '@/utils/calculations';
import { toast } from 'sonner';

const MOCK = [
  { id:'1', memberName:'Grace Achieng', memberNumber:'AIS-0004', type:'LATE_PAYMENT', amount:10000, reason:'Late payment May 2026', period:'2026-05', status:'OUTSTANDING', dueDate:'2026-06-05' },
  { id:'2', memberName:'Michael Okello', memberNumber:'AIS-0005', type:'MISSED_MEETING', amount:20000, reason:'Missed April 2026 meeting', period:'2026-04', status:'OUTSTANDING', dueDate:'2026-05-26' },
  { id:'3', memberName:'Grace Achieng', memberNumber:'AIS-0004', type:'LATE_PAYMENT', amount:10000, reason:'Late payment April 2026', period:'2026-04', status:'PAID', dueDate:'2026-05-05' },
  { id:'4', memberName:'Robert Ssemakula', memberNumber:'AIS-0003', type:'LATE_PAYMENT', amount:10000, reason:'Late payment March 2026', period:'2026-03', status:'WAIVED', dueDate:'2026-04-05' },
];
const TYPE_LABELS: Record<string,string> = { LATE_PAYMENT:'Late Payment', MISSED_MEETING:'Missed Meeting', CONDUCT_VIOLATION:'Conduct Violation', ADMINISTRATIVE:'Administrative' };

export default function PenaltiesPage() {
  const [waiveId, setWaiveId] = useState<string|null>(null);
  const [paidId, setPaidId] = useState<string|null>(null);
  const [filter, setFilter] = useState('');
  const filtered = MOCK.filter(p => !filter || p.status === filter);
  const outstanding = MOCK.filter(p=>p.status==='OUTSTANDING').reduce((s,p)=>s+p.amount,0);
  const collected = MOCK.filter(p=>p.status==='PAID').reduce((s,p)=>s+p.amount,0);
  return (
    <div className="space-y-6 pb-6">
      <PageHeader title="Penalties" subtitle="Track and manage member penalty obligations" icon={AlertTriangle}
        actions={<div className="flex gap-2">
          <button className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-muted"><Download className="h-4 w-4"/>Export</button>
          <button onClick={()=>toast.info('Select a member first')} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light"><Plus className="h-4 w-4"/>Issue Penalty</button>
        </div>} />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[{label:'Outstanding',value:formatCurrency(outstanding),color:'text-red-500'},{label:'Open Count',value:MOCK.filter(p=>p.status==='OUTSTANDING').length,color:'text-amber-500'},{label:'Collected',value:formatCurrency(collected),color:'text-emerald-500'},{label:'Waived',value:MOCK.filter(p=>p.status==='WAIVED').length,color:'text-muted-foreground'}].map(s=>(
          <div key={s.label} className="apex-card p-4 text-center"><div className={cn('text-xl font-bold',s.color)}>{s.value}</div><div className="text-xs text-muted-foreground mt-0.5">{s.label}</div></div>
        ))}
      </div>
      <div className="p-4 rounded-xl bg-muted/50 border text-xs text-muted-foreground">
        Rate Schedule: Late payment = UGX {(100000*PENALTY_RATE_LATE).toLocaleString()} (10% of contribution) · Missed meeting = UGX {PENALTY_RATE_MISSED_MEETING.toLocaleString()} flat
      </div>
      <div className="flex gap-2">
        {['','OUTSTANDING','PAID','WAIVED'].map(s=>(
          <button key={s} onClick={()=>setFilter(s)} className={cn('px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors',filter===s?'bg-apex-gold text-apex-navy border-apex-gold':'hover:bg-muted')}>{s||'All'}</button>
        ))}
      </div>
      <div className="apex-card overflow-hidden">
        <table className="apex-table">
          <thead><tr><th>Member</th><th>Type</th><th>Amount</th><th>Status</th><th className="hidden md:table-cell">Due Date</th><th>Actions</th></tr></thead>
          <tbody>
            {filtered.map(p=>(
              <tr key={p.id}>
                <td><div className="font-medium text-sm">{p.memberName}</div><div className="text-xs font-mono text-muted-foreground">{p.memberNumber}</div></td>
                <td className="text-xs text-muted-foreground">{TYPE_LABELS[p.type]}</td>
                <td className="font-semibold text-sm text-red-500">{formatCurrency(p.amount)}</td>
                <td><StatusBadge status={p.status} size="xs"/></td>
                <td className="hidden md:table-cell text-sm text-muted-foreground">{p.dueDate?formatDate(p.dueDate):'—'}</td>
                <td>{p.status==='OUTSTANDING'&&<div className="flex gap-1">
                  <button onClick={()=>setPaidId(p.id)} className="p-1.5 rounded hover:bg-emerald-500/10 text-muted-foreground hover:text-emerald-500"><CheckCircle className="h-3.5 w-3.5"/></button>
                  <button onClick={()=>setWaiveId(p.id)} className="p-1.5 rounded hover:bg-amber-500/10 text-muted-foreground hover:text-amber-500"><XCircle className="h-3.5 w-3.5"/></button>
                </div>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ConfirmDialog open={!!paidId} onClose={()=>setPaidId(null)} onConfirm={()=>{toast.success('Marked paid');setPaidId(null);}} title="Mark as Paid?" confirmLabel="Mark Paid"/>
      <ConfirmDialog open={!!waiveId} onClose={()=>setWaiveId(null)} onConfirm={()=>{toast.success('Waived');setWaiveId(null);}} title="Waive Penalty?" variant="warning" confirmLabel="Waive"/>
    </div>
  );
}
