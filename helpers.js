import { format, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const CATEGORIES = ['Food', 'Transport', 'Bills', 'Shopping', 'Health', 'Entertainment', 'Other'];
export const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Investment', 'Gift', 'Other Income'];

export const CAT_COLORS = {
  Food: '#4ade80', Transport: '#60a5fa', Bills: '#fbbf24',
  Shopping: '#f472b6', Health: '#a78bfa', Entertainment: '#34d399',
  Other: '#9ca3af', Salary: '#4ade80', Freelance: '#60a5fa',
  Investment: '#fbbf24', Gift: '#f472b6', 'Other Income': '#a78bfa'
};

export const BUDGETS_DEFAULT = {
  Food: 8000, Transport: 4000, Bills: 6000,
  Shopping: 5000, Health: 3000, Entertainment: 2000, Other: 2000
};

export function fmt(n) {
  return '₹' + Math.abs(n).toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

export function fmtDate(ts) {
  if (!ts) return '';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return format(d, 'dd MMM yyyy');
}

export function getMonthEntries(entries, monthDate) {
  const start = startOfMonth(monthDate);
  const end = endOfMonth(monthDate);
  return entries.filter(e => {
    const d = e.date?.toDate ? e.date.toDate() : new Date(e.date);
    return isWithinInterval(d, { start, end });
  });
}

export function calcTotals(entries) {
  let income = 0, expense = 0;
  entries.forEach(e => {
    if (e.type === 'income') income += e.amount;
    else expense += e.amount;
  });
  return { income, expense, net: income - expense };
}

export function calcCategoryTotals(entries) {
  const ct = {};
  entries.filter(e => e.type === 'expense').forEach(e => {
    ct[e.category] = (ct[e.category] || 0) + e.amount;
  });
  return ct;
}

export function exportCSV(entries) {
  const header = ['Date', 'Description', 'Category', 'Type', 'Amount'];
  const rows = entries.map(e => [
    fmtDate(e.date), e.desc, e.category, e.type, e.amount
  ]);
  const csv = [header, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `expenses_${format(new Date(), 'yyyy_MM')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportPDF(entries, totals) {
  const doc = new jsPDF();
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('Expense Report', 14, 20);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${format(new Date(), 'dd MMM yyyy')}`, 14, 28);

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Summary', 14, 42);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(`Total Income:   ${fmt(totals.income)}`, 14, 50);
  doc.text(`Total Expenses: ${fmt(totals.expense)}`, 14, 57);
  doc.text(`Net Balance:    ${fmt(totals.net)}`, 14, 64);

  doc.autoTable({
    startY: 75,
    head: [['Date', 'Description', 'Category', 'Type', 'Amount']],
    body: entries.map(e => [
      fmtDate(e.date), e.desc, e.category, e.type,
      (e.type === 'income' ? '+' : '-') + fmt(e.amount)
    ]),
    styles: { fontSize: 10 },
    headStyles: { fillColor: [30, 30, 30], textColor: [240, 237, 232] },
    alternateRowStyles: { fillColor: [245, 245, 245] }
  });

  doc.save(`expense_report_${format(new Date(), 'yyyy_MM')}.pdf`);
}