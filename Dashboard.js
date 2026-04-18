import React, { useMemo } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  ArcElement, Tooltip, Legend
} from 'chart.js';
import { useEntries } from '../hooks/useEntries';
import { calcTotals, calcCategoryTotals, getMonthEntries, fmt, fmtDate, CAT_COLORS, BUDGETS_DEFAULT } from '../utils/helpers';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export default function Dashboard() {
  const { entries, loading } = useEntries();

  const now = useMemo(() => new Date(), []);
  const thisMonth = useMemo(() => getMonthEntries(entries, now), [entries, now]);
  const { income, expense, net } = useMemo(() => calcTotals(thisMonth), [thisMonth]);
  const catTotals = useMemo(() => calcCategoryTotals(thisMonth), [thisMonth]);
  const sr = income > 0 ? Math.round((net / income) * 100) : 0;

  const months = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
      return d;
    });
  }, [now]);

  const chartData = useMemo(() => {
    return months.map(m => {
      const me = getMonthEntries(entries, m);
      return calcTotals(me);
    });
  }, [months, entries]);

  const barData = {
    labels: months.map(m => m.toLocaleString('default', { month: 'short' })),
    datasets: [
      { label: 'Income', data: chartData.map(d => d.income), backgroundColor: 'rgba(74,222,128,0.7)', borderRadius: 4 },
      { label: 'Expenses', data: chartData.map(d => d.expense), backgroundColor: 'rgba(248,113,113,0.7)', borderRadius: 4 },
    ]
  };

  const catKeys = Object.keys(catTotals);
  const doughnutData = {
    labels: catKeys,
    datasets: [{
      data: catKeys.map(k => catTotals[k]),
      backgroundColor: catKeys.map(k => CAT_COLORS[k] || '#9ca3af'),
      borderWidth: 0,
      hoverOffset: 6
    }]
  };

  if (loading) return <div style={styles.loading}>Loading…</div>;

  const recent = [...entries].slice(0, 5);

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Dashboard</h1>
          <p style={styles.sub}>
            {now.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </p>
        </div>
      </div>

      {/* Metrics */}
      <div style={styles.metrics}>
        {[
          { label: 'Income', value: fmt(income), color: '#4ade80', bg: 'rgba(74,222,128,0.08)', border: 'rgba(74,222,128,0.15)' },
          { label: 'Expenses', value: fmt(expense), color: '#f87171', bg: 'rgba(248,113,113,0.08)', border: 'rgba(248,113,113,0.15)' },
          { label: 'Net Balance', value: fmt(net), color: net >= 0 ? '#4ade80' : '#f87171', bg: '#161616', border: 'rgba(255,255,255,0.07)' },
          { label: 'Savings Rate', value: sr + '%', color: sr >= 20 ? '#4ade80' : sr >= 10 ? '#fbbf24' : '#f87171', bg: '#161616', border: 'rgba(255,255,255,0.07)' },
        ].map(m => (
          <div key={m.label} style={{ ...styles.metric, background: m.bg, borderColor: m.border }}>
            <div style={styles.metricLabel}>{m.label}</div>
            <div style={{ ...styles.metricVal, color: m.color }}>{m.value}</div>
          </div>
        ))}
      </div>

      <div style={styles.grid}>
        {/* Bar chart */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>Income vs Expenses</div>
          <Bar data={barData} options={{
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#9a9690', font: { size: 11 } } },
              y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#9a9690', font: { size: 11 }, callback: v => '₹' + (v / 1000).toFixed(0) + 'k' } }
            }
          }} style={{ height: 200 }} />
          <div style={styles.legend}>
            {[['#4ade80', 'Income'], ['#f87171', 'Expenses']].map(([c, l]) => (
              <span key={l} style={styles.legendItem}><span style={{ ...styles.dot, background: c }}></span>{l}</span>
            ))}
          </div>
        </div>

        {/* Donut */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>Spending by Category</div>
          {catKeys.length > 0 ? (
            <>
              <div style={{ height: 180, display: 'flex', justifyContent: 'center' }}>
                <Doughnut data={doughnutData} options={{ cutout: '65%', plugins: { legend: { display: false } }, maintainAspectRatio: false }} />
              </div>
              <div style={styles.catList}>
                {catKeys.map(k => (
                  <div key={k} style={styles.catRow}>
                    <span style={styles.legendItem}><span style={{ ...styles.dot, background: CAT_COLORS[k] || '#9ca3af' }}></span>{k}</span>
                    <span style={{ color: '#f0ede8', fontSize: 13 }}>{fmt(catTotals[k])}</span>
                  </div>
                ))}
              </div>
            </>
          ) : <p style={{ color: '#5a5854', fontSize: 13, marginTop: 20 }}>No expenses this month.</p>}
        </div>
      </div>

      {/* Budget Bars */}
      <div style={styles.card}>
        <div style={styles.cardTitle}>Budget vs Actual</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
          {Object.entries(BUDGETS_DEFAULT).map(([cat, budget]) => {
            const spent = catTotals[cat] || 0;
            const pct = Math.min(100, Math.round((spent / budget) * 100));
            const barColor = pct > 90 ? '#f87171' : pct > 70 ? '#fbbf24' : '#4ade80';
            return (
              <div key={cat}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: 12, color: '#9a9690' }}>{cat}</span>
                  <span style={{ fontSize: 12, color: barColor }}>{pct}%</span>
                </div>
                <div style={{ height: 5, background: 'rgba(255,255,255,0.07)', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{ width: pct + '%', height: '100%', background: barColor, borderRadius: 99, transition: 'width 0.5s ease' }}></div>
                </div>
                <div style={{ fontSize: 11, color: '#5a5854', marginTop: 4 }}>{fmt(spent)} / {fmt(budget)}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent */}
      <div style={styles.card}>
        <div style={styles.cardTitle}>Recent Transactions</div>
        {recent.length === 0 ? (
          <p style={{ color: '#5a5854', fontSize: 13 }}>No transactions yet.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['Date', 'Description', 'Category', 'Amount'].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recent.map(e => (
                <tr key={e.id}>
                  <td style={styles.td}>{fmtDate(e.date)}</td>
                  <td style={styles.td}>{e.desc}</td>
                  <td style={styles.td}><span style={{ ...styles.badge, background: (CAT_COLORS[e.category] || '#9ca3af') + '22', color: CAT_COLORS[e.category] || '#9ca3af' }}>{e.category}</span></td>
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
  loading: { padding: 60, color: '#9a9690', textAlign: 'center' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 },
  title: { fontFamily: 'DM Serif Display, serif', fontSize: 32, color: '#f0ede8' },
  sub: { color: '#9a9690', fontSize: 14, marginTop: 4 },
  metrics: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 },
  metric: { padding: '18px 20px', borderRadius: 12, border: '1px solid' },
  metricLabel: { fontSize: 11, color: '#9a9690', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 },
  metricVal: { fontSize: 26, fontWeight: 500 },
  grid: { display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 12, marginBottom: 12 },
  card: { background: '#161616', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '20px 24px', marginBottom: 12 },
  cardTitle: { fontSize: 12, color: '#9a9690', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 16 },
  legend: { display: 'flex', gap: 16, marginTop: 12 },
  legendItem: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#9a9690' },
  dot: { width: 8, height: 8, borderRadius: 2, flexShrink: 0 },
  catList: { marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 },
  catRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  th: { fontSize: 11, color: '#5a5854', textAlign: 'left', padding: '6px 10px', borderBottom: '1px solid rgba(255,255,255,0.05)', textTransform: 'uppercase', letterSpacing: '0.05em' },
  td: { padding: '10px 10px', borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: 13, color: '#f0ede8' },
  badge: { fontSize: 11, padding: '2px 8px', borderRadius: 99, fontWeight: 500 },
};