import React from 'react';
import Link from 'next/link';

export const MunicipalityCard = ({ data, onClose }: { data: any, onClose: () => void }) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white p-6 rounded-xl shadow-2xl max-w-md w-full relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-black">✕</button>
        <h2 className="text-2xl font-bold text-blue-900 mb-4">{data.name}</h2>
        <div className="space-y-2 text-gray-700 mb-6">
          <p><strong>Мероприятий:</strong> {data.events_count}</p>
          <p><strong>Участников:</strong> {data.total_participants}</p>
          <p><strong>Ближайшее:</strong> {data.nearest_event}</p>
          <p><strong>Дата:</strong> {data.nearest_date}</p>
        </div>
        <Link href={`/municipality/${data.id}`}>
          <div className="block text-center bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 cursor-pointer">
            Подробнее
          </div>
        </Link>
      </div>
    </div>
  );
};