import React, { useEffect, useState } from 'react';

export default function ModeratorEditEventPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [form, setForm] = useState({ title: '', description: '', date: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetch('http://localhost:5000/api/moderator/events', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
      .then(res => res.json())
      .then(data => setEvents(Array.isArray(data) ? data : []))
      .catch(err => console.error(err));
  }, []);

  const handleSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedId(id);
    const ev = events.find(item => item.id == id);
    if (ev) {
      setForm({ title: ev.title || '', description: ev.description || '', date: ev.date ? ev.date.slice(0, 16) : '' });
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;

    try {
      const res = await fetch(`http://localhost:5000/api/events/${selectedId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(form)
      });

      if (res.ok) {
        setMsg('Мероприятие успешно обновлено!');
      } else {
        setMsg('Ошибка при обновлении мероприятия');
      }
    } catch (err) {
      console.error(err);
      setMsg('Ошибка соединения с сервером');
    }
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '85vh',
      backgroundColor: '#F9FAFB',
      padding: '20px'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '650px',
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '12px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05), 0 1px 3px rgba(0, 0, 0, 0.1)'
      }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px', color: '#1F2937', textAlign: 'center' }}>
          Редактирование мероприятия
        </h1>

        {msg && (
          <div style={{
            padding: '12px',
            backgroundColor: msg.includes('успешно') ? '#DEF7EC' : '#FDE8E8',
            color: msg.includes('успешно') ? '#03543F' : '#9B1C1C',
            marginBottom: '20px',
            borderRadius: '6px',
            fontSize: '14px',
            textAlign: 'center'
          }}>
            {msg}
          </div>
        )}

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, marginBottom: '6px', color: '#374151' }}>
            Выберите мероприятие для редактирования:
          </label>
          <select
            onChange={handleSelect}
            value={selectedId}
            style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #D1D5DB', fontSize: '14px', backgroundColor: 'white', outline: 'none' }}
          >
            <option value="">-- Выберите мероприятие --</option>
            {events.map(ev => (
              <option key={ev.id} value={ev.id}>{ev.title}</option>
            ))}
          </select>
        </div>

        {selectedId && (
          <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, marginBottom: '6px', color: '#374151' }}>
                Название
              </label>
              <input
                type="text"
                value={form.title}
                onChange={e => setForm({...form, title: e.target.value})}
                required
                style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #D1D5DB', fontSize: '14px', outline: 'none' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, marginBottom: '6px', color: '#374151' }}>
                Описание
              </label>
              <textarea
                value={form.description}
                onChange={e => setForm({...form, description: e.target.value})}
                rows={4}
                style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #D1D5DB', fontSize: '14px', outline: 'none', resize: 'vertical' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, marginBottom: '6px', color: '#374151' }}>
                Дата и время
              </label>
              <input
                type="datetime-local"
                value={form.date}
                onChange={e => setForm({...form, date: e.target.value})}
                required
                style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #D1D5DB', fontSize: '14px', outline: 'none' }}
              />
            </div>

            <button
              type="submit"
              style={{
                marginTop: '10px',
                padding: '14px',
                backgroundColor: '#4F46E5',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '16px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Обновить
            </button>
          </form>
        )}
      </div>
    </div>
  );
}