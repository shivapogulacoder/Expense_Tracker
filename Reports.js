import React, { useMemo, useState } from 'react';
import { useEntries } from '../hooks/useEntries';
import { calcTotals, getMonthEntries, fmt, fmtDate, CAT_COLORS, exportCSV, exportPDF } from '../utils/helpers';

export default function Reports() {
  const { entries, loading } = useEntries();
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear] = useState(now.getFullYear());

  const months = useMemo(() => Array.from({ length: 12 }, (_, i) =>
    new Date(selectedYear, i, 1)
  ), [selectedYear]);

  const monthlyStats = useMemo(() => months.map((m, i) => {
    const me = getMonthEntries(entries, m);
    const t = calcTotals(me);
    return { ...t, month: m.toLocaleString('default', { month: 'long' }), index: i, entries: me };
  }), [months, entries]);

  const selected = monthlyStats[selectedMonth];
  const sr = selected.income > 0 ? Math.round((selected.net / selected.income) * 100) : 0;

  if (loading) return <div style={{ padding: 60, color: '#9a9690' }}>Loading…</div>;

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Monthly Reports</h1>
          <p style={styles.sub}>Year overview and per-month breakdown</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={styles.exportBtn} onClick={() => exportCSV(selected.entries)}>CSV</button>
          <button style={styles.exportBtn} onClick={() => exportPDF(selected.entries, selected)}>PDF</button>
        </div>
      </div>

      {/* Year Summary */}
      <div style={styles.yearGrid}>
        {monthlyStats.map(ms => (
          <div key={ms.index}
            onClick={() => setSelectedMonth(ms.index)}
            style={{ ...styles.monthCard, ...(ms.index === selectedMonth ? styles.monthActive : {}) }}>
            <div style={styles.monthName}>{ms.month.slice(0, 3)}</div>
            <div style={{ fontSize: 13, color: ms.net >= 0 ? '#4ade80' : '#f87171', fontWeight: 500 }}>{ms.net >= 0 ? '+' : ''}{fmt(ms.net)}</div>
            <div style={{ fontSize: 11, color: '#5a5854' }}>{ms.entries.length} txns</div>
          </div>
        ))}
      </div>

      {/* Selected Month Detail */}
      <div style={styles.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div style={styles.cardTitle}>{selected.month} {selectedYear} — Detail</div>
        </div>

        <div style={styles.statRow}>
          {[
            { label: 'Income', val: fmt(selected.income), color: '#4ade80' },
            { label: 'Expenses', val: fmt(selected.expense), color: '#f87171' },
            { label: 'Net Balance', val: fmt(selected.net), color: selected.net >= 0 ? '#4ade80' : '#f87171' },
            { label: 'Savings Rate', val: sr + '%', color: sr >= 20 ? '#4ade80' : '#fbbf24' },
          ].map(s => (
            <div key={s.label} style={styles.stat}>
              <div style={styles.statLabel}>{s.label}</div>
              <div style={{ ...styles.statVal, color: s.color }}>{s.val}</div>
            </div>
          ))}
        </div>

        {selected.entries.length === 0 ? (
          <p style={{ color: '#5a5854', fontSize: 13, marginTop: 20 }}>No entries for this month.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 16 }}>
            <thead>
              <tr>
                {['Date', 'Description', 'Category', 'Type', 'Amount'].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {selected.entries.map(e => (
                <tr key={e.id}>
                  <td style={styles.td}>{fmtDate(e.date)}</td>
                  <td style={{ ...styles.td, color: '#f0ede8' }}>{e.desc}</td>
                  <td style={styles.td}>
                    <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 99, background: (CAT_COLORS[e.category] || '#9ca3af') + '22', color: CAT_COLORS[e.category] || '#9ca3af', fontWeight: 500 }}>
                      {e.category}
                    </span>
                  </td>
                  <td style={{ ...styles.td, color: e.type === 'income' ? '#4ade80' : '#f87171', fontSize: 11, textTransform: 'uppercase' }}>{e.type}</td>
                  <td style={{ ...styles.td, color: e.type === 'income' ? '#4ade80' : '#f87171', fontWeight: 500, textAlign: 'right' }}>
                    {e.type === 'income' ? '+' : '-'}{fmt(e.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '32px 40px', maxWidth: 1100 },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  title: { fontFamily: 'DM Serif Display, serif', fontSize: 32, color: '#f0ede8' },
  sub: { color: '#9a9690', fontSize: 14, marginTop: 4 },
  exportBtn: { background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#9a9690', padding: '8px 14px', borderRadius: 8, fontSize: 13, cursor: 'pointer' },
  yearGrid: { display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8, marginBottom: 20 },
  monthCard: { background: '#161616', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10, padding: '12px 14px', cursor: 'pointer', transition: 'border-color 0.15s' },
  monthActive: { borderColor: 'rgba(200,184,154,0.4)', background: 'rgba(200,184,154,0.06)' },
  monthName: { fontSize: 12, color: '#9a9690', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' },
  card: { background: '#161616', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '20px 24px' },
  cardTitle: { fontSize: 14, color: '#c8b89a', fontWeight: 500 },
  statRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 8 },
  stat: { padding: '12px 0' },
  statLabel: { fontSize: 11, color: '#5a5854', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 },
  statVal: { fontSize: 20, fontWeight: 500 },
  th: { fontSize: 11, color: '#5a5854', textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid rgba(255,255,255,0.06)', textTransform: 'uppercase', letterSpacing: '0.05em' },
  td: { padding: '10px 10px', borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: 13, color: '#9a9690' },
};