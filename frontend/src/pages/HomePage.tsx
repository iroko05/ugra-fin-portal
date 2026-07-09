import React, { useState } from 'react';
import MapChart from '../components/MapChart';
import MainLayout from '../layouts/MainLayout';

const HomePage = () => {
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);

  return (
    <MainLayout>
      {/* 1. Блок заголовка: ограничен макс. шириной, чтобы текст был аккуратным */}
      <div className="max-w-7xl mx-auto px-4 mb-8">
        <h1 className="text-4xl font-bold text-gray-800">Портал финансовой грамотности ХМАО-Югры</h1>
        <p className="text-gray-600 mt-2">Интерактивная панель мониторинга показателей финансового просвещения региона.</p>
      </div>

      {/* 2. Секция с картой: ВАЖНО — мы убрали max-w-7xl, чтобы сетка могла растягиваться */}
      <div className="w-full px-4 mb-12"> 
        {/* Здесь можно использовать более широкое ограничение, например max-w-[1400px], чтобы карта не уходила в бесконечность */}
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Карта (2/3) — растянется настолько, насколько позволяет блок */}
          <div className="lg:col-span-2">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
              <h2 className="text-xl font-semibold mb-4">Карта муниципальных образований</h2>
              <MapChart onDistrictSelect={setSelectedDistrict} />
            </div>
          </div>

          {/* Боковая панель (1/3) */}
          <div className="space-y-6">
             <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
               <h2 className="text-xl font-bold mb-4">Статистика</h2>
               {selectedDistrict ? (
                 <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                   <h3 className="font-bold text-blue-800 text-lg">{selectedDistrict}</h3>
                   <p className="text-sm text-gray-600 mt-2">Уровень фин. грамотности: <span className="font-bold text-green-600">82%</span></p>
                 </div>
               ) : (
                 <p className="text-gray-500">Выберите район на карте.</p>
               )}
             </div>
          </div>
        </div>
      </div>

      {/* 3. Секция с новостями: возвращаем ограничение ширины */}
      <div className="max-w-7xl mx-auto px-4 mb-12">
        <h2 className="text-2xl font-bold mb-6">Актуальные события</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* ... ваш код новостей ... */}
        </div>
      </div>
    </MainLayout>
  );
};

export default HomePage;