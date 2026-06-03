'use client';
import { useState } from 'react';
import { DollarSign, Download, Search, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageHeader, StatusBadge } from '@/components/shared';
import { formatDate, formatCurrency } from '@/utils/formatters';

const TXS = [
  {id:'1',ref:'TXN-2026-0041',desc:'Monthly contribution — David Kamya (May 2026)',amount:100000,dir:'CREDIT',type:'CONTRIBUTION',date:'2026-05-02',status:'CONFIRMED',by:'Treasurer'},
  {id:'2',ref:'TXN-2026-0040',desc:'Monthly contribution — Sarah Nakato (May 2026)',amount:100000,dir:'CREDIT',type:'CONTRIBUTION',date:'2026-05-03',status:'CONFIRMED',by:'Treasurer'},
  {id:'3',ref:'TXN-2026-0039',desc:'Admin expenses — Q1 operations',amount:85000,dir:'DEBIT',type:'EXPENSE',date:'2026-05-12',status:'CONFIRMED',by:'Chairperson'},
  {id:'4',ref:'TXN-2026-0038',desc:'Treasury bill purchase',amount:2000000,dir:'DEBIT',type:'INVESTMENT_OUTFLOW',date:'2026-04-15',status:'CONFIRMED',by:'Chairperson+Treasurer'},
  {id:'5',ref:'TXN-2026-0037',desc:'Treasury bond interest Q1',amount:525000,dir:'CREDIT',type:'INVESTMENT_RETURN',date:'2026-04-05',status:'CONFIRMED',by:'System'},
  {id:'6',ref:'TXN-2026-0036',desc:'Meeting room hire — April MGM',amount:120000,dir:'DEBIT',type:'EXPENSE',date:'2026-04-26',status:'CONFIRMED',by:'Secretary'},
  {id:'7',ref:'TXN-2026-0035',desc:'Penalty payment — Grace Achieng',amount:10000,dir:'CREDIT',type:'PENALTY',date:'2026-04-10',status:'CONFIRMED',by:'Treasurer'},
];
const TYPE_COLORS:Record<string,string>={CONTRIBUTION:'text-emerald-500',INVESTMENT_RETURN:'text-blue-500',EXPENSE:'text-red-500',INVESTMENT_OUTFLOW:'text-amber-500',PENALTY:'text-orange-500'};

export default function TransactionsPage() {
  const [search,setSearch]=useState('');
  const [dirFilter,setDirFilter]=useState('');
  const filtered=TXS.filter(t=>(!search||t.desc.toLowerCase().includes(search.toLowerCase())||t.ref.includes(search))&&(!dirFilter||t.dir===dirFilter));
  const totalIn=TXS.filter(t=>t.dir==='CREDIT'&&t.status==='CONFIRMED').reduce((s,t)=>s+t.amount,0);
  const totalOut=TXS.filter(t=>t.dir==='DEBIT'&&t.status==='CONFIRMED').reduce((s,t)=>s+t.amount,0);
  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        <PageHeader title="Transactions" subtitle="Full transaction ledger for all accounts" icon={DollarSign} actions={<button className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-muted"><Download className="h-4 w-4"/>Export</button>}/>
        <div className="grid grid-cols-3 gap-4">
          {[{l:'Total In',v:formatCurrency(totalIn),c:'text-emerald-500'},{l:'Total Out',v:formatCurrency(totalOut),c:'text-red-500'},{l:'Net',v:formatCurrency(totalIn-totalOut),c:'text-apex-gold'}].map(s=>(
            <div key={s.l} className="apex-card p-4 text-center"><div className={cn('text-xl font-bold',s.c)}>{s.v}</div><div className="text-xs text-muted-foreground">{s.l}</div></div>
          ))}
        </div>
        <div className="flex gap-3">
          <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search transactions..." className="w-full pl-9 pr-4 py-2 rounded-lg border bg-transparent text-sm focus:outline-none focus:ring-1 focus:ring-ring"/></div>
          <select value={dirFilter} onChange={e=>setDirFilter(e.target.value)} className="px-3 py-2 rounded-lg border bg-background text-sm">
            <option value="">All</option><option value="CREDIT">Credits</option><option value="DEBIT">Debits</option>
          </select>
        </div>
        <div className="apex-card overflow-hidden">
          <table className="apex-table">
            <thead><tr><th>Reference</th><th>Description</th><th>Type</th><th>Amount</th><th>Dir.</th><th className="hidden md:table-cell">Date</th><th className="hidden md:table-cell">Approved By</th><th>Status</th></tr></thead>
            <tbody>
              {filtered.map(t=>(
                <tr key={t.id}>
                  <td className="font-mono text-xs">{t.ref}</td>
                  <td className="text-sm max-w-xs"><div className="line-clamp-1">{t.desc}</div></td>
                  <td><span className={cn('text-xs font-medium',TYPE_COLORS[t.type])}>{t.type.replace(/_/g,' ')}</span></td>
                  <td className="font-semibold">{formatCurrency(t.amount)}</td>
                  <td>{t.dir==='CREDIT'?<ArrowUpRight className="h-4 w-4 text-emerald-500"/>:<ArrowDownRight className="h-4 w-4 text-red-500"/>}</td>
                  <td className="hidden md:table-cell text-sm text-muted-foreground">{formatDate(t.date)}</td>
                  <td className="hidden md:table-cell text-xs text-muted-foreground">{t.by}</td>
                  <td><StatusBadge status={t.status} size="xs"/></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}
