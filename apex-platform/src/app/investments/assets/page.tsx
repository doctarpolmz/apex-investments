'use client';
import { Building2, TrendingUp, ArrowUpRight, Download } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageHeader } from '@/components/shared';
import { formatDate, formatCompactCurrency, formatPercent, investmentCategoryLabel, categoryColor } from '@/utils/formatters';
import { calculateROI } from '@/utils/calculations';

const ASSETS = [
  { id:'1', name:'Uganda Treasury Bonds (2-Year)', cat:'TREASURY_BOND', cost:15000000, value:15750000, date:'2026-01-15', maturity:'2028-01-15', status:'ACTIVE', notes:'Government of Uganda bonds at 14% p.a.' },
  { id:'2', name:'Centenary Bank Fixed Deposit', cat:'FIXED_DEPOSIT', cost:8000000, value:8320000, date:'2026-02-01', maturity:'2027-02-01', status:'ACTIVE', notes:'12-month FD at 16% p.a.' },
  { id:'3', name:'Namugongo Commercial Plot', cat:'REAL_ESTATE_URBAN', cost:7500000, value:8100000, date:'2026-03-20', maturity:null, status:'ACTIVE', notes:'50×100 ft. Registered as Apex Syndicate asset.' },
  { id:'4', name:'Mubende Poultry Farm Partnership', cat:'AGRIBUSINESS', cost:4000000, value:4120000, date:'2026-04-01', maturity:null, status:'ACTIVE', notes:'25% equity stake.' },
  { id:'5', name:'Uganda Treasury Bills (91-day, rolling)', cat:'TREASURY_BILL', cost:2000000, value:2060000, date:'2026-04-15', maturity:'2026-07-15', status:'ACTIVE', notes:'Rolling 91-day T-bills.' },
];

export default function AssetsPage() {
  const total = ASSETS.reduce((s,a)=>s+a.value,0);
  const gain = ASSETS.reduce((s,a)=>s+(a.value-a.cost),0);
  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        <PageHeader title="Asset Register" subtitle="All syndicate assets with current valuations" icon={Building2}
          actions={<button className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-muted"><Download className="h-4 w-4"/>Export Register</button>}
        />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {l:'Total Assets',v:ASSETS.length,c:'text-foreground'},
            {l:'Total Value',v:formatCompactCurrency(total),c:'text-apex-gold'},
            {l:'Total Gain',v:'+'+formatCompactCurrency(gain),c:'text-emerald-500'},
            {l:'Avg ROI',v:formatPercent(ASSETS.reduce((s,a)=>s+calculateROI(a.value,a.cost),0)/ASSETS.length),c:'text-blue-500'},
          ].map(s=>(
            <div key={s.l} className="apex-card p-4 text-center"><div className={cn('text-xl font-bold',s.c)}>{s.v}</div><div className="text-xs text-muted-foreground">{s.l}</div></div>
          ))}
        </div>
        <div className="space-y-3">
          {ASSETS.map(a => {
            const roi = calculateROI(a.value, a.cost);
            const gain = a.value - a.cost;
            return (
              <div key={a.id} className="apex-card p-5">
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-xl flex-shrink-0 flex items-center justify-center" style={{backgroundColor:categoryColor(a.cat)+'20'}}>
                    <Building2 className="h-5 w-5" style={{color:categoryColor(a.cat)}}/>
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-semibold text-sm">{a.name}</h3>
                      <span className="text-xs px-1.5 py-0.5 rounded font-medium" style={{backgroundColor:categoryColor(a.cat)+'20',color:categoryColor(a.cat)}}>{investmentCategoryLabel(a.cat)}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{a.notes}</p>
                    <div className="flex flex-wrap gap-4 mt-2 text-xs text-muted-foreground">
                      <span>Acquired: {formatDate(a.date)}</span>
                      {a.maturity && <span>Matures: {formatDate(a.maturity)}</span>}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0 space-y-1">
                    <div className="text-lg font-bold text-apex-gold">{formatCompactCurrency(a.value)}</div>
                    <div className="text-xs text-muted-foreground">Cost: {formatCompactCurrency(a.cost)}</div>
                    <div className="text-xs text-emerald-500 flex items-center gap-1 justify-end"><ArrowUpRight className="h-3 w-3"/>{formatPercent(roi)} ({formatCompactCurrency(gain)} gain)</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
