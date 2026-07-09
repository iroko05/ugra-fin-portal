import React from 'react';
import { useRouter } from 'next/router';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('token');
    router.push('/login');
  };

  return (
    <div style={styles.container}>
      {/* Боковая панель */}
      <aside style={styles.sidebar}>
        <h2 style={styles.logo}>РЦФГ</h2>
        <nav style={styles.nav}>
          <button style={styles.navItem}>Главная</button>
          <button style={styles.navItem}>Мои тесты</button>
          <button style={styles.navItem}>Профиль</button>
        </nav>
        <button onClick={handleLogout} style={styles.logoutBtn}>Выйти</button>
      </aside>

      {/* Основная область */}
      <main style={styles.main}>
        <header style={styles.header}>
          <h1 style={styles.pageTitle}>Панель управления</h1>
        </header>
        {children}
      </main>
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  container: { display: 'flex', minHeight: '100vh', backgroundColor: '#F9FAFB', fontFamily: 'sans-serif' },
  sidebar: { width: '240px', backgroundColor: '#1E293B', padding: '24px', display: 'flex', flexDirection: 'column', color: 'white' },
  logo: { fontSize: '20px', fontWeight: 'bold', marginBottom: '40px', color: '#60A5FA' },
  nav: { display: 'flex', flexDirection: 'column', gap: '16px', flexGrow: 1 },
  navItem: { background: 'none', border: 'none', color: '#CBD5E1', fontSize: '16px', textAlign: 'left', cursor: 'pointer', padding: '8px 0' },
  logoutBtn: { background: '#EF4444', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', cursor: 'pointer', marginTop: 'auto' },
  main: { flexGrow: 1, padding: '32px' },
  header: { marginBottom: '32px' },
  pageTitle: { fontSize: '24px', fontWeight: 'bold', color: '#111827' }
};