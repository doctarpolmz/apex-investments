import * as XLSX from 'xlsx';
import type { Member, Contribution, NavRecord } from '@/types';
import { formatDate, formatCurrency, memberStatusLabel, investmentCategoryLabel } from '@/utils/formatters';

function createWorkbook() {
  return XLSX.utils.book_new();
}

function autoWidths(ws: XLSX.WorkSheet, data: unknown[][]): void {
  const colWidths = (data[0] as unknown[]).map((_, ci) => ({
    wch: Math.max(...data.map(row => String((row as unknown[])[ci] ?? '').length), 10),
  }));
  ws['!cols'] = colWidths;
}

// ── Members Export ────────────────────────────────────────────
export function exportMembersToExcel(members: Member[]): void {
  const wb = createWorkbook();

  const headers = [
    'Member Number', 'Full Name', 'Email', 'Phone', 'WhatsApp',
    'Status', 'Category', 'Join Date', 'Probation End',
    'Good Standing', 'Voting Rights', 'Can Hold Office',
    'NIN', 'TIN', 'Occupation', 'Employer', 'District', 'Address',
    'Total Units', 'Total Contributed', 'Outstanding Penalties',
  ];

  const rows = members.map(m => [
    m.memberNumber, m.fullName, m.email, m.phone ?? '', m.whatsapp ?? '',
    memberStatusLabel(m.status), m.memberCategory,
    formatDate(m.joinDate), m.probationEndDate ? formatDate(m.probationEndDate) : '',
    m.goodStanding ? 'Yes' : 'No',
    m.votingRightsActive ? 'Yes' : 'No',
    m.canHoldOffice ? 'Yes' : 'No',
    m.nin ?? '', m.tin ?? '', m.occupation ?? '', m.employer ?? '',
    m.district ?? '', m.address ?? '',
    m.totalUnits ?? 0, m.totalContributed ?? 0, m.outstandingPenalties ?? 0,
  ]);

  const data = [headers, ...rows];
  const ws = XLSX.utils.aoa_to_sheet(data);
  autoWidths(ws, data);

  // Header row style
  ws['!rows'] = [{ hpx: 20 }];
  XLSX.utils.book_append_sheet(wb, ws, 'Members');

  // Summary sheet
  const summaryData = [
    ['APEX INVESTMENT SYNDICATE — MEMBER REGISTER'],
    ['Generated:', new Date().toLocaleDateString('en-UG')],
    [],
    ['Summary Statistics'],
    ['Total Members', members.length],
    ['Active Members', members.filter(m => m.status === 'ACTIVE').length],
    ['Probationary', members.filter(m => m.status === 'PROBATIONARY').length],
    ['Suspended', members.filter(m => m.status === 'SUSPENDED').length],
    ['Good Standing', members.filter(m => m.goodStanding).length],
    ['Total Units Issued', members.reduce((s, m) => s + (m.totalUnits ?? 0), 0)],
  ];
  const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
  summaryWs['!cols'] = [{ wch: 30 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary');

  XLSX.writeFile(wb, `apex-members-${new Date().toISOString().split('T')[0]}.xlsx`);
}

// ── Contributions Export ──────────────────────────────────────
export function exportContributionsToExcel(contributions: Contribution[], period?: string): void {
  const wb = createWorkbook();

  const headers = [
    'Date', 'Member Name', 'Member ID', 'Type', 'Period',
    'Amount (UGX)', 'Status', 'Payment Method', 'Reference',
    'Units Allocated', 'Unit Value at Time', 'Verified At',
  ];

  const rows = contributions.map(c => [
    formatDate(c.paymentDate ?? c.createdAt),
    c.memberName ?? '', c.memberId, c.type.replace(/_/g, ' '),
    c.period ?? '', c.amount, c.status,
    c.paymentMethod ?? '', c.reference ?? '',
    c.unitsAllocated ?? 0, c.unitValueAtTime ?? 0,
    c.verifiedAt ? formatDate(c.verifiedAt) : '',
  ]);

  const data = [headers, ...rows];
  const ws = XLSX.utils.aoa_to_sheet(data);
  autoWidths(ws, data);
  XLSX.utils.book_append_sheet(wb, ws, 'Contributions');

  // Totals
  const confirmed = contributions.filter(c => c.status === 'CONFIRMED');
  const totalsData = [
    ['Summary'],
    ['Period', period ?? 'All'],
    ['Total Records', contributions.length],
    ['Confirmed', confirmed.length],
    ['Pending', contributions.filter(c => c.status === 'PENDING').length],
    ['Total Amount (Confirmed)', confirmed.reduce((s, c) => s + c.amount, 0)],
    ['Total Units Allocated', confirmed.reduce((s, c) => s + (c.unitsAllocated ?? 0), 0)],
  ];
  const totalsWs = XLSX.utils.aoa_to_sheet(totalsData);
  XLSX.utils.book_append_sheet(wb, totalsWs, 'Totals');

  const filename = period
    ? `apex-contributions-${period}.xlsx`
    : `apex-contributions-all.xlsx`;
  XLSX.writeFile(wb, filename);
}

// ── NAV Report Excel ──────────────────────────────────────────
export function exportNAVToExcel(navRecords: NavRecord[]): void {
  const wb = createWorkbook();

  const headers = [
    'Quarter', 'Record Date', 'Bank Balance (UGX)',
    'Sovereign Bonds (UGX)', 'Property Value (UGX)',
    'Other Assets (UGX)', 'Total Liabilities (UGX)',
    'Total NAV (UGX)', 'Total Units Issued', 'Unit Value (UGX)',
    'Calculated By',
  ];

  const rows = navRecords.map(n => [
    n.quarter, formatDate(n.recordDate),
    n.totalBankBalance, n.sovereignBondValue,
    n.propertyValue, n.otherAssetValue ?? 0,
    n.totalLiabilities, n.totalNav,
    n.totalUnitsIssued, n.unitValue,
    n.calculatedBy ?? '',
  ]);

  const data = [headers, ...rows];
  const ws = XLSX.utils.aoa_to_sheet(data);
  autoWidths(ws, data);
  XLSX.utils.book_append_sheet(wb, ws, 'NAV Records');

  XLSX.writeFile(wb, `apex-nav-records.xlsx`);
}

// ── Dividend Report Excel ─────────────────────────────────────
export function exportDividendReportToExcel(data: {
  financialYear: number;
  payments: Array<{
    memberName: string; memberNumber: string; units: number;
    amount: number; status: string; paidAt?: string;
  }>;
}): void {
  const wb = createWorkbook();

  const headers = [
    'Member Number', 'Member Name', 'Units Held',
    'Dividend Amount (UGX)', 'Status', 'Payment Date',
  ];

  const rows = data.payments.map(p => [
    p.memberNumber, p.memberName, p.units,
    p.amount, p.status, p.paidAt ? formatDate(p.paidAt) : 'Pending',
  ]);

  const sheetData = [headers, ...rows];
  const ws = XLSX.utils.aoa_to_sheet(sheetData);
  autoWidths(ws, sheetData);
  XLSX.utils.book_append_sheet(wb, ws, `FY${data.financialYear} Dividends`);

  XLSX.writeFile(wb, `apex-dividends-FY${data.financialYear}.xlsx`);
}

// ── Audit Pack ────────────────────────────────────────────────
export function exportAuditPackToExcel(auditData: {
  transactions: Array<Record<string, unknown>>;
  members: Member[];
  contributions: Contribution[];
  navRecords: NavRecord[];
}): void {
  const wb = createWorkbook();

  // Transactions sheet
  if (auditData.transactions.length) {
    const txHeaders = Object.keys(auditData.transactions[0]);
    const txRows = auditData.transactions.map(t => txHeaders.map(k => t[k]));
    const txWs = XLSX.utils.aoa_to_sheet([txHeaders, ...txRows]);
    XLSX.utils.book_append_sheet(wb, txWs, 'Transactions');
  }

  // Members summary
  const mData = [
    ['Member Number', 'Full Name', 'Status', 'Units', 'Total Contributed'],
    ...auditData.members.map(m => [m.memberNumber, m.fullName, m.status, m.totalUnits ?? 0, m.totalContributed ?? 0]),
  ];
  const mWs = XLSX.utils.aoa_to_sheet(mData);
  XLSX.utils.book_append_sheet(wb, mWs, 'Members');

  // Contributions
  const cData = [
    ['Date', 'Member', 'Type', 'Amount', 'Status'],
    ...auditData.contributions.map(c => [
      formatDate(c.createdAt), c.memberName ?? c.memberId, c.type, c.amount, c.status,
    ]),
  ];
  const cWs = XLSX.utils.aoa_to_sheet(cData);
  XLSX.utils.book_append_sheet(wb, cWs, 'Contributions');

  // NAV
  const nData = [
    ['Quarter', 'Date', 'Total NAV', 'Units Issued', 'Unit Value'],
    ...auditData.navRecords.map(n => [n.quarter, formatDate(n.recordDate), n.totalNav, n.totalUnitsIssued, n.unitValue]),
  ];
  const nWs = XLSX.utils.aoa_to_sheet(nData);
  XLSX.utils.book_append_sheet(wb, nWs, 'NAV Records');

  XLSX.writeFile(wb, `apex-audit-pack-${new Date().toISOString().split('T')[0]}.xlsx`);
}

// ── Member Template for Import ────────────────────────────────
export function downloadMemberImportTemplate(): void {
  const wb = createWorkbook();
  const headers = [
    'fullName*', 'email*', 'phone*', 'whatsapp', 'nin', 'passportNumber',
    'tin', 'occupation', 'employer', 'address', 'district', 'lc1Area',
    'memberCategory', 'sponsorMemberNumber',
  ];
  const example = [
    'John Doe', 'john@example.com', '+256700000000', '+256700000000',
    'CM9XXXXXXXXXXXXXXXXX', '', '1000000000', 'Engineer', 'Stanbic Bank',
    '123 Kampala Road', 'Kampala', 'Nakawa', 'ACTIVE', 'AIS-0001',
  ];
  const notes = [
    '* Required fields', '', '', '', 'National ID Number', 'If no NIN',
    'Tax ID', '', '', '', '', '', 'ACTIVE/FOUNDING/HONORARY', 'Optional',
  ];

  const data = [
    ['APEX INVESTMENT SYNDICATE — MEMBER IMPORT TEMPLATE'],
    ['Instructions: Fill in member details. Fields marked * are required. Do not modify column headers.'],
    [],
    headers,
    example,
    notes,
  ];

  const ws = XLSX.utils.aoa_to_sheet(data);
  ws['!cols'] = headers.map(() => ({ wch: 20 }));
  ws['!rows'] = [{}, {}, {}, { hpx: 18 }];

  XLSX.utils.book_append_sheet(wb, ws, 'Member Import');
  XLSX.writeFile(wb, 'apex-member-import-template.xlsx');
}
