import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';

export default function AdminStatisticsPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('http://localhost:5000/api/admin/statistics', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (e) {
        console.error('Ошибка загрузки статистики', e);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <DashboardLayout>
      <div style={{ maxWidth: '900px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: '#1F2937' }}>
          Аналитика и статистика портала
        </h1>

        {loading ? (
          <p>Загрузка аналитики...</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#6B7280' }}>Всего пользователей</p>
              <h2 style={{ margin: 0, fontSize: '28px', color: '#4F46E5' }}>{stats?.totalUsers || 0}</h2>
            </div>

            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#6B7280' }}>Муниципалитетов</p>
              <h2 style={{ margin: 0, fontSize: '28px', color: '#059669' }}>{stats?.totalMunicipalities || 0}</h2>
            </div>

            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#6B7280' }}>Мероприятий</p>
              <h2 style={{ margin: 0, fontSize: '28px', color: '#D97706' }}>{stats?.totalEvents || 0}</h2>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}