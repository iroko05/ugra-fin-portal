import React, { useEffect, useState } from 'react';

interface EventItem {
  id: number;
  title: string;
  description: string;
  created_at?: string;
}

interface StatsData {
  municipality_name: string;
  municipality_id: string;
  total_events: number;
  events: EventItem[];
}

export default function ModeratorStatisticsPage() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/api/moderator/stats', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Ошибка загрузки статистики:', err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div style={{ textAlign: 'center', marginTop: '50px' }}>Загрузка...</div>;
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '85vh', padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: '700px', padding: '30px', background: '#fff', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)' }}>
        
        <h1 style={{ marginBottom: '20px', fontSize: '24px', fontWeight: 'bold', textAlign: 'center' }}>
          Статистика муниципалитета
        </h1>

        {/* Общая информация */}
        <div style={{ background: '#f8fafc', padding: '15px 20px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #e2e8f0' }}>
          <p style={{ margin: '5px 0', fontSize: '16px' }}><strong>Муниципалитет:</strong> {stats?.municipality_name || 'Не назначен'}</p>
          <p style={{ margin: '5px 0', fontSize: '16px' }}><strong>ID муниципалитета:</strong> {stats?.municipality_id || '—'}</p>
          <p style={{ margin: '5px 0', fontSize: '16px' }}><strong>Всего мероприятий:</strong> {stats?.total_events || 0}</p>
        </div>

        {/* Список мероприятий */}
        <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '15px' }}>Мероприятия муниципалитета:</h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '400px', overflowY: 'auto' }}>
          {stats?.events && stats.events.length > 0 ? (
            stats.events.map(event => (
              <div key={event.id} style={{ padding: '15px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '6px' }}>
                <h3 style={{ margin: '0 0 5px 0', fontSize: '16px', color: '#1e293b' }}>{event.title}</h3>
                <p style={{ margin: '0', fontSize: '14px', color: '#64748b' }}>{event.description}</p>
              </div>
            ))
          ) : (
            <p style={{ color: '#94a3b8', textAlign: 'center', padding: '10px' }}>В данном муниципалитете пока нет мероприятий.</p>
          )}
        </div>

      </div>
    </div>
  );
}