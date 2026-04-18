import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { BUDGETS_DEFAULT } from '../utils/helpers';

export default function Settings() {
  const { user } = useAuth();
  const [budgets, setBudgets] = useState(BUDGETS_DEFAULT);
  const [saved, setSaved] = useState(false);

  function handleSave() {
    localStorage.setItem('budgets', JSON.stringify(budgets));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Settings</h1>
      <p style={styles.sub}>Manage your preferences</p>

      {/* Profile */}
      <div style={styles.card}>
        <div style={styles.cardTitle}>Profile</div>
        <div style={styles.profileRow}>
          <div style={styles.avatar}>{(user?.displayName || user?.email || '?')[0].toUpperCase()}</div>
          <div>
            <div style={{ color: '#f0ede8', fontSize: 16, fontWeight: 500 }}>{user?.displayName || 'User'}</div>
            <div style={{ color: '#9a9690', fontSize: 13, marginTop: 2 }}>{user?.email}</div>
          </div>
        </div>
      </div>

      {/* Budget Settings */}
      <div style={styles.card}>
        <div style={styles.cardTitle}>Monthly Budgets (₹)</div>
        <p style={{ color: '#9a9690', fontSize: 13, marginBottom: 20 }}>
          Set your spending limits per category. These control the budget progress bars.
        </p>
        <div style={styles.budgetGrid}>
          {Object.entries(budgets).map(([cat, val]) => (
            <div key={cat} style={styles.budgetField}>
              <label style={styles.label}>{cat}</label>
              <input
                type="number"
                value={val}
                min="0"
                onChange={e => setBudgets(prev => ({ ...prev, [cat]: Number(e.target.value) }))}
              />
            </div>
          ))}
        </div>
        {saved && <div style={styles.success}>Budgets saved!</div>}
        <button style={styles.btn} onClick={handleSave}>Save Budgets</button>
      </div>

      {/* About */}
      <div style={styles.card}>
        <div style={styles.cardTitle}>About</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, color: '#9a9690' }}>
          <div style={styles.aboutRow}><span>App</span><span style={{ color: '#f0ede8' }}>Expense Tracker</span></div>
          <div style={styles.aboutRow}><span>Version</span><span style={{ color: '#f0ede8' }}>1.0.0</span></div>
          <div style={styles.aboutRow}><span>Stack</span><span style={{ color: '#f0ede8' }}>React + Firebase + Chart.js</span></div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '32px 40px', maxWidth: 700 },
  title: { fontFamily: 'DM Serif Display, serif', fontSize: 32, color: '#f0ede8' },
  sub: { color: '#9a9690', fontSize: 14, marginTop: 4, marginBottom: 28 },
  card: { background: '#161616', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '22px 26px', marginBottom: 12 },
  cardTitle: { fontSize: 12, color: '#9a9690', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 18 },
  profileRow: { display: 'flex', alignItems: 'center', gap: 14 },
  avatar: { width: 48, height: 48, borderRadius: '50%', background: 'rgba(200,184,154,0.15)', color: '#c8b89a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 600 },
  budgetGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20 },
  budgetField: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: 11, color: '#9a9690', textTransform: 'uppercase', letterSpacing: '0.06em' },
  success: { background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.2)', color: '#4ade80', padding: '8px 14px', borderRadius: 8, fontSize: 13, marginBottom: 14 },
  btn: { background: '#c8b89a', color: '#0f0f0f', padding: '10px 22px', borderRadius: 8, fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' },
  aboutRow: { display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' },
};