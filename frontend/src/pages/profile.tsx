import { useEffect, useState } from 'react';
import $api from '../services/api'; 

export default function Profile() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await $api.get('/auth/me'); 
        setUser(response.data);
      } catch (err: any) {
        console.error("Ошибка при получении профиля:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  if (loading) return <p>Загрузка данных профиля...</p>;
  if (!user) return <p>Не удалось загрузить данные профиля.</p>;

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Личный кабинет</h1>
      <div style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px' }}>
        <p><strong>ID:</strong> {user.id}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Роль:</strong> {user.role}</p>
        <p><strong>Статус:</strong> {user.is_active ? 'Активен' : 'Неактивен'}</p>
      </div>
    </div>
  );
}