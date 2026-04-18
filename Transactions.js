import React, { useState, useMemo } from 'react';
import { useEntries } from '../hooks/useEntries';
import { fmt, fmtDate, CAT_COLORS, exportCSV, exportPDF, calcTotals } from '../utils/helpers';

export default function Transactions() {
  const { entries, loading, deleteEntry } = useEntries();
  const [filterType, setFilterType] = useState('all');
  const [filterCat, setFilterCat] = useState('all');
  const [search, setSearch] = useState('');

  const allCats = useMemo(() => [...new Set(entries.map(e => e.category))], [entries]);

  const filtered = useMemo(() => entries.filter(e => {
    if (filterType !== 'all' && e.type !== filterType) return false;
    if (filterCat !== 'all' && e.category !== filterCat) return false;
    if (search && !e.desc.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [entries, filterType, filterCat, search]);

  const totals = useMemo(() => calcTotals(filtered), [filtered]);

  if (loading) return <div style={{ padding: 60, color: '#9a9690' }}>Loading…</div>;

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Transactions</h1>
          <p style={styles.sub}>{filtered.length} entries</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={styles.exportBtn} onClick={() => exportCSV(filtered)}>Export CSV</button>
          <button style={styles.exportBtn} onClick={() => exportPDF(filtered, totals)}>Export PDF</button>
        </div>
      </div>

      {/* Summary */}
      <div style={styles.summary}>
        <div style={styles.summaryItem}><span style={{ color: '#4ade80' }}>Income</span><span style={styles.summaryVal}>{fmt(totals.income)}</span></div>
        <div style={styles.divider}></div>
        <div style={styles.summaryItem}><span style={{ color: '#f87171' }}>Expenses</span><span style={styles.summaryVal}>{fmt(totals.expense)}</span></div>
        <div style={styles.divider}></div>
        <div style={styles.summaryItem}><span style={{ color: '#9a9690' }}>Net</span><span style={{ ...styles.summaryVal, color: totals.net >= 0 ? '#4ade80' : '#f87171' }}>{fmt(totals.net)}</span></div>
      </div>

      {/* Filters */}
      <div style={styles.filters}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search description…" style={{ maxWidth: 220 }} />
        <select value={filterType} onChange={e => setFilterType(e.target.value)} style={{ width: 130 }}>
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)} style={{ width: 160 }}>
          <option value="all">All Categories</option>
          {allCats.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Table */}
      <div style={styles.table}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['Date', 'Description', 'Category', 'Type', 'Amount', ''].map(h => (
                <th key={h} style={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={6} style={{ ...styles.td, color: '#5a5854', textAlign: 'center', padding: 40 }}>No transactions found</td></tr>
            ) : filtered.map(e => (
              <tr key={e.id} style={styles.row}>
                <td style={styles.td}>{fmtDate(e.date)}</td>
                <td style={{ ...styles.td, color: '#f0ede8' }}>{e.desc}</td>
                <td style={styles.td}>
                  <span style={{ ...styles.badge, background: (CAT_COLORS[e.category] || '#9ca3af') + '22', color: CAT_COLORS[e.category] || '#9ca3af' }}>
                    {e.category}
                  </span>
                </td>
                <td style={styles.td}>
                  <span style={{ fontSize: 11, color: e.type === 'income' ? '#4ade80' : '#f87171', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {e.type}
                  </span>
                </td>
                <td style={{ ...styles.td, color: e.type === 'income' ? '#4ade80' : '#f87171', fontWeight: 500, textAlign: 'right' }}>
                  {e.type === 'income' ? '+' : '-'}{fmt(e.amount)}
                </td>
                <td style={{ ...styles.td, textAlign: 'right' }}>
                  <button onClick={() => deleteEntry(e.id)} style={styles.delBtn}>✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '32px 40px', maxWidth: 1100 },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  title: { fontFamily: 'DM Serif Display, serif', fontSize: 32, color: '#f0ede8' },
  sub: { color: '#9a9690', fontSize: 13, marginTop: 4 },
  exportBtn: { background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#9a9690', padding: '8px 14px', borderRadius: 8, fontSize: 13, cursor: 'pointer' },
  summary: { display: 'flex', alignItems: 'center', gap: 24, background: '#161616', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10, padding: '14px 20px', marginBottom: 16 },
  summaryItem: { display: 'flex', flexDirection: 'column', gap: 2, fontSize: 12, color: '#9a9690' },
  summaryVal: { fontSize: 18, fontWeight: 500, color: '#f0ede8' },
  divider: { width: 1, height: 32, background: 'rgba(255,255,255,0.06)' },
  filters: { display: 'flex', gap: 10, marginBottom: 16 },
  table: { background: '#161616', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, overflow: 'hidden' },
  th: { fontSize: 11, color: '#5a5854', textAlign: 'left', padding: '10px 14px', borderBottom: '1px solid rgba(255,255,255,0.06)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 500 },
  td: { padding: '12px 14px', borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: 13, color: '#9a9690' },
  row: {},
  badge: { fontSize: 11, padding: '2px 8px', borderRadius: 99, fontWeight: 500 },
  delBtn: { background: 'transparent', border: 'none', color: '#5a5854', cursor: 'pointer', fontSize: 12, padding: '4px 8px', borderRadius: 6 }
};