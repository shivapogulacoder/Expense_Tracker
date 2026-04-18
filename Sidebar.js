import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { to: '/', label: 'Dashboard', icon: '◈' },
  { to: '/transactions', label: 'Transactions', icon: '↕' },
  { to: '/add', label: 'Add Entry', icon: '+' },
  { to: '/insights', label: 'Insights', icon: '◉' },
  { to: '/reports', label: 'Reports', icon: '▦' },
  { to: '/settings', label: 'Settings', icon: '⚙' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/auth');
  }

  const initials = user?.displayName
    ? user.displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.[0].toUpperCase() || '?';

  return (
    <aside style={styles.sidebar}>
      <div style={styles.logo}>
        <span style={styles.logoIcon}>₹</span>
        <span style={styles.logoText}>Trackr</span>
      </div>

      <nav style={styles.nav}>
        {NAV.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            style={({ isActive }) => ({ ...styles.link, ...(isActive ? styles.active : {}) })}
          >
            <span style={styles.icon}>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div style={styles.bottom}>
        <div style={styles.user}>
          <div style={styles.avatar}>{initials}</div>
          <div>
            <div style={styles.userName}>{user?.displayName || 'User'}</div>
            <div style={styles.userEmail}>{user?.email}</div>
          </div>
        </div>
        <button style={styles.logoutBtn} onClick={handleLogout}>Sign out</button>
      </div>
    </aside>
  );
}

const styles = {
  sidebar: { width: 220, background: '#0a0a0a', borderRight: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', height: '100vh', position: 'fixed', left: 0, top: 0, padding: '24px 0' },
  logo: { display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px', marginBottom: 32 },
  logoIcon: { fontSize: 24, color: '#c8b89a', fontFamily: 'DM Serif Display, serif' },
  logoText: { fontFamily: 'DM Serif Display, serif', fontSize: 22, color: '#f0ede8' },
  nav: { flex: 1, display: 'flex', flexDirection: 'column', gap: 2, padding: '0 10px' },
  link: { display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 8, color: '#9a9690', fontSize: 14, textDecoration: 'none', transition: 'all 0.15s' },
  active: { background: 'rgba(200,184,154,0.1)', color: '#c8b89a' },
  icon: { fontSize: 14, width: 18, textAlign: 'center', flexShrink: 0 },
  bottom: { padding: '0 10px', display: 'flex', flexDirection: 'column', gap: 12 },
  user: { display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: 'rgba(255,255,255,0.04)', borderRadius: 8 },
  avatar: { width: 32, height: 32, borderRadius: '50%', background: 'rgba(200,184,154,0.2)', color: '#c8b89a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600, flexShrink: 0 },
  userName: { fontSize: 13, color: '#f0ede8', fontWeight: 500, maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  userEmail: { fontSize: 11, color: '#5a5854', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  logoutBtn: { background: 'transparent', border: '1px solid rgba(255,255,255,0.08)', color: '#9a9690', padding: '8px 12px', borderRadius: 8, fontSize: 13, width: '100%', cursor: 'pointer' }
};