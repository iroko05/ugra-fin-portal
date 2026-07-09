import React from 'react';
import Link from 'next/link';

export const RegionPopup = ({ data, onClose }: { data: any, onClose: () => void }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-xl border border-gray-100 w-[400px] relative">
      <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-black text-2xl">×</button>
      
      <h2 className="text-2xl font-bold text-blue-900 mb-4">{data.name}</h2>
      <hr className="mb-6 border-gray-200" />

      <div className="grid grid-cols-2 gap-y-8 gap-x-4 mb-8">
        <div className="text-center">
          <div className="text-4xl font-bold text-blue-900">{data.projects_count || 0}</div>
          <div className="text-xs text-gray-500 mt-2 uppercase">проекты</div>
        </div>
        <div className="text-center">
          <div className="text-4xl font-bold text-blue-900">{data.users_count || 0}</div>
          <div className="text-xs text-gray-500 mt-2">пользователи</div>
        </div>
        <div className="text-center">
          <div className="text-4xl font-bold text-blue-900">{data.volunteers_count || 0}</div>
          <div className="text-xs text-gray-500 mt-2">волонтеры</div>
        </div>
        <div className="text-center">
          <div className="text-4xl font-bold text-blue-900">{data.news_count || 0}</div>
          <div className="text-xs text-gray-500 mt-2">новости</div>
        </div>
      </div>

      <Link href={`/municipality/${data.id}`}>
        <div className="w-full text-center bg-blue-900 text-white py-3 rounded font-medium hover:bg-blue-800 transition cursor-pointer">
          ПОДРОБНЕЕ
        </div>
      </Link>
    </div>
  );
};