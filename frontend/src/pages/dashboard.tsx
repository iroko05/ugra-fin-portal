import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import DashboardLayout from '../components/layout/DashboardLayout';

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
    } else {
      setLoading(false);
    }
  }, [router]);

  if (loading) return <div>Загрузка...</div>;

  return (
    <DashboardLayout>
      <div style={styles.grid}>
        {/* Карточки статистики */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Пройдено тестов</h3>
          <p style={styles.cardValue}>12</p>
        </div>
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Средний балл</h3>
          <p style={styles.cardValue}>4.8</p>
        </div>
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Рейтинг</h3>
          <p style={styles.cardValue}>#45</p>
        </div>
      </div>
      
      <div style={styles.welcomeCard}>
        <h2>Добро пожаловать, пользователь!</h2>
        <p>Выберите тест из списка ниже, чтобы продолжить обучение финансовой грамотности.</p>
      </div>
    </DashboardLayout>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  grid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '32px' },
  card: { backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  cardTitle: { fontSize: '14px', color: '#6B7280', margin: '0 0 8px 0' },
  cardValue: { fontSize: '28px', fontWeight: 'bold', margin: 0 },
  welcomeCard: { backgroundColor: 'white', padding: '32px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }
};