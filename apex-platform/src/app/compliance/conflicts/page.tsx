'use client';
import { useState } from 'react';
import { AlertTriangle, Plus, Eye, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageHeader, StatusBadge } from '@/components/shared';
import { formatDate } from '@/utils/formatters';
import { toast } from 'sonner';

const CONFLICTS = [
  {id:'1',memberName:'Robert Ssemakula',memberNumber:'AIS-0003',matter:'Investment Proposal — Mubende Poultry Farm',description:'Brother-in-law owns 40% of target company.',relationship:'Brother-in-law is director of target company',declaredAt:'2026-04-01',meetingTitle:'March 2026 MGM',status:'RESOLVED',resolution:'Member recused from vote. Declaration noted in minutes.'},
  {id:'2',memberName:'Sarah Nakato',memberNumber:'AIS-0002',matter:'Vendor Selection — Legal Firm',description:'Spouse is a partner at the proposed legal firm for conveyancing.',relationship:'Spouse is partner at Henderson & Partners Advocates',declaredAt:'2026-03-15',meetingTitle:'March 2026 MGM',status:'RESOLVED',resolution:'Alternative vendor selected. No conflict in current engagements.'},
  {id:'3',memberName:'Michael Okello',memberNumber:'AIS-0005',matter:'Kyebando Property Valuation',description:'Cousin works at the valuation firm being considered.',relationship:'First cousin employed at Knight Frank Uganda',declaredAt:'2026-05-10',meetingTitle:'May 2026 Pre-meeting',status:'DECLARED',resolution:''},
];

export default function ConflictsPage() {
  const [composeOpen, setComposeOpen] = useState(false);
  const [form, setForm] = useState({matter:'',description:'',relationship:''});

  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        <PageHeader title="Conflict of Interest Register" subtitle="Declarations and resolutions of member conflicts" icon={AlertTriangle}
          actions={<button onClick={()=>setComposeOpen(true)} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light"><Plus className="h-4 w-4"/>Declare Conflict</button>}
        />
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-sm text-amber-500">
          <AlertTriangle className="h-4 w-4 inline mr-2"/>
          All members are obligated to declare any conflicts of interest immediately upon becoming aware. Failure to declare is a disciplinary offence.
        </div>
        <div className="grid grid-cols-3 gap-4">
          {[{l:'Total Declared',v:CONFLICTS.length,c:'text-foreground'},{l:'Active / Open',v:CONFLICTS.filter(c=>c.status==='DECLARED').length,c:'text-amber-500'},{l:'Resolved',v:CONFLICTS.filter(c=>c.status==='RESOLVED').length,c:'text-emerald-500'}].map(s=>(
            <div key={s.l} className="apex-card p-4 text-center"><div className={cn('text-2xl font-bold',s.c)}>{s.v}</div><div className="text-xs text-muted-foreground">{s.l}</div></div>
          ))}
        </div>
        <div className="space-y-4">
          {CONFLICTS.map(c=>(
            <div key={c.id} className={cn('apex-card p-5',c.status==='DECLARED'&&'border-amber-500/30')}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="font-semibold text-sm">{c.memberName}</span>
                    <span className="font-mono text-xs text-muted-foreground">{c.memberNumber}</span>
                    <StatusBadge status={c.status} size="xs"/>
                  </div>
                  <div className="space-y-1.5 text-sm">
                    <p><span className="text-muted-foreground">Matter:</span> {c.matter}</p>
                    <p><span className="text-muted-foreground">Description:</span> {c.description}</p>
                    <p><span className="text-muted-foreground">Relationship:</span> {c.relationship}</p>
                    {c.resolution && <p className="text-emerald-500"><CheckCircle className="h-3.5 w-3.5 inline mr-1"/>Resolution: {c.resolution}</p>}
                  </div>
                  <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                    <span>Declared: {formatDate(c.declaredAt)}</span>
                    {c.meetingTitle && <span>Meeting: {c.meetingTitle}</span>}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        {composeOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60" onClick={()=>setComposeOpen(false)}/>
            <div className="relative apex-card p-6 max-w-md w-full z-10 space-y-4">
              <h3 className="font-bold">Declare Conflict of Interest</h3>
              {[{l:'Matter / Subject',f:'matter',p:'Describe the matter involved'},{l:'Description',f:'description',p:'Full description of the conflict'},{l:'Your Relationship',f:'relationship',p:'How are you related to the conflict?'}].map(({l,f,p})=>(
                <div key={f}><label className="block text-xs font-medium text-muted-foreground mb-1">{l}</label>
                  <textarea value={form[f as keyof typeof form]} onChange={e=>setForm(x=>({...x,[f]:e.target.value}))} placeholder={p} rows={2}
                    className="w-full px-3 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring resize-none"/></div>
              ))}
              <div className="flex gap-3">
                <button onClick={()=>setComposeOpen(false)} className="flex-1 py-2 rounded-lg border text-sm hover:bg-muted">Cancel</button>
                <button onClick={()=>{toast.success('Conflict declared and logged');setComposeOpen(false);setForm({matter:'',description:'',relationship:''});}}
                  className="flex-1 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm">Declare</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
