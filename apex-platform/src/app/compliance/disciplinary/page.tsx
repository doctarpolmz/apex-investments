'use client';
import { useState } from 'react';
import { Shield, Plus, Eye, Calendar, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageHeader, StatusBadge, ConfirmDialog } from '@/components/shared';
import { formatDate } from '@/utils/formatters';
import { toast } from 'sonner';

const CASES = [
  {id:'1',caseNumber:'DISC-2026-001',memberName:'Member (Confidential)',allegation:'Non-payment of contributions for 3+ consecutive months',status:'HEARING_SCHEDULED',hearingDate:'2026-06-05',createdAt:'2026-05-01',determination:'',sanction:'',appealFiled:false},
  {id:'2',caseNumber:'DISC-2026-002',memberName:'Member (Confidential)',allegation:'Breach of confidentiality — sharing investment discussions externally',status:'CLOSED',hearingDate:'2026-04-10',createdAt:'2026-03-15',determination:'Breach confirmed. First and only offence.',sanction:'Written formal warning issued',appealFiled:false},
  {id:'3',caseNumber:'DISC-2025-003',memberName:'Former Member X',allegation:'Fraudulent transfer attempt — forged approval documentation',status:'CLOSED',hearingDate:'2025-11-20',createdAt:'2025-11-01',determination:'Fraud confirmed beyond doubt.',sanction:'Expelled from syndicate',appealFiled:true},
];

const STATUS_COLORS:Record<string,string>={COMPLAINT_RECEIVED:'bg-blue-500/10 text-blue-500',INVESTIGATION:'bg-amber-500/10 text-amber-500',HEARING_SCHEDULED:'bg-purple-500/10 text-purple-500',CLOSED:'bg-muted text-muted-foreground',APPEALED:'bg-orange-500/10 text-orange-500'};

export default function DisciplinaryPage() {
  const [fileOpen, setFileOpen] = useState(false);
  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        <PageHeader title="Disciplinary Cases" subtitle="Disciplinary proceedings, hearings, and determinations" icon={Shield}
          actions={<button onClick={()=>setFileOpen(true)} className="flex items-center gap-2 px-4 py-2 rounded-lg border text-sm hover:bg-muted"><Plus className="h-4 w-4"/>File Case</button>}
        />
        <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-sm text-blue-400">
          All disciplinary proceedings follow the process outlined in Article 19 of the Constitution: Complaint → Investigation → Hearing → Determination → 14-day appeal window.
        </div>
        <div className="grid grid-cols-3 gap-4">
          {[{l:'Total Cases',v:CASES.length,c:'text-foreground'},{l:'Open',v:CASES.filter(c=>c.status!=='CLOSED').length,c:'text-amber-500'},{l:'Closed',v:CASES.filter(c=>c.status==='CLOSED').length,c:'text-emerald-500'}].map(s=>(
            <div key={s.l} className="apex-card p-4 text-center"><div className={cn('text-2xl font-bold',s.c)}>{s.v}</div><div className="text-xs text-muted-foreground">{s.l}</div></div>
          ))}
        </div>
        <div className="space-y-4">
          {CASES.map(c=>(
            <div key={c.id} className="apex-card p-5">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs text-muted-foreground">{c.caseNumber}</span>
                    <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium',STATUS_COLORS[c.status]??'bg-muted')}>{c.status.replace(/_/g,' ')}</span>
                    {c.appealFiled && <span className="text-xs text-orange-500 bg-orange-500/10 px-2 py-0.5 rounded-full">Appeal Filed</span>}
                  </div>
                  <p className="font-semibold text-sm">{c.allegation}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{c.memberName}</p>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground text-xs">Filed:</span> {formatDate(c.createdAt)}</div>
                {c.hearingDate && <div className="flex items-center gap-1 text-xs"><Calendar className="h-3.5 w-3.5 text-muted-foreground"/>Hearing: {formatDate(c.hearingDate)}</div>}
                {c.determination && <div className="col-span-2"><span className="text-xs text-muted-foreground">Determination: </span>{c.determination}</div>}
                {c.sanction && <div className="col-span-2"><span className="text-xs text-muted-foreground">Sanction: </span><span className="text-red-500 font-medium">{c.sanction}</span></div>}
              </div>
            </div>
          ))}
        </div>
        {fileOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60" onClick={()=>setFileOpen(false)}/>
            <div className="relative apex-card p-6 max-w-md w-full z-10 space-y-4">
              <h3 className="font-bold">File Disciplinary Complaint</h3>
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-500">
                <AlertTriangle className="h-4 w-4 inline mr-1"/>
                Disciplinary complaints must be filed in good faith. False complaints are themselves a disciplinary offence.
              </div>
              {[{l:'Member Concerned',p:'Member name or number'},{l:'Allegation',p:'Describe the alleged breach of rules'},{l:'Evidence / Details',p:'Provide any supporting details or evidence'}].map(({l,p})=>(
                <div key={l}><label className="block text-xs font-medium text-muted-foreground mb-1">{l}</label>
                  <textarea placeholder={p} rows={2} className="w-full px-3 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring resize-none"/></div>
              ))}
              <div className="flex gap-3">
                <button onClick={()=>setFileOpen(false)} className="flex-1 py-2 rounded-lg border text-sm hover:bg-muted">Cancel</button>
                <button onClick={()=>{toast.success('Complaint filed and case opened');setFileOpen(false);}} className="flex-1 py-2 rounded-lg bg-red-600 text-white font-semibold text-sm">File Complaint</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
