import React from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Signed out successfully.');
    navigate('/login');
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>
        <div style={styles.brand}>
          <div style={styles.logo}>✦</div>
          <span style={styles.brandName}>TaskFlow</span>
        </div>
        <div style={styles.right}>
          <div style={styles.userInfo}>
            <div style={styles.avatar}>{user?.name?.charAt(0).toUpperCase()}</div>
            <div style={styles.userDetails}>
              <span style={styles.userName}>{user?.name}</span>
              <span style={styles.userEmail}>{user?.email}</span>
            </div>
          </div>
          <div style={styles.divider} />
          <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Sign out</button>
        </div>
      </div>
    </nav>
  );
}

const styles: Record<string, React.CSSProperties> = {
  nav: { background: 'rgba(17,17,24,0.8)', borderBottom: '1px solid var(--border)', backdropFilter: 'blur(12px)', position: 'sticky', top: 0, zIndex: 50 },
  inner: { maxWidth: '1200px', margin: '0 auto', padding: '0 24px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  brand: { display: 'flex', alignItems: 'center', gap: '10px' },
  logo: { width: '30px', height: '30px', background: 'var(--accent)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', color: '#fff' },
  brandName: { fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem' },
  right: { display: 'flex', alignItems: 'center', gap: '16px' },
  userInfo: { display: 'flex', alignItems: 'center', gap: '10px' },
  avatar: { width: '32px', height: '32px', borderRadius: '50%', background: 'var(--accent-soft2)', border: '1px solid var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent)' },
  userDetails: { display: 'flex', flexDirection: 'column', lineHeight: 1.3 },
  userName: { fontSize: '0.85rem', fontWeight: 600, color: 'var(--text)' },
  userEmail: { fontSize: '0.72rem', color: 'var(--text-3)' },
  divider: { width: '1px', height: '24px', background: 'var(--border)' },
};
