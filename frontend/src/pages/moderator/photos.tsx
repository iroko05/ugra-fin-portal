import React, { useState } from 'react';

export default function ModeratorPhotosPage() {
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState('');

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    const data = new FormData();
    data.append('photo', file);

    const res = await fetch('http://localhost:5000/api/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      body: data
    });

    if (res.ok) {
      setMsg('Фото успешно загружено на сервер!');
      setFile(null);
    } else {
      setMsg('Ошибка загрузки фото');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: '500px', padding: '30px', background: '#fff', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)' }}>
        <h1 style={{ marginBottom: '20px', fontSize: '22px', fontWeight: 'bold' }}>Загрузка фото</h1>
        {msg && <p style={{ padding: '10px', background: '#eef2ff', color: '#4f46e5', marginBottom: '15px', borderRadius: '4px' }}>{msg}</p>}
        <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <input type="file" accept="image/*" onChange={e => e.target.files && setFile(e.target.files[0])} />
          <button type="submit" style={{ padding: '12px', background: '#4f46e5', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}>Загрузить</button>
        </form>
      </div>
    </div>
  );
}