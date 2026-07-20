import React, { useEffect, useState } from 'react';

export default function ModeratorAddEventPage() {
  const [form, setForm] = useState({ title: '', description: '', date: '', municipality_id: '' });
  const [municipalities, setMunicipalities] = useState<any[]>([]);
  const [photo, setPhoto] = useState<File | null>(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    // Загружаем список муниципалитетов для выбора названия
    fetch('http://localhost:5000/api/municipalities', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
      .then(res => res.json())
      .then(data => setMunicipalities(Array.isArray(data) ? data : []))
      .catch(err => console.error(err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData();
    data.append('title', form.title);
    data.append('description', form.description);
    data.append('date', form.date);
    data.append('municipality_id', form.municipality_id);
    if (photo) data.append('photo', photo);

    try {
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
          Добавить мероприятие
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

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, marginBottom: '6px', color: '#374151' }}>
              Название
            </label>
            <input
              type="text"
              placeholder="Введите название мероприятия"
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
              placeholder="Введите описание"
              value={form.description}
              onChange={e => setForm({...form, description: e.target.value})}
              rows={4}
              style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #D1D5DB', fontSize: '14px', outline: 'none', resize: 'vertical' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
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

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, marginBottom: '6px', color: '#374151' }}>
                Муниципалитет
              </label>
              <select
                value={form.municipality_id}
                onChange={e => setForm({...form, municipality_id: e.target.value})}
                required
                style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #D1D5DB', fontSize: '14px', backgroundColor: 'white', outline: 'none' }}
              >
                <option value="">-- Выберите муниципалитет --</option>
                {municipalities.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, marginBottom: '6px', color: '#374151' }}>
              Фотография (необязательно)
            </label>
            <div style={{
              border: '2px dashed #D1D5DB',
              padding: '16px',
              borderRadius: '6px',
              textAlign: 'center',
              backgroundColor: '#F9FAFB'
            }}>
              <input
                type="file"
                accept="image/*"
                onChange={e => e.target.files && setPhoto(e.target.files[0])}
                style={{ fontSize: '14px', width: '100%' }}
              />
              {photo && <p style={{ fontSize: '12px', color: '#4F46E5', marginTop: '8px' }}>Выбран файл: {photo.name}</p>}
            </div>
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
            Сохранить
          </button>
        </form>
      </div>
    </div>
  );
}