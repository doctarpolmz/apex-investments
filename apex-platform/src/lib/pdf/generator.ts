import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDate, formatCurrency, formatDateTime } from '@/utils/formatters';
import type { Member, Contribution, NavRecord } from '@/types';

const APEX_GOLD = [201, 168, 76] as [number, number, number];
const APEX_NAVY = [10, 22, 40] as [number, number, number];
const GRAY = [100, 100, 100] as [number, number, number];

function addHeader(doc: jsPDF, title: string, subtitle?: string) {
  // Navy header bar
  doc.setFillColor(...APEX_NAVY);
  doc.rect(0, 0, 210, 28, 'F');

  // Gold accent bar
  doc.setFillColor(...APEX_GOLD);
  doc.rect(0, 28, 210, 2, 'F');

  // Logo placeholder
  doc.setFillColor(...APEX_GOLD);
  doc.roundedRect(12, 6, 16, 16, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('A', 20, 17, { align: 'center' });

  // Title
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('APEX INVESTMENT SYNDICATE', 35, 11);

  doc.setTextColor(201, 168, 76);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(title.toUpperCase(), 35, 18);

  if (subtitle) {
    doc.setTextColor(200, 200, 200);
    doc.setFontSize(8);
    doc.text(subtitle, 35, 24);
  }

  // Date stamp top right
  doc.setTextColor(200, 200, 200);
  doc.setFontSize(7.5);
  doc.text(`Generated: ${formatDateTime(new Date().toISOString())}`, 198, 11, { align: 'right' });

  return 36; // return Y position after header
}

function addFooter(doc: jsPDF, pageNum: number, totalPages: number) {
  const pageH = doc.internal.pageSize.height;
  doc.setFillColor(...APEX_NAVY);
  doc.rect(0, pageH - 12, 210, 12, 'F');
  doc.setTextColor(200, 200, 200);
  doc.setFontSize(7);
  doc.text('APEX INVESTMENT SYNDICATE PLATFORM — CONFIDENTIAL', 14, pageH - 4);
  doc.text(`Page ${pageNum} of ${totalPages}`, 196, pageH - 4, { align: 'right' });
}

// ── Member Statement ──────────────────────────────────────────
export function generateMemberStatement(member: Member, contributions: Contribution[]): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const totalPages = 1;

  let y = addHeader(doc, 'Member Statement', `Member: ${member.memberNumber}`);

  // Member details section
  y += 6;
  doc.setFillColor(240, 240, 245);
  doc.roundedRect(12, y, 186, 32, 2, 2, 'F');

  const memberFields = [
    ['Full Name', member.fullName],
    ['Member Number', member.memberNumber],
    ['Email', member.email],
    ['Status', member.status],
    ['Joined', formatDate(member.joinDate)],
    ['Category', member.memberCategory],
    ['Good Standing', member.goodStanding ? 'Yes' : 'No'],
    ['Total Units', member.totalUnits?.toString() ?? '0'],
  ];

  let col1X = 16, col2X = 60, col3X = 110, col4X = 160;
  let fieldY = y + 7;

  memberFields.forEach((field, i) => {
    const isRight = i >= 4;
    const xLabel = isRight ? col3X : col1X;
    const xValue = isRight ? col4X : col2X;
    const rowY = fieldY + (i % 4) * 7;

    doc.setFontSize(7.5);
    doc.setTextColor(...GRAY);
    doc.setFont('helvetica', 'normal');
    doc.text(field[0] + ':', xLabel, rowY);

    doc.setTextColor(30, 30, 30);
    doc.setFont('helvetica', 'bold');
    doc.text(field[1], xValue, rowY);
  });

  y += 40;

  // Contributions table
  doc.setFontSize(10);
  doc.setTextColor(...APEX_NAVY);
  doc.setFont('helvetica', 'bold');
  doc.text('Contribution History', 14, y);
  y += 4;

  const rows = contributions.map(c => [
    formatDate(c.paymentDate ?? c.createdAt),
    c.type.replace(/_/g, ' '),
    c.period ?? '—',
    formatCurrency(c.amount),
    c.status,
    c.paymentMethod ?? '—',
  ]);

  autoTable(doc, {
    startY: y,
    head: [['Date', 'Type', 'Period', 'Amount', 'Status', 'Method']],
    body: rows,
    theme: 'striped',
    headStyles: { fillColor: APEX_NAVY, textColor: 255, fontStyle: 'bold', fontSize: 8 },
    alternateRowStyles: { fillColor: [248, 248, 252] },
    styles: { fontSize: 8, cellPadding: 3 },
    columnStyles: {
      0: { cellWidth: 28 },
      1: { cellWidth: 35 },
      2: { cellWidth: 25 },
      3: { cellWidth: 32, halign: 'right' },
      4: { cellWidth: 25 },
      5: { cellWidth: 25 },
    },
    margin: { left: 14, right: 14 },
  });

  // Summary totals
  const finalY = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;
  const totalConfirmed = contributions.filter(c => c.status === 'CONFIRMED').reduce((s, c) => s + c.amount, 0);

  doc.setFillColor(...APEX_GOLD);
  doc.rect(130, finalY, 66, 14, 'F');
  doc.setTextColor(...APEX_NAVY);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('Total Confirmed:', 134, finalY + 6);
  doc.text(formatCurrency(totalConfirmed), 192, finalY + 6, { align: 'right' });

  addFooter(doc, 1, totalPages);
  doc.save(`apex-statement-${member.memberNumber}.pdf`);
}

