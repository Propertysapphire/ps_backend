/**
 * Pure-frontend PDF 1.4 generator for Property Sapphire Home Loan EMI Summary.
 * Produces a valid, downloadable .pdf document without external dependencies.
 */

import { formatIndianNumber } from './emiCalculator';
import { CONTACT_INFO } from './contactInfo';

function escapePdfText(text) {
  return String(text || '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function pdfCurrency(amount) {
  return `Rs. ${formatIndianNumber(amount)}`;
}

function drawText({ x, y, text, font = '/F1', size = 10, rgb = '0.10 0.14 0.20' }) {
  return `BT ${font} ${size} Tf ${rgb} rg 1 0 0 1 ${x} ${y} Tm (${escapePdfText(text)}) Tj ET`;
}

/**
 * Build a clean single-page A4 PDF binary string and trigger browser download.
 */
export function downloadLoanSummaryPdf({
  propertyName,
  propertyPrice,
  downPayment,
  downPaymentPercent,
  loanAmount,
  annualRate,
  tenureYears,
  totalMonths,
  monthlyEmi,
  totalInterest,
  totalRepayment,
}) {
  const generatedOn = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const ops = [];

  // Header Banner (Sapphire Navy #102B50)
  ops.push('0.063 0.169 0.314 rg');
  ops.push('0 742 595 100 re f');

  // Gold Accent Bar (#C6A15B)
  ops.push('0.776 0.631 0.357 rg');
  ops.push('0 738 595 4 re f');

  // Header Title, Subtitle & Generated Date
  ops.push(drawText({ x: 48, y: 800, text: 'PROPERTY SAPPHIRE', font: '/F2', size: 20, rgb: '1 1 1' }));
  ops.push(
    drawText({
      x: 48,
      y: 780,
      text: 'HOME LOAN EMI & REPAYMENT SUMMARY',
      font: '/F1',
      size: 10,
      rgb: '0.898 0.765 0.471',
    }),
  );
  ops.push(
    drawText({
      x: 428,
      y: 800,
      text: `Generated: ${generatedOn}`,
      font: '/F1',
      size: 9,
      rgb: '0.82 0.87 0.94',
    }),
  );

  let y = 706;

  if (propertyName) {
    ops.push(
      drawText({
        x: 48,
        y,
        text: `Property: ${propertyName}`,
        font: '/F2',
        size: 11,
        rgb: '0.063 0.169 0.314',
      }),
    );
    y -= 26;
  }

  // Highlighted Monthly EMI Card
  ops.push('0.992 0.973 0.929 rg'); // #FDF8ED Gold Pale
  ops.push(`48 ${y - 68} 499 74 re f`);
  ops.push('0.776 0.631 0.357 RG 1 w');
  ops.push(`48 ${y - 68} 499 74 re S`);

  ops.push(
    drawText({
      x: 66,
      y: y - 20,
      text: 'ESTIMATED MONTHLY EMI',
      font: '/F2',
      size: 10,
      rgb: '0.090 0.290 0.522',
    }),
  );
  ops.push(
    drawText({
      x: 66,
      y: y - 48,
      text: `${pdfCurrency(monthlyEmi)} / month`,
      font: '/F2',
      size: 22,
      rgb: '0.063 0.169 0.314',
    }),
  );

  y -= 104;

  // Section 1: Loan Parameters
  ops.push(
    drawText({
      x: 48,
      y,
      text: '1. Loan Input Details',
      font: '/F2',
      size: 12,
      rgb: '0.063 0.169 0.314',
    }),
  );
  y -= 10;
  ops.push('0.886 0.910 0.941 RG 0.8 w');
  ops.push(`48 ${y} m 547 ${y} l S`);
  y -= 24;

  const inputRows = [
    ['Property Value', pdfCurrency(propertyPrice)],
    ['Down Payment', `${pdfCurrency(downPayment)} (${Number(downPaymentPercent).toFixed(1)}%)`],
    ['Principal Loan Amount', pdfCurrency(loanAmount)],
    ['Annual Interest Rate', `${Number(annualRate).toFixed(2)}% p.a.`],
    ['Loan Tenure', `${tenureYears} Years (${totalMonths} Months)`],
  ];

  inputRows.forEach(([label, value], index) => {
    if (index % 2 === 0) {
      ops.push('0.961 0.969 0.980 rg'); // #F5F7FA
      ops.push(`48 ${y - 7} 499 22 re f`);
    }
    ops.push(drawText({ x: 60, y, text: label, font: '/F1', size: 10, rgb: '0.30 0.35 0.42' }));
    ops.push(drawText({ x: 340, y, text: value, font: '/F2', size: 10, rgb: '0.063 0.169 0.314' }));
    y -= 24;
  });

  y -= 18;

  // Section 2: Repayment Breakdown
  ops.push(
    drawText({
      x: 48,
      y,
      text: '2. Repayment Breakdown',
      font: '/F2',
      size: 12,
      rgb: '0.063 0.169 0.314',
    }),
  );
  y -= 10;
  ops.push('0.886 0.910 0.941 RG 0.8 w');
  ops.push(`48 ${y} m 547 ${y} l S`);
  y -= 24;

  const principalPct = totalRepayment > 0 ? ((loanAmount / totalRepayment) * 100).toFixed(1) : '100.0';
  const interestPct = totalRepayment > 0 ? ((totalInterest / totalRepayment) * 100).toFixed(1) : '0.0';

  const resultRows = [
    ['Monthly EMI', pdfCurrency(monthlyEmi)],
    ['Total Loan Amount (Principal)', `${pdfCurrency(loanAmount)} (${principalPct}%)`],
    ['Total Interest Payable', `${pdfCurrency(totalInterest)} (${interestPct}%)`],
    ['Total Repayment Amount', pdfCurrency(totalRepayment)],
  ];

  resultRows.forEach(([label, value], index) => {
    if (index % 2 === 0) {
      ops.push('0.961 0.969 0.980 rg'); // #F5F7FA
      ops.push(`48 ${y - 7} 499 22 re f`);
    }
    ops.push(drawText({ x: 60, y, text: label, font: '/F1', size: 10, rgb: '0.30 0.35 0.42' }));
    ops.push(drawText({ x: 340, y, text: value, font: '/F2', size: 10, rgb: '0.063 0.169 0.314' }));
    y -= 24;
  });

  // Footer Disclaimer
  ops.push('0.886 0.910 0.941 RG 0.5 w');
  ops.push('48 84 m 547 84 l S');
  ops.push(
    drawText({
      x: 48,
      y: 68,
      text: 'Note: Calculations are indicative using the standard reducing-balance EMI formula.',
      font: '/F1',
      size: 8,
      rgb: '0.45 0.48 0.52',
    }),
  );
  ops.push(
    drawText({
      x: 48,
      y: 55,
      text: 'Actual bank sanction terms, processing fees, and taxes may vary.',
      font: '/F1',
      size: 8,
      rgb: '0.45 0.48 0.52',
    }),
  );
  ops.push(
    drawText({
      x: 48,
      y: 40,
      text: `Property Sapphire Advisory  |  ${CONTACT_INFO.primaryPhoneDisplay} / ${CONTACT_INFO.secondaryPhoneDisplay}  |  ${CONTACT_INFO.email}`,
      font: '/F2',
      size: 8,
      rgb: '0.063 0.169 0.314',
    }),
  );

  const streamContent = ops.join('\n');

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];

  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';

  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slugName = propertyName
    ? propertyName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    : 'property-sapphire';
  link.href = url;
  link.download = `${slugName}-loan-emi-summary.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
