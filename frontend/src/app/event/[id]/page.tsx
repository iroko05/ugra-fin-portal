import React from 'react';

// База данных проектов
const items = [
  { 
    id: 1, 
    title: "Финансовый фестиваль 2026", 
    description: "Масштабное мероприятие для всех возрастов, посвященное личным финансам и инвестициям.", 
    image: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&h=400&fit=crop" 
  },
  { 
    id: 2, 
    title: "Онлайн-урок по кибербезопасности", 
    description: "Как не стать жертвой мошенников: подробный гайд от ведущих экспертов Югры.", 
    image: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&h=400&fit=crop" 
  },
  { 
    id: 3, 
    title: "Конкурс бизнес-проектов", 
    description: "Лучшие идеи получат поддержку и возможность реализации в нашем регионе.", 
    image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&h=400&fit=crop" 
  },
];

export default function EventPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const event = items.find(item => item.id.toString() === id);

  if (!event) {
    return <div className="p-10 text-center text-gray-500">Проект не найден</div>;
  }

  return (
    // Тег <Layout> удален, так как он больше не нужен
    <div className="bg-dots min-h-screen py-12 px-4">
      <div className="max-w-4xl mx-auto">
        
        {/* Ссылка "Назад" */}
        <a href="/" className="inline-flex items-center text-blue-600 hover:text-blue-800 transition-colors mb-6 font-medium">
          <svg 
            className="w-5 h-5 mr-2 flex-shrink-0" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
            style={{ width: '20px', height: '20px', minWidth: '20px' }}
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Вернуться на главную
        </a>

        {/* Карточка контента */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <img src={event.image} alt={event.title} className="w-full h-80 object-cover" />
          
          <div className="p-8 md:p-12">
            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6 leading-tight">
              {event.title}
            </h1>
            
            <div className="text-lg text-gray-700 leading-relaxed mb-8">
              <p>{event.description}</p>
            </div>
            
            <div className="pt-8 border-t border-gray-100">
              <button className="bg-blue-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-blue-700 transition shadow-md">
                Принять участие
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}