// ── NAV Report ────────────────────────────────────────────────
export function generateNAVReport(navRecords: NavRecord[]): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  let y = addHeader(doc, 'NAV Valuation Report', 'Quarterly Net Asset Value Records');
  y += 8;

  doc.setFontSize(9);
  doc.setTextColor(60, 60, 60);
  doc.text('This report contains quarterly NAV calculations as required by the Constitution.', 14, y);
  y += 8;

  const rows = navRecords.map(n => [
    n.quarter,
    formatDate(n.recordDate),
    formatCurrency(n.totalBankBalance),
    formatCurrency(n.sovereignBondValue),
    formatCurrency(n.propertyValue),
    formatCurrency(n.totalLiabilities),
    formatCurrency(n.totalNav),
    n.totalUnitsIssued.toFixed(2),
    formatCurrency(n.unitValue),
  ]);

  autoTable(doc, {
    startY: y,
    head: [['Quarter', 'Date', 'Bank Balance', 'Bonds', 'Property', 'Liabilities', 'Total NAV', 'Units', 'Unit Value']],
    body: rows,
    theme: 'striped',
    headStyles: { fillColor: APEX_NAVY, textColor: 255, fontStyle: 'bold', fontSize: 7.5 },
    styles: { fontSize: 7.5, cellPadding: 2.5 },
    margin: { left: 10, right: 10 },
  });

  addFooter(doc, 1, 1);
  doc.save(`apex-nav-report.pdf`);
}

