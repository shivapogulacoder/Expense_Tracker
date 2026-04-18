import React, { useMemo } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Filler, Tooltip } from 'chart.js';
import { useEntries } from '../hooks/useEntries';
import { calcTotals, calcCategoryTotals, getMonthEntries, fmt, CAT_COLORS, BUDGETS_DEFAULT } from '../utils/helpers';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Filler, Tooltip);

export default function Insights() {
  const { entries, loading } = useEntries();
  const now = new Date();

  const months = useMemo(() => Array.from({ length: 6 }, (_, i) =>
    new Date(now.getFullYear(), now.getMonth() - 5 + i, 1)
  ), []);

  const monthlyData = useMemo(() => months.map(m => {
    const me = getMonthEntries(entries, m);
    return { ...calcTotals(me), cats: calcCategoryTotals(me), label: m.toLocaleString('default', { month: 'short' }) };
  }), [months, entries]);

  const thisMonthCats = useMemo(() => calcCategoryTotals(getMonthEntries(entries, now)), [entries]);
  const allTimeTotals = useMemo(() => calcTotals(entries), [entries]);

  const trendChart = {
    labels: monthlyData.map(d => d.label),
    datasets: [{
      label: 'Expenses', data: monthlyData.map(d => d.expense),
      borderColor: '#f87171', backgroundColor: 'rgba(248,113,113,0.06)',
      fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#f87171', borderWidth: 2
    }, {
      label: 'Income', data: monthlyData.map(d => d.income),
      borderColor: '#4ade80', backgroundColor: 'rgba(74,222,128,0.06)',
      fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#4ade80', borderWidth: 2
    }]
  };

  const catEntries = Object.entries(thisMonthCats).sort((a, b) => b[1] - a[1]);
  const totalExp = catEntries.reduce((s, [, v]) => s + v, 0);

  const smartInsights = useMemo(() => {
    const insights = [];
    const { income, expense, net } = allTimeTotals;
    const sr = income > 0 ? Math.round((net / income) * 100) : 0;
    if (sr >= 20) insights.push({ icon: '✓', color: '#4ade80', text: `Savings rate is ${sr}% — above the 20% target.` });
    else insights.push({ icon: '!', color: '#f87171', text: `Savings rate is only ${sr}%. Aim for 20% by reducing discretionary spend.` });
    if (catEntries[0]) insights.push({ icon: 'i', color: '#60a5fa', text: `${catEntries[0][0]} is your top expense this month at ${fmt(catEntries[0][1])} (${Math.round(catEntries[0][1] / totalExp * 100)}% of spend).` });
    const over = Object.entries(BUDGETS_DEFAULT).filter(([c]) => (thisMonthCats[c] || 0) > BUDGETS_DEFAULT[c]);
    if (over.length > 0) insights.push({ icon: '▲', color: '#fbbf24', text: `Over budget in: ${over.map(([c]) => c).join(', ')}.` });
    const last = monthlyData[monthlyData.length - 2];
    const curr = monthlyData[monthlyData.length - 1];
    if (last && curr && curr.expense > last.expense) {
      const delta = curr.expense - last.expense;
      insights.push({ icon: '↑', color: '#fbbf24', text: `Spending up ${fmt(delta)} vs last month.` });
    }
    return insights;
  }, [entries]);

  if (loading) return <div style={{ padding: 60, color: '#9a9690' }}>Loading…</div>;

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Insights</h1>
      <p style={styles.sub}>Analytics and spending patterns</p>

      {/* Smart Insights */}
      <div style={styles.card}>
        <div style={styles.cardTitle}>Smart Insights</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {smartInsights.map((ins, i) => (
            <div key={i} style={styles.insightRow}>
              <div style={{ ...styles.insightIcon, background: ins.color + '22', color: ins.color }}>{ins.icon}</div>
              <span style={{ fontSize: 14, color: '#f0ede8' }}>{ins.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Trend Chart */}
      <div style={styles.card}>
        <div style={styles.cardTitle}>6-Month Trend</div>
        <div style={{ position: 'relative', height: 220 }}>
          <Line data={trendChart} options={{
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#9a9690', font: { size: 11 } } },
              y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#9a9690', font: { size: 11 }, callback: v => '₹' + (v / 1000).toFixed(0) + 'k' } }
            }
          }} />
        </div>
        <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
          {[['#4ade80', 'Income'], ['#f87171', 'Expenses']].map(([c, l]) => (
            <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#9a9690' }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: c }}></span>{l}
            </span>
          ))}
        </div>
      </div>

      {/* Category Breakdown */}
      <div style={styles.grid}>
        <div style={styles.card}>
          <div style={styles.cardTitle}>Top Spending Categories</div>
          {catEntries.length === 0
            ? <p style={{ color: '#5a5854', fontSize: 13 }}>No expenses this month.</p>
            : catEntries.map(([cat, amt]) => {
              const pct = totalExp > 0 ? Math.round(amt / totalExp * 100) : 0;
              const color = CAT_COLORS[cat] || '#9ca3af';
              return (
                <div key={cat} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 5 }}>
                    <span style={{ color: '#f0ede8' }}>{cat}</span>
                    <span style={{ color }}>{fmt(amt)} <span style={{ color: '#5a5854', fontSize: 11 }}>({pct}%)</span></span>
                  </div>
                  <div style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 99, overflow: 'hidden' }}>
                    <div style={{ width: pct + '%', height: '100%', background: color, borderRadius: 99 }}></div>
                  </div>
                </div>
              );
            })}
        </div>

        {/* Monthly Net */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>Monthly Net Balance</div>
          <div style={{ position: 'relative', height: 200 }}>
            <Bar data={{
              labels: monthlyData.map(d => d.label),
              datasets: [{
                label: 'Net',
                data: monthlyData.map(d => d.net),
                backgroundColor: monthlyData.map(d => d.net >= 0 ? 'rgba(74,222,128,0.6)' : 'rgba(248,113,113,0.6)'),
                borderRadius: 4
              }]
            }} options={{
              responsive: true, maintainAspectRatio: false,
              plugins: { legend: { display: false } },
              scales: {
                x: { grid: { display: false }, ticks: { color: '#9a9690', font: { size: 11 } } },
                y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#9a9690', font: { size: 11 }, callback: v => '₹' + (v / 1000).toFixed(0) + 'k' } }
              }
            }} />
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '32px 40px', maxWidth: 1100 },
  title: { fontFamily: 'DM Serif Display, serif', fontSize: 32, color: '#f0ede8' },
  sub: { color: '#9a9690', fontSize: 14, marginTop: 4, marginBottom: 28 },
  card: { background: '#161616', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '20px 24px', marginBottom: 12 },
  cardTitle: { fontSize: 12, color: '#9a9690', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 16 },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  insightRow: { display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' },
  insightIcon: { width: 28, height: 28, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, flexShrink: 0 },
};