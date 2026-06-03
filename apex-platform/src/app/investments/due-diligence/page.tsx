'use client';
import { Search, CheckCircle, Clock, AlertTriangle, FileText, Download } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageHeader, StatusBadge } from '@/components/shared';
import { formatDate, formatCompactCurrency } from '@/utils/formatters';

const DD_REPORTS = [
  { id:'1', proposal:'Kyebando Residential Complex', proposalNumber:'AIS-INV-003', status:'IN_PROGRESS', titleVerified:true, physicalVerified:false, valuationDone:true, valuationAmount:11500000, legalOpinion:false, riskScore:42, recommendation:'PROCEED_WITH_CONDITIONS', conductedBy:'Investment Sub-Committee', date:'2026-05-01' },
  { id:'2', proposal:'Namugongo Commercial Plot', proposalNumber:'AIS-INV-001', status:'COMPLETED', titleVerified:true, physicalVerified:true, valuationDone:true, valuationAmount:8200000, legalOpinion:true, riskScore:25, recommendation:'PROCEED', conductedBy:'Investment Sub-Committee', date:'2026-03-15' },
  { id:'3', proposal:'Mubende Poultry Farm', proposalNumber:'AIS-INV-002', status:'COMPLETED', titleVerified:true, physicalVerified:true, valuationDone:true, valuationAmount:4500000, legalOpinion:true, riskScore:38, recommendation:'PROCEED_WITH_CONDITIONS', conductedBy:'Investment Sub-Committee', date:'2026-03-28' },
];

const DD_CHECKS = ['titleVerified','physicalVerified','valuationDone','legalOpinion'] as const;
const CHECK_LABELS: Record<string,string> = { titleVerified:'Title Verified', physicalVerified:'Physical Inspection', valuationDone:'Valuation Report', legalOpinion:'Legal Opinion' };

export default function DueDiligencePage() {
  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        <PageHeader title="Due Diligence" subtitle="Investment proposal screening and verification reports" icon={Search}
          actions={<button className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-muted"><Download className="h-4 w-4"/>Export Reports</button>}
        />
        <div className="grid grid-cols-3 gap-4">
          {[{l:'Total Reports',v:DD_REPORTS.length,c:'text-foreground'},{l:'In Progress',v:DD_REPORTS.filter(d=>d.status==='IN_PROGRESS').length,c:'text-amber-500'},{l:'Completed',v:DD_REPORTS.filter(d=>d.status==='COMPLETED').length,c:'text-emerald-500'}].map(s=>(
            <div key={s.l} className="apex-card p-4 text-center"><div className={cn('text-2xl font-bold',s.c)}>{s.v}</div><div className="text-xs text-muted-foreground">{s.l}</div></div>
          ))}
        </div>
        <div className="space-y-4">
          {DD_REPORTS.map(dd => (
            <div key={dd.id} className="apex-card p-5 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="font-semibold">{dd.proposal}</div>
                  <div className="text-xs font-mono text-muted-foreground">{dd.proposalNumber}</div>
                  <div className="text-xs text-muted-foreground mt-1">{dd.conductedBy} · {formatDate(dd.date)}</div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={cn('text-xs px-2.5 py-1 rounded-full font-medium',
                    dd.status==='COMPLETED'?'bg-emerald-500/10 text-emerald-500':'bg-amber-500/10 text-amber-500')}>
                    {dd.status.replace(/_/g,' ')}
                  </span>
                  <div className={cn('text-xs px-2 py-0.5 rounded font-medium',
                    dd.recommendation==='PROCEED'?'text-emerald-500':'text-amber-500')}>
                    {dd.recommendation.replace(/_/g,' ')}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {DD_CHECKS.map(check => (
                  <div key={check} className={cn('flex items-center gap-2 p-2 rounded-lg border text-xs',
                    dd[check]?'border-emerald-500/30 bg-emerald-500/5 text-emerald-500':'border-border text-muted-foreground')}>
                    {dd[check]?<CheckCircle className="h-3.5 w-3.5 flex-shrink-0"/>:<Clock className="h-3.5 w-3.5 flex-shrink-0"/>}
                    {CHECK_LABELS[check]}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                <div><div className="text-xs text-muted-foreground">Valuation Amount</div><div className="font-semibold text-apex-gold">{dd.valuationDone?formatCompactCurrency(dd.valuationAmount):'Pending'}</div></div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Risk Score ({dd.riskScore}/100)</div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div className={cn('h-full rounded-full',dd.riskScore<30?'bg-emerald-500':dd.riskScore<60?'bg-amber-500':'bg-red-500')} style={{width:dd.riskScore+'%'}}/>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
