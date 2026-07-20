import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [role, setRole] = useState<string>('USER');
  const [userEmail, setUserEmail] = useState<string>('');

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        if (parsed.role) setRole(parsed.role);
        if (parsed.email) setUserEmail(parsed.email);
      } catch (e) {
        console.error('Ошибка чтения данных пользователя', e);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  return (
    <div style={styles.container}>
      {/* Боковая панель */}
      <aside style={styles.sidebar}>
        <div>
          <div style={styles.logoContainer}>
            <h2 style={styles.logo}>РЦФГ</h2>
            <span style={styles.badge}>
              {role === 'ADMIN' ? 'Админ' : role === 'MODERATOR' ? 'Модератор' : 'Студент'}
            </span>
          </div>
          <p style={styles.userEmail}>{userEmail}</p>
        </div>

        <nav style={styles.nav}>
          {role === 'ADMIN' ? (
            /* --- Административная панель --- */
            <>
              <button onClick={() => router.push('/admin/users')} style={styles.navItem}>Пользователи</button>
              <button onClick={() => router.push('/admin/municipalities')} style={styles.navItem}>Муниципалитеты</button>
              <button onClick={() => router.push('/admin/events')} style={styles.navItem}>Мероприятия</button>
              <button onClick={() => router.push('/admin/statistics')} style={styles.navItem}>Статистика</button>
              <button onClick={() => router.push('/admin/logs')} style={styles.navItem}>Журналы действий</button>
              <button onClick={() => router.push('/admin/settings')} style={styles.navItem}>Настройки</button>
            </>
          ) : role === 'MODERATOR' ? (
            /* --- Кабинет модератора --- */
            <>
              <button onClick={() => router.push('/moderator/events')} style={styles.navItem}>Мои мероприятия</button>
              <button onClick={() => router.push('/moderator/events/add')} style={styles.navItem}>Добавить мероприятие</button>
              <button onClick={() => router.push('/moderator/events/edit')} style={styles.navItem}>Редактирование мероприятия</button>
              <button onClick={() => router.push('/moderator/photos')} style={styles.navItem}>Загрузка фото</button>
              <button onClick={() => router.push('/moderator/statistics')} style={styles.navItem}>Статистика муниципалитета</button>
            </>
          ) : (
            /* --- Обычный пользователь (Студент) --- */
            <>
              <button onClick={() => router.push('/dashboard')} style={styles.navItem}>Главная</button>
              <button onClick={() => router.push('/dashboard/tests')} style={styles.navItem}>Мои тесты</button>
              <button onClick={() => router.push('/dashboard/profile')} style={styles.navItem}>Профиль</button>
            </>
          )}
        </nav>

        <button onClick={handleLogout} style={styles.logoutBtn}>Выйти</button>
      </aside>

      {/* Основная область */}
      <main style={styles.main}>
        {children}
      </main>
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  container: { display: 'flex', minHeight: '100vh', backgroundColor: '#F9FAFB', fontFamily: 'sans-serif' },
  sidebar: { width: '270px', backgroundColor: '#1E293B', padding: '24px', display: 'flex', flexDirection: 'column', color: 'white' },
  logoContainer: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' },
  logo: { fontSize: '20px', fontWeight: 'bold', color: '#60A5FA', margin: 0 },
  badge: { fontSize: '10px', backgroundColor: '#3B82F6', color: 'white', padding: '2px 6px', borderRadius: '4px', textTransform: 'uppercase', fontWeight: 'bold' },
  userEmail: { fontSize: '12px', color: '#94A3B8', marginBottom: '24px', wordBreak: 'break-all' },
  nav: { display: 'flex', flexDirection: 'column', gap: '8px', flexGrow: 1 },
  navItem: { background: 'none', border: 'none', color: '#CBD5E1', fontSize: '14px', textAlign: 'left', cursor: 'pointer', padding: '10px 12px', borderRadius: '6px', transition: 'background 0.2s' },
  logoutBtn: { background: '#EF4444', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', cursor: 'pointer', marginTop: 'auto' },
  main: { flexGrow: 1, padding: '32px' },
};