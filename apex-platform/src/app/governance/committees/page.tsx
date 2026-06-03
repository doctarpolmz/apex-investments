'use client';
import { Building2, Users, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageHeader } from '@/components/shared';
import { toast } from 'sonner';

const COMMITTEES = [
  { id:'1', name:'Executive Committee', type:'EXECUTIVE', description:'Governing executive body of the syndicate. Responsible for day-to-day management and policy implementation.', members:[{name:'David Kamya',role:'Chairperson'},{name:'Victor Kabugo',role:'Vice Chairperson'},{name:'Robert Ssemakula',role:'Secretary'},{name:'Sarah Nakato',role:'Treasurer'},{name:'Michael Okello',role:'Investment Officer'},{name:'Patience Kyomugisha',role:'Compliance Officer'},{name:'Rose Atuhaire',role:'Auditor'}], isActive:true },
  { id:'2', name:'Investment Sub-Committee', type:'INVESTMENT', description:'Reviews, screens, and recommends investment proposals to the general membership.', members:[{name:'Michael Okello',role:'Chairperson'},{name:'David Kamya',role:'Member'},{name:'Victor Kabugo',role:'Member'},{name:'James Lutaaya',role:'Member'}], isActive:true },
  { id:'3', name:'Audit & Finance Committee', type:'AUDIT_FINANCE', description:'Oversees financial controls, internal audit, and compliance with financial policies.', members:[{name:'Rose Atuhaire',role:'Chairperson'},{name:'Sarah Nakato',role:'Member'},{name:'Florence Atim',role:'Member'}], isActive:true },
  { id:'4', name:'Membership & Admissions Committee', type:'MEMBERSHIP_ADMISSIONS', description:'Reviews membership applications, KYC documents, and makes admission recommendations.', members:[{name:'Robert Ssemakula',role:'Chairperson'},{name:'Patience Kyomugisha',role:'Member'},{name:'Grace Achieng',role:'Member'}], isActive:true },
  { id:'5', name:'Disciplinary Committee', type:'DISCIPLINARY', description:'Handles disciplinary cases, conducts hearings, and makes determinations on sanctions.', members:[{name:'Patience Kyomugisha',role:'Chairperson'},{name:'Rose Atuhaire',role:'Member'},{name:'Hassan Kirya',role:'Member'}], isActive:true },
];

const TYPE_COLORS: Record<string,string> = {
  EXECUTIVE:'bg-apex-gold/10 text-apex-gold', INVESTMENT:'bg-blue-500/10 text-blue-500',
  AUDIT_FINANCE:'bg-emerald-500/10 text-emerald-500', MEMBERSHIP_ADMISSIONS:'bg-purple-500/10 text-purple-500',
  DISCIPLINARY:'bg-red-500/10 text-red-500',
};

export default function CommitteesPage() {
  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        <PageHeader title="Committees" subtitle="Standing and ad-hoc committees of the Apex Investment Syndicate" icon={Building2}
          actions={<button onClick={()=>toast.info('Ad-hoc committees require Chairperson approval')} className="flex items-center gap-2 px-4 py-2 rounded-lg border text-sm hover:bg-muted"><Plus className="h-4 w-4"/>Create Ad-hoc</button>}
        />
        <div className="grid md:grid-cols-2 gap-6">
          {COMMITTEES.map(c => (
            <div key={c.id} className="apex-card p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold">{c.name}</h3>
                    <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', TYPE_COLORS[c.type]??'bg-muted')}>{c.type.replace(/_/g,' ')}</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{c.description}</p>
                </div>
                <span className="text-xs text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full flex-shrink-0">Active</span>
              </div>
              <div>
                <div className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                  <Users className="h-3.5 w-3.5"/>{c.members.length} members
                </div>
                <div className="space-y-1.5">
                  {c.members.map(m => (
                    <div key={m.name} className="flex items-center justify-between py-1.5 border-b last:border-0 text-sm">
                      <span className="font-medium">{m.name}</span>
                      <span className="text-xs text-muted-foreground">{m.role}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
