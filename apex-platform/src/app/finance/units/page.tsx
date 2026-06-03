'use client';
import { Layers, Download, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency, formatCompactCurrency } from '@/utils/formatters';
import { calculateOwnershipPercent, isExposureCapped, MAX_UNIT_EXPOSURE } from '@/utils/calculations';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const UNIT_VALUE = 100000;
const TOTAL_UNITS = 365;

const MOCK_UNITS = [
  { memberNumber: 'AIS-0001', memberName: 'David Kamya', units: 52, acquisitionDate: '2026-01-15', status: 'ACTIVE' },
  { memberNumber: 'AIS-0002', memberName: 'Sarah Nakato', units: 45, acquisitionDate: '2026-01-15', status: 'ACTIVE' },
  { memberNumber: 'AIS-0003', memberName: 'Robert Ssemakula', units: 48, acquisitionDate: '2026-01-15', status: 'ACTIVE' },
  { memberNumber: 'AIS-0004', memberName: 'Grace Achieng', units: 38, acquisitionDate: '2026-01-15', status: 'ACTIVE' },
  { memberNumber: 'AIS-0005', memberName: 'Michael Okello', units: 35, acquisitionDate: '2026-02-01', status: 'ACTIVE' },
  { memberNumber: 'AIS-0006', memberName: 'Patience Kyomugisha', units: 30, acquisitionDate: '2026-02-01', status: 'ACTIVE' },
  { memberNumber: 'AIS-0007', memberName: 'James Lutaaya', units: 28, acquisitionDate: '2026-02-15', status: 'ACTIVE' },
  { memberNumber: 'AIS-0008', memberName: 'Florence Atim', units: 22, acquisitionDate: '2026-03-01', status: 'ACTIVE' },
  { memberNumber: 'AIS-0009', memberName: 'Hassan Kirya', units: 18, acquisitionDate: '2026-03-01', status: 'ACTIVE' },
  { memberNumber: 'AIS-0010', memberName: 'Betty Namukasa', units: 15, acquisitionDate: '2026-03-15', status: 'ACTIVE' },
  { memberNumber: 'AIS-0011', memberName: 'Samuel Rwabwogo', units: 12, acquisitionDate: '2026-04-01', status: 'ACTIVE' },
  { memberNumber: 'AIS-0012', memberName: 'Martha Auma', units: 9, acquisitionDate: '2026-04-01', status: 'ACTIVE' },
  { memberNumber: 'AIS-0013', memberName: 'Peter Ssali', units: 7, acquisitionDate: '2026-04-15', status: 'ACTIVE' },
  { memberNumber: 'AIS-0014', memberName: 'Diana Nakanwagi', units: 5, acquisitionDate: '2026-05-01', status: 'PROBATIONARY' },
  { memberNumber: 'AIS-0015', memberName: 'Joseph Muwanga', units: 1, acquisitionDate: '2026-05-15', status: 'PROBATIONARY' },
];

const computed = MOCK_UNITS.map(m => {
  const pct = calculateOwnershipPercent(m.units, TOTAL_UNITS);
  const capped = isExposureCapped(m.units, TOTAL_UNITS);
  return { ...m, pct, value: m.units * UNIT_VALUE, capped };
}).sort((a, b) => b.units - a.units);

const chartData = computed.slice(0, 10).map(m => ({
  name: m.memberName.split(' ')[0],
  units: m.units,
  pct: m.pct,
}));

