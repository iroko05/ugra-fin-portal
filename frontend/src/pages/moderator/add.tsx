import React, { useState } from 'react';

export default function ModeratorAddEventPage() {
  const [form, setForm] = useState({ title: '', description: '', date: '', municipality_id: '' });
  const [photo, setPhoto] = useState<File | null>(null);
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData();
    data.append('title', form.title);
    data.append('description', form.description);
    data.append('date', form.date);
    data.append('municipality_id', form.municipality_id);
    if (photo) data.append('photo', photo);

    const res = await fetch('http://localhost:5000/api/moderator/events', {
      method: 'POST',
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      body: data
    });

    if (res.ok) {
      setMsg('Мероприятие успешно добавлено, права подтверждены, лог записан!');
      setForm({ title: '', description: '', date: '', municipality_id: '' });
      setPhoto(null);
    } else {
      setMsg('Ошибка при добавлении мероприятия');
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '700px' }}>
      <h1>Добавить мероприятие</h1>
      {msg && <p style={{ padding: '10px', background: '#eef2ff', color: '#4f46e5', marginBottom: '15px', borderRadius: '4px' }}>{msg}</p>}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <input type="text" placeholder="Название" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
        <textarea placeholder="Описание" value={form.description} onChange={e => setForm({...form, description: e.target.value})} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
        <input type="datetime-local" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
        <input type="number" placeholder="ID Муниципалитета" value={form.municipality_id} onChange={e => setForm({...form, municipality_id: e.target.value})} required style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px' }}>Прикрепить фото (необязательно):</label>
          <input type="file" onChange={e => e.target.files && setPhoto(e.target.files[0])} />
        </div>
        <button type="submit" style={{ padding: '12px', background: '#4f46e5', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}>Сохранить</button>
      </form>
    </div>
  );
}