// ── Meeting Minutes ───────────────────────────────────────────
export function generateMeetingMinutes(meeting: {
  title: string;
  date: string;
  venue: string;
  attendees: string[];
  agendaItems: Array<{ title: string; notes: string }>;
  resolutions: Array<{ title: string; result: string }>;
}): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  let y = addHeader(doc, 'Meeting Minutes', meeting.title);
  y += 8;

  // Meeting info box
  doc.setFillColor(240, 240, 245);
  doc.roundedRect(12, y, 186, 24, 2, 2, 'F');

  doc.setFontSize(8);
  doc.setTextColor(80, 80, 80);
  const infoItems = [
    ['Date & Time', formatDateTime(meeting.date)],
    ['Venue', meeting.venue],
    ['Attendees', `${meeting.attendees.length} members present`],
  ];
  infoItems.forEach((item, i) => {
    const row = i < 2 ? y + 7 + i * 7 : y + 7;
    const col = i < 2 ? 16 : 110;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 100, 100);
    doc.text(item[0] + ':', col, row);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(20, 20, 20);
    doc.text(item[1], col + 28, row);
  });

  y += 32;

  // Attendees
  doc.setFontSize(10);
  doc.setTextColor(...APEX_NAVY);
  doc.setFont('helvetica', 'bold');
  doc.text('Attendees', 14, y);
  y += 5;

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(60, 60, 60);
  const cols = 3;
  meeting.attendees.forEach((name, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    doc.text(`• ${name}`, 14 + col * 64, y + row * 5);
  });
  y += Math.ceil(meeting.attendees.length / cols) * 5 + 8;

  // Agenda items
  doc.setFontSize(10);
  doc.setTextColor(...APEX_NAVY);
  doc.setFont('helvetica', 'bold');
  doc.text('Agenda & Proceedings', 14, y);
  y += 6;

  meeting.agendaItems.forEach((item, i) => {
    if (y > 260) { doc.addPage(); y = 20; }
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 30, 30);
    doc.text(`${i + 1}. ${item.title}`, 14, y);
    y += 5;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(80, 80, 80);
    const lines = doc.splitTextToSize(item.notes, 182);
    doc.text(lines, 18, y);
    y += lines.length * 4.5 + 5;
  });

  // Resolutions
  if (meeting.resolutions.length > 0) {
    if (y > 240) { doc.addPage(); y = 20; }
    doc.setFontSize(10);
    doc.setTextColor(...APEX_NAVY);
    doc.setFont('helvetica', 'bold');
    doc.text('Resolutions Passed', 14, y);
    y += 6;

    autoTable(doc, {
      startY: y,
      head: [['#', 'Resolution', 'Result']],
      body: meeting.resolutions.map((r, i) => [i + 1, r.title, r.result]),
      theme: 'striped',
      headStyles: { fillColor: APEX_NAVY, textColor: 255, fontSize: 8 },
      styles: { fontSize: 8 },
      margin: { left: 14, right: 14 },
    });
  }

  // Signature lines
  const sigY = doc.internal.pageSize.height - 40;
  doc.setDrawColor(180, 180, 180);
  ['Chairperson', 'Secretary', 'Date'].forEach((label, i) => {
    const x = 14 + i * 64;
    doc.line(x, sigY, x + 55, sigY);
    doc.setFontSize(7.5);
    doc.setTextColor(100, 100, 100);
    doc.text(label, x, sigY + 5);
  });

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    addFooter(doc, p, totalPages);
  }

  doc.save(`apex-minutes-${meeting.date.split('T')[0]}.pdf`);
}

// ── Dividend Slip ─────────────────────────────────────────────
export function generateDividendSlip(data: {
  memberName: string; memberNumber: string;
  financialYear: number; units: number;
  perUnit: number; totalAmount: number;
}): void {
  const doc = new jsPDF({ unit: 'mm', format: [148, 105], orientation: 'landscape' });

  doc.setFillColor(...APEX_NAVY);
  doc.rect(0, 0, 148, 105, 'F');

  doc.setFillColor(...APEX_GOLD);
  doc.roundedRect(10, 10, 20, 20, 2, 2, 'F');
  doc.setTextColor(10, 22, 40);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'black');
  doc.text('A', 20, 23, { align: 'center' });

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('APEX INVESTMENT SYNDICATE', 38, 18);
  doc.setTextColor(...APEX_GOLD);
  doc.setFontSize(8.5);
  doc.text(`DIVIDEND SLIP — FY ${data.financialYear}`, 38, 25);

  doc.setDrawColor(...APEX_GOLD);
  doc.setLineWidth(0.5);
  doc.line(10, 35, 138, 35);

  const fields = [
    ['Member', data.memberName],
    ['Member No.', data.memberNumber],
    ['Units Held', data.units.toFixed(2)],
    ['Per Unit', formatCurrency(data.perUnit)],
    ['Total Dividend', formatCurrency(data.totalAmount)],
    ['Financial Year', data.financialYear.toString()],
  ];

  let fy = 45;
  fields.forEach((f, i) => {
    const x = i < 3 ? 12 : 82;
    const y = fy + (i % 3) * 12;
    doc.setFontSize(7.5);
    doc.setTextColor(150, 150, 150);
    doc.setFont('helvetica', 'normal');
    doc.text(f[0], x, y);
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.text(f[1], x, y + 5);
  });

  doc.setFillColor(...APEX_GOLD);
  doc.roundedRect(10, 88, 128, 10, 1, 1, 'F');
  doc.setTextColor(...APEX_NAVY);
  doc.setFontSize(7);
  doc.text('This slip is computer-generated and is valid without a signature.', 74, 94, { align: 'center' });

  doc.save(`apex-dividend-${data.memberNumber}-FY${data.financialYear}.pdf`);
}
