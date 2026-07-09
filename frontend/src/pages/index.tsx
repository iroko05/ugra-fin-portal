import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Layout from '../components/Layout';
import MunicipalitiesList from '../components/MunicipalitiesList';
import { RegionPopup } from '../components/RegionPopup';
// Было (неправильно): import { MUNICIPALITIES_DATA } from '../data/municipalities';
// СТАЛО (правильно):
import { MUNICIPALITIES_DATA } from './data/municipalities';
const MapChart = dynamic(() => import('../components/MapChart'), {
  ssr: false,
  loading: () => <div className="h-[500px] flex items-center justify-center">Загрузка карты...</div>
});

export default function Home() {
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [selectedCity, setSelectedCity] = useState<any>(null);
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  // Очистка строк для корректного сравнения (убирает пробелы, лишние слова)
  const normalize = (name: string) => name
    .toLowerCase()
    .replace(/муниципальный район|муниципальный|район|городской округ/gi, '')
    .trim();

  function handleDistrictSelect(districtName: string): void {
    const searchName = normalize(districtName);
    
    // Поиск по нормализованным именам
    const foundCity = MUNICIPALITIES_DATA.find(c => 
      normalize(c.name) === searchName
    );
    
    if (foundCity) {
      setSelectedCity(foundCity);
      setIsPopupOpen(true);
    } else {
      console.warn(`Район не найден (входные данные: "${districtName}", поиск по: "${searchName}")`);
    }
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50/50 py-10 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start mb-10 gap-8">
            <div className="max-w-2xl">
              <h1 className="text-4xl md:text-5xl font-bold text-blue-900 leading-tight mb-6">
                ПОВЫШЕНИЕ ФИНАНСОВОЙ ГРАМОТНОСТИ НАСЕЛЕНИЯ РЕГИОНОВ РОССИИ
              </h1>
              <button 
                onClick={() => setViewMode(viewMode === 'map' ? 'list' : 'map')}
                className="bg-blue-800 text-white px-8 py-3 rounded hover:bg-blue-900 transition-colors font-medium"
              >
                {viewMode === 'map' ? 'Списком' : 'Картой'}
              </button>
            </div>
            <div className="text-right text-gray-500 text-sm max-w-[200px]">
              ПРОЕКТ АССОЦИАЦИИ РАЗВИТИЯ ФИНАНСОВОЙ ГРАМОТНОСТИ
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-2">
            {viewMode === 'map' ? (
              <MapChart onDistrictSelect={handleDistrictSelect} />
            ) : (
              <div className="min-h-[500px] p-6">
                 <MunicipalitiesList />
              </div>
            )}
          </div>
        </div>
        {isPopupOpen && selectedCity && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-4">
            <RegionPopup data={selectedCity} onClose={() => setIsPopupOpen(false)} />
          </div>
        )}
      </div>
    </Layout>
  );
}