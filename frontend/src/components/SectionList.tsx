import React, { useState } from 'react';
import Link from 'next/link'; // 1. Импортируем Link

// Ваши 3 события с данными
const items = [
  { 
    id: 1, 
    title: "Финансовый фестиваль 2026", 
    description: "Масштабное мероприятие для всех возрастов, посвященное личным финансам и инвестициям.", 
    image: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400&h=250&fit=crop" 
  },
  { 
    id: 2, 
    title: "Онлайн-урок по кибербезопасности", 
    description: "Как не стать жертвой мошенников: подробный гайд от ведущих экспертов Югры.", 
    image: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=400&h=250&fit=crop" 
  },
  { 
    id: 3, 
    title: "Конкурс бизнес-проектов среди молодежи", 
    description: "Лучшие идеи получат поддержку и возможность реализации в нашем регионе.", 
    image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=400&h=250&fit=crop" 
  },
];

export default function SectionList() {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 3;

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = items.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(items.length / itemsPerPage);

  return (
    <div className="mt-8">
      <div className="grid gap-6 mb-8">
        {currentItems.map((item) => (
          <div key={item.id} className="flex bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
            {/* Изображение */}
            <img 
              src={item.image} 
              alt={item.title} 
              className="w-48 h-32 object-cover" 
            />
            {/* Текст */}
            <div className="p-6">
              <h3 className="font-bold text-xl text-blue-900 mb-2">{item.title}</h3>
              <p className="text-gray-600">{item.description}</p>
              
              {/* 2. Заменили <a> на <Link> */}
              <Link 
                href={`/event/${item.id}`} 
                className="text-blue-600 font-medium mt-2 inline-block hover:underline"
              >
                Подробнее →
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Пагинация */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
            <button
              key={number}
              onClick={() => setCurrentPage(number)}
              className={`px-4 py-2 rounded-md transition ${
                currentPage === number
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {number}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}