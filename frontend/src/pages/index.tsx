import React from 'react';
import dynamic from 'next/dynamic';

// Вместо обычного импорта используем dynamic с отключенным SSR
const MapChart = dynamic(() => import('../components/MapChart'), {
  ssr: false, // Это отключит рендеринг на сервере для карты
  loading: () => <p style={{ textAlign: 'center' }}>Загрузка карты ХМАО...</p> // Покажется во время загрузки
});

export default function Home() {
  return (
    <main style={{ padding: '20px', backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      <h1 style={{ textAlign: 'center', color: '#1a3a8a', fontFamily: 'sans-serif' }}>
        Интерактивная карта ХМАО-Югры
      </h1>
      
      <div style={{ 
        marginTop: '40px', 
        backgroundColor: '#ffffff', 
        borderRadius: '8px', 
        padding: '20px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.05)' 
      }}>
        {/* Компонент теперь вызывается точно так же, но без ошибок гидратации */}
        <MapChart />
      </div>
    </main>
  );
}