export default function UnitLedgerPage() {
  const maxAllowed = Math.floor(TOTAL_UNITS * MAX_UNIT_EXPOSURE);
  const capped = computed.filter(m => m.capped);

  return (
    <div className="space-y-6 pb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Layers className="h-6 w-6 text-apex-gold" /> Unit Ledger
          </h1>
          <p className="text-muted-foreground text-sm">Member unit holdings, ownership percentages, and exposure monitoring</p>
        </div>
        <button className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm hover:bg-muted w-fit">
          <Download className="h-4 w-4" /> Export Ledger
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Units Issued', value: TOTAL_UNITS, color: 'text-foreground' },
          { label: 'Unit Value', value: formatCurrency(UNIT_VALUE), color: 'text-apex-gold' },
          { label: 'Total Unitised NAV', value: formatCompactCurrency(TOTAL_UNITS * UNIT_VALUE), color: 'text-emerald-500' },
          { label: 'Max per Member', value: `${maxAllowed} units (20%)`, color: 'text-blue-500' },
        ].map(s => (
          <div key={s.label} className="apex-card p-4 text-center">
            <div className={cn('text-xl font-bold', s.color)}>{s.value}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {capped.length > 0 && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30">
          <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0" />
          <div className="text-sm">
            <span className="font-semibold text-red-500">{capped.length} member(s) exceed the 20% exposure cap.</span>
            <span className="text-muted-foreground ml-2">Review and take corrective action.</span>
          </div>
        </div>
      )}

      {/* Chart */}
      <div className="apex-card p-5">
        <h3 className="font-semibold mb-4">Top 10 Unit Holders</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} barSize={20}>
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v: number, name) => name === 'pct' ? `${v.toFixed(1)}%` : v} />
            <Bar dataKey="units" radius={[3, 3, 0, 0]}>
              {chartData.map((entry, i) => (
                <Cell key={i} fill={entry.pct > 20 ? '#EF4444' : entry.pct > 15 ? '#F59E0B' : '#C9A84C'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Ledger table */}
      <div className="apex-card overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between">
          <h3 className="font-semibold">Full Unit Register</h3>
          <span className="text-xs text-muted-foreground">Max exposure: {MAX_UNIT_EXPOSURE * 100}% per member</span>
        </div>
        <div className="overflow-x-auto">
          <table className="apex-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Member</th>
                <th>Units</th>
                <th>Ownership %</th>
                <th>Current Value</th>
                <th className="hidden md:table-cell">Acquisition Date</th>
                <th>Exposure</th>
              </tr>
            </thead>
            <tbody>
              {computed.map((m, i) => (
                <tr key={m.memberNumber}>
                  <td className="text-muted-foreground text-sm">{i + 1}</td>
                  <td>
                    <div className="font-medium text-sm">{m.memberName}</div>
                    <div className="text-xs font-mono text-muted-foreground">{m.memberNumber}</div>
                  </td>
                  <td className="font-semibold">{m.units}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden max-w-[60px]">
                        <div className={cn('h-full rounded-full', m.capped ? 'bg-red-500' : m.pct > 15 ? 'bg-amber-500' : 'bg-apex-gold')}
                          style={{ width: `${Math.min(100, (m.pct / 20) * 100)}%` }} />
                      </div>
                      <span className="text-sm">{m.pct.toFixed(2)}%</span>
                    </div>
                  </td>
                  <td className="font-medium text-apex-gold">{formatCompactCurrency(m.value)}</td>
                  <td className="hidden md:table-cell text-sm text-muted-foreground">{m.acquisitionDate}</td>
                  <td>
                    {m.capped ? (
                      <span className="flex items-center gap-1 text-xs text-red-500 font-medium">
                        <AlertTriangle className="h-3.5 w-3.5" /> Over Cap
                      </span>
                    ) : m.pct > 15 ? (
                      <span className="text-xs text-amber-500 font-medium">Near Cap</span>
                    ) : (
                      <span className="text-xs text-emerald-500">OK</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 bg-muted/30">
                <td colSpan={2} className="p-4 font-bold">TOTALS</td>
                <td className="p-4 font-bold">{TOTAL_UNITS}</td>
                <td className="p-4 font-bold">100%</td>
                <td className="p-4 font-bold text-apex-gold">{formatCompactCurrency(TOTAL_UNITS * UNIT_VALUE)}</td>
                <td colSpan={2} />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
