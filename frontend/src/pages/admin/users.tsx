import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('USER');

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/admin/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (e) {
      console.error('Ошибка загрузки пользователей', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ email, password, role })
      });
      if (res.ok) {
        setEmail('');
        setPassword('');
        setRole('USER');
        fetchUsers();
      } else {
        const err = await res.json();
        alert(err.message || 'Ошибка создания пользователя');
      }
    } catch (e) {
      alert('Ошибка соединения с сервером');
    }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/admin/users/${userId}/role`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ role: newRole })
      });
      if (res.ok) {
        fetchUsers();
      } else {
        alert('Ошибка при смене роли');
      }
    } catch (e) {
      alert('Ошибка соединения');
    }
  };

  return (
    <DashboardLayout>
      <div style={{ maxWidth: '1000px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: '#1F2937' }}>
          Создание пользователей и назначение ролей
        </h1>

        {/* Форма создания пользователя */}
        <form onSubmit={handleCreateUser} style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', marginBottom: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: '1', minWidth: '200px' }}>
            <label style={{ fontSize: '13px', fontWeight: '500', color: '#374151' }}>Email</label>
            <input type="email" placeholder="user@ugra-fin.ru" value={email} onChange={e => setEmail(e.target.value)} required style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #D1D5DB' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: '1', minWidth: '150px' }}>
            <label style={{ fontSize: '13px', fontWeight: '500', color: '#374151' }}>Пароль</label>
            <input type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #D1D5DB' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '130px' }}>
            <label style={{ fontSize: '13px', fontWeight: '500', color: '#374151' }}>Роль</label>
            <select value={role} onChange={e => setRole(e.target.value)} style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #D1D5DB', backgroundColor: 'white' }}>
              <option value="USER">USER</option>
              <option value="MODERATOR">MODERATOR</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>
          <button type="submit" style={{ backgroundColor: '#4F46E5', color: 'white', border: 'none', padding: '9px 16px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', height: '38px' }}>
            Создать
          </button>
        </form>

        {loading ? (
          <p>Загрузка...</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <thead>
              <tr style={{ backgroundColor: '#F3F4F6', textAlign: 'left', borderBottom: '1px solid #E5E7EB' }}>
                <th style={{ padding: '12px' }}>Email</th>
                <th style={{ padding: '12px' }}>Роль</th>
                <th style={{ padding: '12px' }}>Статус</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} style={{ borderBottom: '1px solid #E5E7EB' }}>
                  <td style={{ padding: '12px' }}>{u.email}</td>
                  <td style={{ padding: '12px' }}>
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      style={{ padding: '6px 8px', borderRadius: '6px', border: '1px solid #D1D5DB', fontWeight: 'bold', color: '#4F46E5', backgroundColor: '#F9FAFB', cursor: 'pointer' }}
                    >
                      <option value="USER">USER</option>
                      <option value="MODERATOR">MODERATOR</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                  <td style={{ padding: '12px' }}>{u.is_active ? 'Активен' : 'Заблокирован'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
  );
}