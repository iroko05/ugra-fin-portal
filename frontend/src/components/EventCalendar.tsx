import React, { useState, useMemo } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay } from 'date-fns';
import { ru } from 'date-fns/locale';
import { EventItem } from '@/types/event';

// Цвета для статусов (Tailwind)
const statusColors = {
  planned: 'bg-blue-100 border-blue-500 text-blue-700',
  conducted: 'bg-green-100 border-green-500 text-green-700',
  cancelled: 'bg-red-100 border-red-500 text-red-700',
};

export default function EventCalendar({ events }: { events: EventItem[] }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [filters, setFilters] = useState({ municipality: '', topic: '', status: '' });
  const [selectedDayEvents, setSelectedDayEvents] = useState<EventItem[] | null>(null);

  // 1. Фильтрация
  const filteredEvents = useMemo(() => {
    return events.filter(e => 
      (filters.municipality ? e.municipality === filters.municipality : true) &&
      (filters.topic ? e.topic === filters.topic : true) &&
      (filters.status ? e.status === filters.status : true)
    );
  }, [events, filters]);

  // 2. Дни месяца
  const days = eachDayOfInterval({
    start: startOfMonth(currentDate),
    end: endOfMonth(currentDate)
  });

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
      {/* Панель фильтров */}
      <div className="flex flex-wrap gap-4 mb-6">
        <select onChange={(e) => setFilters({...filters, municipality: e.target.value})} className="border rounded p-2">
          <option value="">Все муниципалитеты</option>
          {/* Сюда добавьте список уникальных муниципалитетов */}
        </select>
        {/* Добавьте другие селекты по аналогии */}
      </div>

      {/* Сетка календаря */}
      <div className="grid grid-cols-7 gap-2">
        {days.map(day => {
          const dayEvents = filteredEvents.filter(e => isSameDay(new Date(e.date), day));
          return (
            <div 
              key={day.toString()}
              onClick={() => setSelectedDayEvents(dayEvents.length > 0 ? dayEvents : null)}
              className="border p-2 min-h-[80px] cursor-pointer hover:bg-gray-50"
            >
              <div className="font-bold">{format(day, 'd')}</div>
              {dayEvents.length > 0 && (
                <div className="text-xs bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center">
                  {dayEvents.length}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Список событий для выбранного дня */}
      {selectedDayEvents && (
        <div className="mt-4 p-4 border-t">
          <h3 className="font-bold mb-2">Мероприятия на день:</h3>
          {selectedDayEvents.map(e => (
            <div key={e.id} className={`p-2 mb-2 border-l-4 ${statusColors[e.status]}`}>
              <p className="font-medium">{e.title}</p>
              <p className="text-sm">Статус: {e.status}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}