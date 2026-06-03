'use client';
import { useState } from 'react';
import { Activity, Filter, Download, User, DollarSign, Vote, TrendingUp, Shield, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageHeader } from '@/components/shared';
import { formatDateTime } from '@/utils/formatters';

const MODULE_ICONS:Record<string,React.ElementType>={AUTH:Shield,MEMBER:User,FINANCE:DollarSign,ELECTION:Vote,INVESTMENT:TrendingUp,DOCUMENT:FileText,COMPLIANCE:Shield,SYSTEM:Activity};
const MODULE_COLORS:Record<string,string>={AUTH:'text-blue-500',MEMBER:'text-purple-500',FINANCE:'text-emerald-500',ELECTION:'text-apex-gold',INVESTMENT:'text-cyan-500',DOCUMENT:'text-slate-400',COMPLIANCE:'text-red-500',SYSTEM:'text-gray-400'};
const ACTION_COLORS:Record<string,string>={LOGIN:'bg-blue-500/10 text-blue-500',CREATE:'bg-emerald-500/10 text-emerald-500',UPDATE:'bg-amber-500/10 text-amber-500',DELETE:'bg-red-500/10 text-red-500',APPROVE:'bg-purple-500/10 text-purple-500',EXPORT:'bg-gray-500/10 text-gray-400',VIEW:'bg-muted text-muted-foreground'};

const ACTIVITY = [
  {id:'1',user:'chairperson@apex.ug',action:'APPROVE',module:'INVESTMENT',desc:'Approved investment proposal AIS-INV-003 — Kyebando Residential Complex',ts:'2026-05-28T09:15:00Z',ip:'196.200.1.45'},
  {id:'2',user:'treasurer@apex.ug',action:'CREATE',module:'FINANCE',desc:'Recorded contribution UGX 100,000 for David Kamya (May 2026)',ts:'2026-05-28T08:45:00Z',ip:'196.200.1.88'},
  {id:'3',user:'chairperson@apex.ug',action:'UPDATE',module:'MEMBER',desc:'Updated member status AIS-0004 to Active (probation complete)',ts:'2026-05-27T16:30:00Z',ip:'196.200.1.45'},
  {id:'4',user:'member@apex.ug',action:'VIEW',module:'ELECTION',desc:'Viewed election 2026 Executive Committee Election',ts:'2026-05-27T14:00:00Z',ip:'196.200.2.10'},
  {id:'5',user:'auditor@apex.ug',action:'EXPORT',module:'FINANCE',desc:'Exported contribution records for audit review',ts:'2026-05-27T11:15:00Z',ip:'196.200.1.22'},
  {id:'6',user:'treasurer@apex.ug',action:'CREATE',module:'FINANCE',desc:'Penalty applied to AIS-0005 — missed April meeting',ts:'2026-05-26T15:00:00Z',ip:'196.200.1.88'},
  {id:'7',user:'chairperson@apex.ug',action:'LOGIN',module:'AUTH',desc:'Successful login with MFA verification',ts:'2026-05-26T08:00:00Z',ip:'196.200.1.45'},
  {id:'8',user:'secretary@apex.ug',action:'CREATE',module:'DOCUMENT',desc:'Uploaded April 2026 meeting minutes',ts:'2026-05-25T12:00:00Z',ip:'196.200.1.55'},
];

export default function ActivityPage() {
  const [module, setModule] = useState('');
  const [action, setAction] = useState('');
  const filtered = ACTIVITY.filter(a=>(!module||a.module===module)&&(!action||a.action===action));
  const modules=[...new Set(ACTIVITY.map(a=>a.module))];
  const actions=[...new Set(ACTIVITY.map(a=>a.action))];

  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        <PageHeader title="Activity Monitor" subtitle="Real-time user activity and system event tracking" icon={Activity}
          actions={<button className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-muted"><Download className="h-4 w-4"/>Export</button>}
        />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[{l:'Events Today',v:ACTIVITY.filter(a=>a.ts.startsWith('2026-05-28')).length,c:'text-apex-gold'},{l:'Unique Users',v:new Set(ACTIVITY.map(a=>a.user)).size,c:'text-foreground'},{l:'Modules Active',v:new Set(ACTIVITY.map(a=>a.module)).size,c:'text-blue-500'},{l:'High-Risk Actions',v:ACTIVITY.filter(a=>['DELETE','APPROVE'].includes(a.action)).length,c:'text-red-500'}].map(s=>(
            <div key={s.l} className="apex-card p-4 text-center"><div className={cn('text-2xl font-bold',s.c)}>{s.v}</div><div className="text-xs text-muted-foreground">{s.l}</div></div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <select value={module} onChange={e=>setModule(e.target.value)} className="px-3 py-2 rounded-lg border bg-background text-sm">
            <option value="">All Modules</option>{modules.map(m=><option key={m}>{m}</option>)}
          </select>
          <select value={action} onChange={e=>setAction(e.target.value)} className="px-3 py-2 rounded-lg border bg-background text-sm">
            <option value="">All Actions</option>{actions.map(a=><option key={a}>{a}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          {filtered.map(item=>{
            const Icon=MODULE_ICONS[item.module]??Activity;
            return (
              <div key={item.id} className="apex-card p-4 flex items-start gap-4">
                <div className={cn('h-9 w-9 rounded-lg flex items-center justify-center flex-shrink-0 bg-muted')}>
                  <Icon className={cn('h-4 w-4',MODULE_COLORS[item.module]??'text-muted-foreground')}/>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-0.5">
                    <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium',ACTION_COLORS[item.action]??'bg-muted')}>{item.action}</span>
                    <span className={cn('text-xs font-medium',MODULE_COLORS[item.module]??'text-muted-foreground')}>{item.module}</span>
                    <span className="text-xs text-muted-foreground">·</span>
                    <span className="text-xs text-muted-foreground">{item.user}</span>
                  </div>
                  <p className="text-sm">{item.desc}</p>
                  <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
                    <span>{formatDateTime(item.ts)}</span>
                    <span>IP: {item.ip}</span>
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
