import React, { useEffect, useState } from 'react';

interface EventItem {
  id: number;
  title: string;
  description: string;
  created_at?: string;
}

export default function ModeratorEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/api/moderator/events', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setEvents(data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Ошибка загрузки мероприятий:', err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div style={{ textAlign: 'center', marginTop: '50px' }}>Загрузка...</div>;
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '30px 20px', minHeight: '85vh' }}>
      <div style={{ width: '100%', maxWidth: '700px' }}>
        
        <h1 style={{ marginBottom: '20px', fontSize: '24px', fontWeight: 'bold', textAlign: 'center' }}>
          Мои мероприятия
        </h1>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {events.length > 0 ? (
            events.map(event => (
              <div key={event.id} style={{ padding: '20px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                <h2 style={{ margin: '0 0 8px 0', fontSize: '18px', color: '#1e293b' }}>{event.title}</h2>
                <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#64748b' }}>{event.description}</p>
                <p style={{ margin: '0', fontSize: '12px', color: '#94a3b8' }}>
                  Дата: {event.created_at ? new Date(event.created_at).toLocaleDateString() : 'Не указана'}
                </p>
              </div>
            ))
          ) : (
            <div style={{ padding: '30px', background: '#fff', borderRadius: '8px', textAlign: 'center', color: '#94a3b8', border: '1px solid #e2e8f0' }}>
              У вас пока нет созданных мероприятий.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}