import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';

export default function AdminMunicipalitiesPage() {
  const [municipalities, setMunicipalities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const fetchMunicipalities = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/municipalities', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMunicipalities(data);
      }
    } catch (e) {
      console.error('Ошибка загрузки муниципалитетов', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMunicipalities();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/municipalities', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: newName })
      });

      if (res.ok) {
        setNewName('');
        fetchMunicipalities();
      }
    } catch (e) {
      alert('Ошибка при создании муниципалитета');
    }
  };

  const handleUpdate = async (id: string) => {
    if (!editingName.trim()) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/municipalities/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: editingName })
      });

      if (res.ok) {
        setEditingId(null);
        setEditingName('');
        fetchMunicipalities();
      } else {
        alert('Ошибка при обновлении');
      }
    } catch (e) {
      alert('Ошибка соединения');
    }
  };

  return (
    <DashboardLayout>
      <div style={{ maxWidth: '800px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: '#1F2937' }}>
          Редактирование муниципалитетов
        </h1>

        {/* Форма добавления */}
        <form onSubmit={handleCreate} style={{ display: 'flex', gap: '10px', marginBottom: '24px' }}>
          <input
            type="text"
            placeholder="Новый муниципалитет (например, Ханты-Мансийск)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            style={{ flexGrow: 1, padding: '10px 12px', borderRadius: '6px', border: '1px solid #D1D5DB', fontSize: '14px' }}
          />
          <button
            type="submit"
            style={{ backgroundColor: '#4F46E5', color: 'white', border: 'none', padding: '10px 16px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            Добавить
          </button>
        </form>

        {loading ? (
          <p>Загрузка...</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <thead>
              <tr style={{ backgroundColor: '#F3F4F6', textAlign: 'left', borderBottom: '1px solid #E5E7EB' }}>
                <th style={{ padding: '12px' }}>Наименование</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Действия</th>
              </tr>
            </thead>
            <tbody>
              {municipalities.map((m) => (
                <tr key={m.id} style={{ borderBottom: '1px solid #E5E7EB' }}>
                  <td style={{ padding: '12px' }}>
                    {editingId === m.id ? (
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        style={{ padding: '6px', borderRadius: '4px', border: '1px solid #D1D5DB', width: '100%' }}
                      />
                    ) : (
                      <span style={{ fontWeight: '500', color: '#1F2937' }}>{m.name}</span>
                    )}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right' }}>
                    {editingId === m.id ? (
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button onClick={() => handleUpdate(m.id)} style={{ backgroundColor: '#10B981', color: 'white', border: 'none', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>Сохранить</button>
                        <button onClick={() => setEditingId(null)} style={{ backgroundColor: '#6B7280', color: 'white', border: 'none', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>Отмена</button>
                      </div>
                    ) : (
                      <button onClick={() => { setEditingId(m.id); setEditingName(m.name); }} style={{ backgroundColor: '#3B82F6', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>Редактировать</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
  );
}