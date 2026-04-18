import React, { useState } from 'react';
import { useEntries } from '../hooks/useEntries';
import { CATEGORIES, INCOME_CATEGORIES } from '../utils/helpers';
import { format } from 'date-fns';

export default function AddEntry() {
  const { addEntry } = useEntries();
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [desc, setDesc] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const cats = type === 'income' ? INCOME_CATEGORIES : CATEGORIES;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!amount || !date || !desc.trim()) { setError('Please fill all fields.'); return; }
    if (isNaN(amount) || Number(amount) <= 0) { setError('Enter a valid amount.'); return; }
    setLoading(true);
    setError('');
    try {
      await addEntry({ type, amount: Number(amount), category, date, desc: desc.trim() });
      setSuccess('Entry added successfully!');
      setAmount('');
      setDesc('');
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Failed to save. Check your internet connection.');
    }
    setLoading(false);
  }

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Add Entry</h1>
      <p style={styles.sub}>Log a new income or expense</p>

      <div style={styles.card}>
        {/* Type Toggle */}
        <div style={styles.toggle}>
          {['expense', 'income'].map(t => (
            <button key={t} onClick={() => { setType(t); setCategory(t === 'income' ? 'Salary' : 'Food'); }}
              style={{ ...styles.toggleBtn, ...(type === t ? styles.toggleActive(t) : {}) }}>
              {t === 'expense' ? '↑ Expense' : '↓ Income'}
            </button>
          ))}
        </div>

        {success && <div style={styles.success}>{success}</div>}
        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.row}>
            <div style={styles.field}>
              <label style={styles.label}>Amount (₹) *</label>
              <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
                placeholder="0.00" min="0" step="0.01" required />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Date *</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} required />
            </div>
          </div>

          <div style={styles.row}>
            <div style={styles.field}>
              <label style={styles.label}>Category *</label>
              <select value={category} onChange={e => setCategory(e.target.value)}>
                {cats.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Description *</label>
              <input value={desc} onChange={e => setDesc(e.target.value)} placeholder="e.g. Grocery shopping" />
            </div>
          </div>

          <button type="submit" disabled={loading} style={styles.btn}>
            {loading ? 'Saving…' : `Add ${type === 'income' ? 'Income' : 'Expense'}`}
          </button>
        </form>
      </div>

      {/* Quick Tips */}
      <div style={styles.tips}>
        <div style={styles.tipTitle}>Quick tips</div>
        <div style={styles.tipList}>
          {['Use descriptive names to track patterns', 'Log entries daily for best accuracy', 'Categorise correctly for better insights'].map(t => (
            <div key={t} style={styles.tip}><span style={styles.tipDot}></span>{t}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '32px 40px', maxWidth: 720 },
  title: { fontFamily: 'DM Serif Display, serif', fontSize: 32, color: '#f0ede8' },
  sub: { color: '#9a9690', fontSize: 14, marginTop: 4, marginBottom: 28 },
  card: { background: '#161616', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: '28px 32px', marginBottom: 20 },
  toggle: { display: 'flex', gap: 0, marginBottom: 28, background: '#0f0f0f', borderRadius: 10, padding: 4 },
  toggleBtn: { flex: 1, padding: '10px', borderRadius: 8, border: 'none', background: 'transparent', color: '#9a9690', fontSize: 14, fontWeight: 500, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' },
  toggleActive: (t) => ({ background: t === 'income' ? 'rgba(74,222,128,0.12)' : 'rgba(248,113,113,0.12)', color: t === 'income' ? '#4ade80' : '#f87171' }),
  success: { background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.2)', color: '#4ade80', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 16 },
  error: { background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.2)', color: '#f87171', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 16 },
  form: { display: 'flex', flexDirection: 'column', gap: 18 },
  row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  field: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: 11, color: '#9a9690', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 500 },
  btn: { background: '#c8b89a', color: '#0f0f0f', padding: '13px', borderRadius: 10, fontWeight: 600, fontSize: 15, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', marginTop: 4 },
  tips: { background: '#161616', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '18px 22px' },
  tipTitle: { fontSize: 12, color: '#5a5854', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 },
  tipList: { display: 'flex', flexDirection: 'column', gap: 8 },
  tip: { display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#9a9690' },
  tipDot: { width: 4, height: 4, borderRadius: '50%', background: '#c8b89a', flexShrink: 0 },
};