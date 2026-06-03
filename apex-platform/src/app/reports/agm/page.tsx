'use client';
import { Calendar, Download, BarChart3, Users, DollarSign, TrendingUp, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageHeader } from '@/components/shared';
import { formatCompactCurrency, formatCurrency, formatDate } from '@/utils/formatters';
import { generateMeetingMinutes } from '@/lib/pdf/generator';
import { toast } from 'sonner';

const AGM = {year:2026,date:'2026-06-28',venue:'Speke Resort Munyonyo',members:{total:20,active:17,good:15,new:4},finance:{nav:36500000,unitValue:100000,contributions:8500000,netProfit:3200000,dividend:2240000},resolutions:[{n:1,title:'Approval of FY2025 Financial Statements',result:'PASSED',votes:'17-0'},{n:2,title:'Appointment of External Auditor FY2026',result:'PASSED',votes:'17-0'},{n:3,title:'Investment in Kyebando Residential Complex',result:'PASSED',votes:'15-2'},{n:4,title:'FY2025 Dividend — UGX 6,137/unit',result:'PASSED',votes:'17-0'},{n:5,title:'Increase contribution to 150K from 2027',result:'DEFERRED',votes:'8-9'}]};

const dl = () => { generateMeetingMinutes({title:`${AGM.year} Annual General Meeting`,date:AGM.date+'T09:00:00Z',venue:AGM.venue,attendees:['David Kamya','Sarah Nakato','Robert Ssemakula','Grace Achieng','Michael Okello'],agendaItems:[{title:'Opening',notes:'Opened 09:15 AM, quorum met.'},{title:'Financial Statements',notes:'Approved. NAV UGX 36.5M.'},{title:'Dividend Declaration',notes:'UGX 6,137/unit declared.'}],resolutions:AGM.resolutions.map(r=>({title:r.title,result:r.result+' ('+r.votes+')'}))});toast.success('AGM pack generated'); };

export default function AGMReportPage() {
  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        <PageHeader title={'AGM Report — '+AGM.year} subtitle={`Annual General Meeting · ${formatDate(AGM.date)} · ${AGM.venue}`} icon={Calendar}
          actions={<button onClick={dl} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light"><Download className="h-4 w-4"/>Download AGM Pack</button>}
        />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[{l:'Total Members',v:AGM.members.total,c:'text-foreground',icon:Users},{l:'Total NAV',v:formatCompactCurrency(AGM.finance.nav),c:'text-apex-gold',icon:TrendingUp},{l:'Net Profit',v:formatCompactCurrency(AGM.finance.netProfit),c:'text-emerald-500',icon:DollarSign},{l:'Dividend/Unit',v:formatCurrency(6137),c:'text-blue-500',icon:BarChart3}].map(s=>(
            <div key={s.l} className="apex-card p-4 flex items-center gap-3">
              <s.icon className={cn('h-5 w-5',s.c)}/>
              <div><div className={cn('text-lg font-bold',s.c)}>{s.v}</div><div className="text-xs text-muted-foreground">{s.l}</div></div>
            </div>
          ))}
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="apex-card p-5">
            <h3 className="font-semibold mb-4">Membership Summary</h3>
            {[['Total Members',AGM.members.total],['Active',AGM.members.active],['Good Standing',AGM.members.good],['New This Year',AGM.members.new]].map(([k,v])=>(
              <div key={k} className="flex justify-between py-2 border-b last:border-0 text-sm"><span className="text-muted-foreground">{k}</span><span className="font-semibold">{v}</span></div>
            ))}
          </div>
          <div className="apex-card p-5">
            <h3 className="font-semibold mb-4">Financial Summary</h3>
            {[['Total NAV',formatCompactCurrency(AGM.finance.nav)],['Contributions Collected',formatCompactCurrency(AGM.finance.contributions)],['Net Profit',formatCompactCurrency(AGM.finance.netProfit)],['Dividends Distributed',formatCompactCurrency(AGM.finance.dividend)]].map(([k,v])=>(
              <div key={k} className="flex justify-between py-2 border-b last:border-0 text-sm"><span className="text-muted-foreground">{k}</span><span className="font-semibold text-apex-gold">{v}</span></div>
            ))}
          </div>
        </div>
        <div className="apex-card overflow-hidden">
          <div className="p-5 border-b font-semibold">Resolutions Passed — AGM {AGM.year}</div>
          <table className="apex-table">
            <thead><tr><th>#</th><th>Resolution</th><th>Vote</th><th>Result</th></tr></thead>
            <tbody>
              {AGM.resolutions.map(r=>(
                <tr key={r.n}>
                  <td className="font-mono text-sm">{r.n}</td>
                  <td className="text-sm">{r.title}</td>
                  <td className="font-mono text-xs text-muted-foreground">{r.votes}</td>
                  <td><span className={cn('text-xs px-2.5 py-1 rounded-full font-medium',r.result==='PASSED'?'bg-emerald-500/10 text-emerald-500':r.result==='DEFERRED'?'bg-amber-500/10 text-amber-500':'bg-red-500/10 text-red-500')}>{r.result}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}
