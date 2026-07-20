import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Header from '../components/Header';
import MunicipalitiesList from '../components/MunicipalitiesList';
import SectionList from '../components/SectionList';
import { RegionPopup } from '../components/RegionPopup';
import { MUNICIPALITIES_DATA } from './data/municipalities';

const MapChart = dynamic(() => import('../components/MapChart'), {
  ssr: false,
  loading: () => <div className="h-[500px] flex items-center justify-center">Загрузка карты...</div>
});

export default function Home() {
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [selectedCity, setSelectedCity] = useState<any>(null);
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const normalize = (name: string) => name
    .toLowerCase()
    .replace(/муниципальный район|муниципальный|район|городской округ/gi, '')
    .trim();

  function handleDistrictSelect(districtName: string): void {
    const searchName = normalize(districtName);
    const foundCity = MUNICIPALITIES_DATA.find(c => 
      normalize(c.name) === searchName
    );
    
    if (foundCity) {
      setSelectedCity(foundCity);
      setIsPopupOpen(true);
    } else {
      console.warn(`Район не найден: "${districtName}"`);
    }
  }

  return (
    <>
      <Header /> 
      
      <div className="min-h-screen bg-gray-50/50 py-10 relative">
        
        {/* Контейнер для заголовка */}
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center mb-12 border-b border-gray-200 pb-8">
            <div className="flex-1">
              <span className="text-sm font-bold text-blue-900/80 tracking-widest uppercase mb-2 block">
                Интерактивная карта волонтеров и проектов
              </span>
              <h1 className="text-4xl md:text-5xl font-bold text-blue-900 leading-tight">
                ПОВЫШЕНИЕ ФИНАНСОВОЙ ГРАМОТНОСТИ НАСЕЛЕНИЯ РЕГИОНОВ РОССИИ
              </h1>
              
              <div className="mt-6">
                <button 
                  onClick={() => setViewMode(viewMode === 'map' ? 'list' : 'map')}
                  className="bg-blue-800 text-white px-8 py-3 rounded hover:bg-blue-900 transition-colors font-medium"
                >
                  {viewMode === 'map' ? 'Списком' : 'Картой'}
                </button>
              </div>
            </div>

            <div className="hidden md:block w-px h-20 bg-gray-300 mx-8"></div>

            <div className="mt-8 md:mt-0 max-w-[200px] text-sm text-gray-500 font-semibold uppercase tracking-wide">
              Проект ассоциации развития финансовой грамотности
            </div>
          </div>
        </div>

        {/* Блок с картой (на всю ширину) */}
        <div className="w-full my-8">
          <div className="bg-white border-y border-gray-200 shadow-sm">
            {viewMode === 'map' ? (
              <MapChart onDistrictSelect={handleDistrictSelect} />
            ) : (
              // Добавили контейнер для списка, чтобы он не растягивался на всю ширину
              <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-[500px]">
                  <MunicipalitiesList />
              </div>
            )}
          </div>
        </div>

        {/* Контейнер для событий */}
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-blue-900 mb-6">Актуальные события</h2>
            <SectionList />
          </div>
        </div>

        {isPopupOpen && selectedCity && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-4">
            <RegionPopup data={selectedCity} onClose={() => setIsPopupOpen(false)} />
          </div>
        )}
      </div>
    </>
  );
}