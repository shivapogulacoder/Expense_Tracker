import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') await login(email, password);
      else await signup(email, password, name);
      navigate('/');
    } catch (err) {
      setError(err.message.replace('Firebase: ', '').replace(/\(auth.*\)/, ''));
    }
    setLoading(false);
  }

  return (
    <div style={styles.page}>
      <div style={styles.left}>
        <div style={styles.logo}>₹</div>
        <h1 style={styles.brand}>Expense<br />Tracker</h1>
        <p style={styles.tagline}>Know where every rupee goes.</p>
        <div style={styles.feats}>
          {['Track income & expenses', 'Monthly budget insights', 'Visual analytics', 'Export CSV & PDF'].map(f => (
            <div key={f} style={styles.feat}>
              <span style={styles.dot}></span>{f}
            </div>
          ))}
        </div>
      </div>

      <div style={styles.right}>
        <div style={styles.card}>
          <h2 style={styles.title}>{mode === 'login' ? 'Welcome back' : 'Create account'}</h2>
          <p style={styles.sub}>{mode === 'login' ? 'Sign in to your account' : 'Start tracking your finances'}</p>

          {error && <div style={styles.error}>{error}</div>}

          <form onSubmit={handleSubmit} style={styles.form}>
            {mode === 'signup' && (
              <div style={styles.field}>
                <label style={styles.label}>Full name</label>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" required />
              </div>
            )}
            <div style={styles.field}>
              <label style={styles.label}>Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@email.com" required />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
            </div>
            <button type="submit" style={styles.btn} disabled={loading}>
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <p style={styles.toggle}>
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <span style={styles.link} onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}>
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { display: 'flex', minHeight: '100vh', background: '#0f0f0f' },
  left: { flex: 1, padding: '60px', display: 'flex', flexDirection: 'column', justifyContent: 'center', background: '#0a0a0a', borderRight: '1px solid rgba(255,255,255,0.06)' },
  logo: { fontSize: 40, color: '#c8b89a', fontFamily: 'DM Serif Display, serif', marginBottom: 16 },
  brand: { fontFamily: 'DM Serif Display, serif', fontSize: 48, color: '#f0ede8', lineHeight: 1.1, marginBottom: 16 },
  tagline: { color: '#9a9690', fontSize: 16, marginBottom: 40 },
  feats: { display: 'flex', flexDirection: 'column', gap: 12 },
  feat: { display: 'flex', alignItems: 'center', gap: 10, color: '#9a9690', fontSize: 14 },
  dot: { width: 6, height: 6, borderRadius: '50%', background: '#c8b89a', flexShrink: 0 },
  right: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 },
  card: { width: '100%', maxWidth: 400 },
  title: { fontFamily: 'DM Serif Display, serif', fontSize: 32, color: '#f0ede8', marginBottom: 6 },
  sub: { color: '#9a9690', fontSize: 14, marginBottom: 32 },
  error: { background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.2)', color: '#f87171', padding: '10px 14px', borderRadius: 8, marginBottom: 20, fontSize: 13 },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  field: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: 12, color: '#9a9690', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' },
  btn: { background: '#c8b89a', color: '#0f0f0f', padding: '12px', borderRadius: 8, fontWeight: 600, fontSize: 15, marginTop: 8, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' },
  toggle: { color: '#9a9690', fontSize: 13, marginTop: 24, textAlign: 'center' },
  link: { color: '#c8b89a', cursor: 'pointer', textDecoration: 'underline' }
};