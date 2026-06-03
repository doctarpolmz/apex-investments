import jsPDF from 'jspdf';
import { formatDate, formatCurrency } from '@/utils/formatters';

const APEX_GOLD = [201, 168, 76] as [number, number, number];
const APEX_NAVY = [10, 22, 40] as [number, number, number];

export function generateShareCertificate(data: {
  memberNumber: string;
  memberName: string;
  units: number;
  unitValue: number;
  issueDate: string;
  certificateNumber: string;
  chairpersonName: string;
  secretaryName: string;
}) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });
  const W = doc.internal.pageSize.width;
  const H = doc.internal.pageSize.height;

  // Navy background
  doc.setFillColor(...APEX_NAVY);
  doc.rect(0, 0, W, H, 'F');

  // Gold border (outer)
  doc.setDrawColor(...APEX_GOLD);
  doc.setLineWidth(3);
  doc.rect(8, 8, W - 16, H - 16);

  // Gold border (inner)
  doc.setLineWidth(0.5);
  doc.rect(12, 12, W - 24, H - 24);

  // Corner ornaments
  const corners = [[14, 14], [W - 14, 14], [14, H - 14], [W - 14, H - 14]];
  corners.forEach(([x, y]) => {
    doc.setFillColor(...APEX_GOLD);
    doc.circle(x, y, 3, 'F');
  });

  // Logo area
  doc.setFillColor(...APEX_GOLD);
  doc.roundedRect(W / 2 - 12, 18, 24, 24, 3, 3, 'F');
  doc.setTextColor(...APEX_NAVY);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'black');
  doc.text('A', W / 2, 33, { align: 'center' });

  // Title
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('APEX INVESTMENT SYNDICATE', W / 2, 48, { align: 'center' });

  doc.setTextColor(...APEX_GOLD);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('UNIT CERTIFICATE', W / 2, 58, { align: 'center' });

  // Decorative line
  doc.setDrawColor(...APEX_GOLD);
  doc.setLineWidth(0.5);
  doc.line(40, 63, W - 40, 63);

  // Certificate body
  doc.setTextColor(200, 200, 200);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  const bodyText = 'THIS IS TO CERTIFY THAT';
  doc.text(bodyText, W / 2, 72, { align: 'center' });

  // Member name — large
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text(data.memberName.toUpperCase(), W / 2, 83, { align: 'center' });

  doc.setTextColor(200, 200, 200);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Member Number: ${data.memberNumber}`, W / 2, 90, { align: 'center' });

  // Units
  doc.setTextColor(200, 200, 200);
  doc.setFontSize(10);
  doc.text('is the registered holder of', W / 2, 100, { align: 'center' });

  doc.setTextColor(...APEX_GOLD);
  doc.setFontSize(32);
  doc.setFont('helvetica', 'black');
  doc.text(data.units.toString(), W / 2, 115, { align: 'center' });

  doc.setTextColor(200, 200, 200);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('UNITS', W / 2, 123, { align: 'center' });

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`in the Apex Investment Syndicate at a value of ${formatCurrency(data.unitValue)} per unit`, W / 2, 131, { align: 'center' });
  doc.text(`as at the date of issue, subject to the Syndicate Constitution and Bye-Laws.`, W / 2, 137, { align: 'center' });

  // Details box
  doc.setFillColor(255, 255, 255, 0.05);
  doc.setDrawColor(...APEX_GOLD);
  doc.setLineWidth(0.3);

  const boxX = W / 2 - 80;
  const details = [
    ['Certificate Number', data.certificateNumber],
    ['Issue Date', formatDate(data.issueDate)],
    ['Total Unit Value', formatCurrency(data.units * data.unitValue)],
  ];

  details.forEach((row, i) => {
    doc.setTextColor(150, 150, 150);
    doc.setFontSize(8);
    doc.text(row[0], boxX + 5, 148 + i * 8);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.text(row[1], boxX + 80, 148 + i * 8, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    if (i < details.length - 1) {
      doc.setDrawColor(50, 60, 80);
      doc.line(boxX, 151 + i * 8, boxX + 160, 151 + i * 8);
    }
  });

  // Signatures
  const sigY = H - 30;
  const sig1X = 50, sig2X = W - 50;

  [
    { x: sig1X, name: data.chairpersonName, title: 'Chairperson' },
    { x: sig2X, name: data.secretaryName, title: 'Secretary' },
  ].forEach(sig => {
    doc.setDrawColor(...APEX_GOLD);
    doc.setLineWidth(0.5);
    doc.line(sig.x - 35, sigY, sig.x + 35, sigY);
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.text(sig.name, sig.x, sigY + 5, { align: 'center' });
    doc.setTextColor(...APEX_GOLD);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(sig.title, sig.x, sigY + 10, { align: 'center' });
  });

  // Seal placeholder (centre bottom)
  doc.setDrawColor(...APEX_GOLD);
  doc.setLineWidth(0.5);
  doc.circle(W / 2, sigY + 3, 12);
  doc.setTextColor(...APEX_GOLD);
  doc.setFontSize(6);
  doc.text('COMMON SEAL', W / 2, sigY + 5, { align: 'center' });

  // Footer
  doc.setTextColor(80, 90, 110);
  doc.setFontSize(7);
  doc.text(
    'This certificate is issued pursuant to the Apex Investment Syndicate Constitution. It is not transferable without committee approval.',
    W / 2, H - 13, { align: 'center' }
  );

  doc.save(`apex-certificate-${data.certificateNumber}.pdf`);
}

export function generateReceiptPDF(data: {
  receiptNumber: string;
  memberName: string;
  memberNumber: string;
  amount: number;
  type: string;
  period?: string;
  paymentDate: string;
  paymentMethod: string;
  reference?: string;
  units?: number;
}) {
  const doc = new jsPDF({ unit: 'mm', format: [148, 100] });
  const W = doc.internal.pageSize.width;

  doc.setFillColor(...APEX_NAVY);
  doc.rect(0, 0, W, 22, 'F');
  doc.setFillColor(...APEX_GOLD);
  doc.rect(0, 22, W, 1.5, 'F');

  doc.setFillColor(...APEX_GOLD);
  doc.roundedRect(8, 4, 14, 14, 1, 1, 'F');
  doc.setTextColor(...APEX_NAVY);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'black');
  doc.text('A', 15, 13, { align: 'center' });

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('APEX INVESTMENT SYNDICATE', 30, 10);
  doc.setTextColor(...APEX_GOLD);
  doc.setFontSize(7);
  doc.text('OFFICIAL RECEIPT', 30, 16);

  doc.setTextColor(180, 180, 180);
  doc.setFontSize(7);
  doc.text(`Receipt: ${data.receiptNumber}`, W - 8, 10, { align: 'right' });
  doc.text(formatDate(data.paymentDate), W - 8, 16, { align: 'right' });

  const fields = [
    ['Member', `${data.memberName} (${data.memberNumber})`],
    ['Payment Type', data.type.replace(/_/g, ' ')],
    ['Period', data.period ?? '—'],
    ['Payment Method', data.paymentMethod],
    ['Reference', data.reference ?? '—'],
    ...(data.units ? [['Units Allocated', `${data.units.toFixed(4)} units`]] : []),
  ];

  let y = 30;
  fields.forEach(([k, v]) => {
    doc.setTextColor(120, 120, 120);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.text(k, 10, y);
    doc.setTextColor(30, 30, 30);
    doc.setFont('helvetica', 'bold');
    doc.text(v, W - 10, y, { align: 'right' });
    doc.setDrawColor(240, 240, 240);
    doc.line(10, y + 2, W - 10, y + 2);
    y += 8;
  });

  doc.setFillColor(...APEX_GOLD);
  doc.roundedRect(8, y + 2, W - 16, 14, 2, 2, 'F');
  doc.setTextColor(...APEX_NAVY);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('AMOUNT RECEIVED', 15, y + 9);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'black');
  doc.text(formatCurrency(data.amount), W - 15, y + 9, { align: 'right' });

  doc.setTextColor(150, 150, 150);
  doc.setFontSize(6);
  doc.setFont('helvetica', 'normal');
  doc.text('This is a computer-generated receipt. No signature required.', W / 2, 96, { align: 'center' });

  doc.save(`apex-receipt-${data.receiptNumber}.pdf`);
}
