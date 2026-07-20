'use client';

import { useState, useEffect } from 'react';

interface Municipality {
  id: string;
  name: string;
}

interface EventItem {
  id: string;
  title: string;
  description: string;
  status: string;
  municipality_name: string;
  location: string;
  event_date: string;
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [municipalityId, setMunicipalityId] = useState('');
  const [location, setLocation] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [status, setStatus] = useState('planned');
  
  const [isOpen, setIsOpen] = useState(false);

  // Загрузка списка мероприятий и муниципалитетов
  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = {
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      };

      const [eventsRes, munRes] = await Promise.all([
        fetch('http://localhost:5000/api/events', { headers }),
        fetch('http://localhost:5000/api/municipalities', { headers }),
      ]);
      
      if (eventsRes.ok) setEvents(await eventsRes.json());
      if (munRes.ok) setMunicipalities(await munRes.json());
    } catch (e) {
      console.error('Ошибка загрузки данных', e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Отправка формы создания мероприятия
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    try {
      const res = await fetch('http://localhost:5000/api/events', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          municipality_id: municipalityId,
          title,
          description,
          location,
          event_date: eventDate,
          status,
        }),
      });

      if (res.ok) {
        setTitle('');
        setDescription('');
        setLocation('');
        setEventDate('');
        setStatus('planned');
        setIsOpen(false);
        fetchData();
      } else {
        const errorData = await res.json();
        alert(errorData.message || 'Не удалось создать мероприятие');
      }
    } catch (e) {
      console.error('Ошибка отправки формы', e);
    }
  };

  // Удаление мероприятия с запросом причины
  const handleDelete = async (id: string) => {
    const reason = prompt('Пожалуйста, укажите причину удаления мероприятия:');
    
    // Если пользователь нажал «Отмена» или оставил поле пустым
    if (!reason || !reason.trim()) {
      alert('Удаление отменено: не указана причина.');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/events/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ reason: reason.trim() }),
      });

      if (res.ok) {
        fetchData();
      } else {
        const errorData = await res.json();
        alert(errorData.message || 'Не удалось удалить мероприятие');
      }
    } catch (e) {
      console.error('Ошибка при удалении мероприятия', e);
      alert('Ошибка соединения с сервером');
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Управление мероприятиями</h1>
        <button
          onClick={() => setIsOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          + Добавить мероприятие
        </button>
      </div>

      {/* Модальное окно добавления мероприятия */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <form onSubmit={handleCreate} className="bg-white p-6 rounded-xl w-full max-w-lg space-y-4 shadow-xl">
            <h2 className="text-xl font-bold text-gray-800">Новое мероприятие</h2>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Название</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Описание</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Муниципалитет</label>
                <select
                  value={municipalityId}
                  onChange={(e) => setMunicipalityId(e.target.value)}
                  className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                >
                  <option value="">Выберите...</option>
                  {municipalities.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Статус</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="planned">Запланировано</option>
                  <option value="active">Активно</option>
                  <option value="completed">Завершено</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Место проведения</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Дата проведения</label>
                <input
                  type="datetime-local"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition"
              >
                Отмена
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Сохранить
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Таблица со списком мероприятий */}
      <div className="bg-white rounded-xl shadow overflow-hidden border border-gray-200">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b text-gray-600 text-sm">
              <th className="p-4">Название</th>
              <th className="p-4">Муниципалитет</th>
              <th className="p-4">Место</th>
              <th className="p-4">Статус</th>
              <th className="p-4">Дата</th>
              <th className="p-4 text-right">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 text-sm text-gray-800">
            {events.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-gray-500">Мероприятия отсутствуют</td>
              </tr>
            ) : (
              events.map((ev) => (
                <tr key={ev.id} className="hover:bg-gray-50 transition">
                  <td className="p-4 font-medium">{ev.title}</td>
                  <td className="p-4">{ev.municipality_name}</td>
                  <td className="p-4 text-gray-600">{ev.location || '—'}</td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 text-xs rounded-full font-medium bg-blue-50 text-blue-700">
                      {ev.status}
                    </span>
                  </td>
                  <td className="p-4 text-gray-500">
                    {ev.event_date ? new Date(ev.event_date).toLocaleString() : '—'}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleDelete(ev.id)}
                      className="bg-red-500 text-white px-3 py-1 rounded text-xs hover:bg-red-600 transition"
                    >
                      Удалить
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}