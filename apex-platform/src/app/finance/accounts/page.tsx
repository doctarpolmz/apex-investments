'use client';
import { Building2, Plus, RefreshCw, TrendingUp, DollarSign } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageHeader } from '@/components/shared';
import { formatCurrency, formatCompactCurrency, formatDate } from '@/utils/formatters';
import { toast } from 'sonner';

const ACCOUNTS = [
  {id:'1',name:'Stanbic Bank — Main Operations',number:'XXXX-XXXX-4521',bank:'Stanbic Bank Uganda',branch:'Kampala Main',currency:'UGX',balance:14500000,isPrimary:true,lastSync:'2026-05-28',type:'Current'},
  {id:'2',name:'Equity Bank — Investment Reserve',number:'XXXX-XXXX-8823',bank:'Equity Bank Uganda',branch:'Kampala Road',currency:'UGX',balance:7500000,isPrimary:false,lastSync:'2026-05-27',type:'Savings'},
  {id:'3',name:'Centenary Bank — Emergency Fund',number:'XXXX-XXXX-2104',bank:'Centenary Bank',branch:'Nakasero',currency:'UGX',balance:500000,isPrimary:false,lastSync:'2026-05-25',type:'Savings'},
];
const total=ACCOUNTS.reduce((s,a)=>s+a.balance,0);

export default function AccountsPage() {
  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        <PageHeader title="Bank Accounts" subtitle="Syndicate bank accounts and balances" icon={Building2}
          actions={<button onClick={()=>toast.info('New accounts require Chairperson and Treasurer approval')} className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-muted"><Plus className="h-4 w-4"/>Add Account</button>}
        />
        <div className="grid grid-cols-3 gap-4">
          {[{l:'Total Accounts',v:ACCOUNTS.length,c:'text-foreground'},{l:'Total Balance',v:formatCompactCurrency(total),c:'text-apex-gold'},{l:'Primary Account',v:'Stanbic Bank',c:'text-blue-500'}].map(s=>(
            <div key={s.l} className="apex-card p-4 text-center"><div className={cn('text-xl font-bold',s.c)}>{s.v}</div><div className="text-xs text-muted-foreground">{s.l}</div></div>
          ))}
        </div>
        <div className="space-y-4">
          {ACCOUNTS.map(acc=>(
            <div key={acc.id} className={cn('apex-card p-5',acc.isPrimary&&'border-apex-gold/30')}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
                    <Building2 className="h-6 w-6 text-muted-foreground"/>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{acc.name}</h3>
                      {acc.isPrimary&&<span className="text-xs bg-apex-gold/20 text-apex-gold px-2 py-0.5 rounded-full">Primary</span>}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">{acc.bank} · {acc.branch}</div>
                    <div className="font-mono text-xs text-muted-foreground mt-0.5">{acc.number}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-apex-gold">{formatCompactCurrency(acc.balance)}</div>
                  <div className="text-xs text-muted-foreground">{acc.type} · {acc.currency}</div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1 justify-end">
                    <RefreshCw className="h-3 w-3"/>Last sync: {formatDate(acc.lastSync)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="apex-card p-4 flex items-center justify-between border-t">
          <span className="font-semibold">Total Balance (All Accounts)</span>
          <span className="text-2xl font-bold text-apex-gold">{formatCompactCurrency(total)}</span>
        </div>
      </div>
    </AppLayout>
  );
}
