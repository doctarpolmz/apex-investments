'use client';
import { FileText, Shield, AlertTriangle, CheckCircle, Download } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageHeader } from '@/components/shared';
import { toast } from 'sonner';

const ARTICLES = [
  { num:1, title:'Name and Domicile', protected:false, summary:'The syndicate is named "Apex Investment Syndicate", registered in Uganda.' },
  { num:2, title:'Legal Status', protected:false, summary:'Operates as an informal investment club pending formal registration.' },
  { num:3, title:'Objectives', protected:false, summary:'Collective investment for wealth creation, financial empowerment, and education.' },
  { num:4, title:'Membership Eligibility', protected:false, summary:'Open to Ugandan residents aged 18+, introduced by two existing members, approved by committee.' },
  { num:5, title:'Admission Process', protected:false, summary:'Application, KYC verification, 3-month probation, committee vote, and payment of registration fee.' },
  { num:6, title:'Rights of Members', protected:false, summary:'Voting rights (after probation), profit participation, access to information, and fair treatment.' },
  { num:7, title:'Obligations of Members', protected:false, summary:'Monthly contributions, attendance, confidentiality, and compliance with the constitution.' },
  { num:8, title:'Financial Obligations', protected:false, summary:'Registration fee UGX 200,000 | Monthly contribution UGX 100,000 | Late penalty 10%.' },
  { num:9, title:'Exit and Withdrawal', protected:false, summary:'90-day notice required. Exit valuation at end of notice. Payment in 3 monthly instalments.' },
  { num:10, title:'Expulsion', protected:false, summary:'Expulsion by ≥75% member vote after disciplinary hearing and appeal process.' },
  { num:11, title:'Unit Valuation (NAV)', protected:false, summary:'Units valued quarterly. NAV = Total assets minus liabilities. Unit value = NAV ÷ total units.' },
  { num:12, title:'Profit Sharing', protected:false, summary:'70% distributed pro-rata by unit holdings. 30% reinvested annually.' },
  { num:13, title:'Investment Policy', protected:false, summary:'Diversification limits: Govt securities ≤50%, Real estate ≤40%, Agribusiness ≤30%, Private equity ≤20%.' },
  { num:14, title:'Due Diligence', protected:false, summary:'All investments require title verification, valuation, physical inspection, and legal opinion before vote.' },
  { num:15, title:'Governance Structure', protected:true, summary:'Executive Committee: Chairperson, Vice, Secretary, Asst Secretary, Treasurer, Investment Officer, Compliance Officer.' },
  { num:16, title:'Elections', protected:true, summary:'Annual elections. 2-year terms, maximum 2 consecutive terms. 60% quorum required for validity.' },
  { num:17, title:'Meetings', protected:false, summary:'Monthly meetings required. AGM annually. SGM with 7-day notice. 60% quorum.' },
  { num:18, title:'Committees', protected:false, summary:'Investment, Audit & Finance, Membership, and Disciplinary sub-committees.' },
  { num:19, title:'Disciplinary Process', protected:true, summary:'Complaint → Investigation → Hearing → Determination → Appeal. Sanctions: warning, suspension, expulsion.' },
  { num:20, title:'Conflict of Interest', protected:false, summary:'Members must declare conflicts and recuse themselves from related votes.' },
  { num:21, title:'Amendment Process', protected:true, summary:'Constitutional amendments require 75% member approval at a duly constituted meeting.' },
  { num:22, title:'Dissolution', protected:true, summary:'Requires 75% majority at SGM with 30-day notice. Assets distributed pro-rata to members.' },
];

export default function ConstitutionPage() {
  const protectedCount = ARTICLES.filter(a => a.protected).length;
  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        <PageHeader title="Constitution Repository" subtitle="Apex Investment Syndicate Constitution v1.0 — effective January 15, 2026" icon={FileText}
          actions={<button onClick={()=>toast.success('Downloading constitution PDF...')} className="flex items-center gap-2 px-4 py-2 rounded-lg border text-sm hover:bg-muted"><Download className="h-4 w-4"/>Download PDF</button>}
        />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {l:'Total Articles',v:ARTICLES.length,c:'text-foreground'},{l:'Protected Provisions',v:protectedCount,c:'text-apex-gold'},
            {l:'Version',v:'1.0',c:'text-blue-500'},{l:'Effective Date',v:'Jan 2026',c:'text-emerald-500'},
          ].map(s=>(
            <div key={s.l} className="apex-card p-4 text-center"><div className={cn('text-2xl font-bold',s.c)}>{s.v}</div><div className="text-xs text-muted-foreground">{s.l}</div></div>
          ))}
        </div>
        <div className="p-4 rounded-xl bg-apex-gold/10 border border-apex-gold/30 text-sm text-apex-gold flex items-start gap-3">
          <Shield className="h-5 w-5 flex-shrink-0 mt-0.5"/>
          <div><strong>Protected Provisions:</strong> Articles marked with a shield require a ≥75% supermajority vote at a duly constituted meeting to amend. These safeguard core governance, member rights, and dissolution procedures.</div>
        </div>
        <div className="space-y-2">
          {ARTICLES.map(article => (
            <div key={article.num} className={cn('apex-card p-4', article.protected && 'border-apex-gold/20')}>
              <div className="flex items-start gap-3">
                <div className={cn('h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0 font-bold text-sm',
                  article.protected ? 'bg-apex-gold/20 text-apex-gold' : 'bg-muted text-muted-foreground')}>
                  {article.num}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-semibold text-sm">Article {article.num}: {article.title}</span>
                    {article.protected && (
                      <span className="flex items-center gap-1 text-xs text-apex-gold bg-apex-gold/10 px-2 py-0.5 rounded-full">
                        <Shield className="h-2.5 w-2.5"/> Protected
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{article.summary}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
