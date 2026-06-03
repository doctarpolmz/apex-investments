'use client';
import { useState } from 'react';
import { Users, Download, UserCheck, UserX } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageHeader } from '@/components/shared';
import { exportMembersToExcel } from '@/lib/excel/exporter';
import { toast } from 'sonner';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const MEMBER_TREND = [
  { month: 'Jan', total: 12, active: 12 },
  { month: 'Feb', total: 14, active: 13 },
  { month: 'Mar', total: 16, active: 14 },
  { month: 'Apr', total: 18, active: 16 },
  { month: 'May', total: 20, active: 17 },
];
const COMPLIANCE = [
  { name: 'David Kamya', number: 'AIS-0001', paid: 5, missed: 0, compliance: 100, units: 52 },
  { name: 'Sarah Nakato', number: 'AIS-0002', paid: 5, missed: 0, compliance: 100, units: 45 },
  { name: 'Robert Ssemakula', number: 'AIS-0003', paid: 5, missed: 0, compliance: 100, units: 48 },
  { name: 'Grace Achieng', number: 'AIS-0004', paid: 4, missed: 1, compliance: 80, units: 38 },
  { name: 'Michael Okello', number: 'AIS-0005', paid: 4, missed: 1, compliance: 80, units: 35 },
];
const STATUS_DATA = [{ name: 'Active', value: 17, color: '#10B981' }, { name: 'Probationary', value: 3, color: '#3B82F6' }];

export default function MemberReportsPage() {
  const [tab, setTab] = useState('compliance');
  return (
    <AppLayout>
      <div className="space-y-6 pb-6">
        <PageHeader title="Member Reports" subtitle="Membership analytics, compliance, and participation" icon={Users}
          actions={<button onClick={() => { exportMembersToExcel([]); toast.success('Exported'); }} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-apex-gold text-apex-navy font-semibold text-sm hover:bg-apex-gold-light"><Download className="h-4 w-4" /> Export</button>}
        />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[{l:'Total',v:20,c:'text-foreground'},{l:'Active',v:17,c:'text-emerald-500'},{l:'Good Standing',v:15,c:'text-apex-gold'},{l:'Avg Compliance',v:'91%',c:'text-blue-500'}].map(s=>(
            <div key={s.l} className="apex-card p-4 text-center"><div className={cn('text-2xl font-bold',s.c)}>{s.v}</div><div className="text-xs text-muted-foreground">{s.l}</div></div>
          ))}
        </div>
        <div className="flex gap-2">
          {['compliance','trend','distribution'].map(t=>(
            <button key={t} onClick={()=>setTab(t)} className={cn('px-4 py-2 rounded-lg text-sm font-medium border capitalize transition-colors',tab===t?'bg-apex-gold text-apex-navy border-apex-gold':'hover:bg-muted')}>{t}</button>
          ))}
        </div>
        {tab === 'compliance' && (
          <div className="apex-card overflow-hidden">
            <div className="p-5 border-b font-semibold">Contribution Compliance YTD 2026</div>
            <table className="apex-table">
              <thead><tr><th>Member</th><th>Paid</th><th>Missed</th><th>Compliance</th><th>Units</th></tr></thead>
              <tbody>
                {COMPLIANCE.map(m=>(
                  <tr key={m.number}>
                    <td><div className="font-medium text-sm">{m.name}</div><div className="text-xs font-mono text-muted-foreground">{m.number}</div></td>
                    <td className="text-emerald-500">{m.paid}/5</td>
                    <td className="text-red-500">{m.missed}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 rounded-full bg-muted overflow-hidden">
                          <div className={cn('h-full rounded-full',m.compliance===100?'bg-emerald-500':'bg-amber-500')} style={{width:m.compliance+'%'}}/>
                        </div>
                        <span className="text-sm">{m.compliance}%</span>
                      </div>
                    </td>
                    <td>{m.units}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {tab === 'trend' && (
          <div className="apex-card p-5">
            <h3 className="font-semibold mb-4">Membership Growth Trend</h3>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={MEMBER_TREND}>
                <CartesianGrid strokeDasharray="3 3" className="text-border" stroke="currentColor"/>
                <XAxis dataKey="month" tick={{fontSize:11}}/>
                <YAxis tick={{fontSize:11}}/>
                <Tooltip/>
                <Line type="monotone" dataKey="total" name="Total" stroke="#C9A84C" strokeWidth={2}/>
                <Line type="monotone" dataKey="active" name="Active" stroke="#10B981" strokeWidth={2}/>
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
        {tab === 'distribution' && (
          <div className="apex-card p-5">
            <h3 className="font-semibold mb-4">Status Distribution</h3>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={STATUS_DATA} dataKey="value" cx="50%" cy="50%" outerRadius={100} label={({name,value})=>`${name}: ${value}`}>
                  {STATUS_DATA.map((e,i)=><Cell key={i} fill={e.color}/>)}
                </Pie>
                <Tooltip/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
