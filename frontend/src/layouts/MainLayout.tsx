import React from 'react';

const MainLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="bg-blue-800 text-white p-4 shadow-md">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold">ФинГрам ХМАО</h1>
          <nav>
            <a href="/" className="px-4 hover:underline">Главная</a>
            <a href="/events" className="px-4 hover:underline">Мероприятия</a>
          </nav>
        </div>
      </header>
      
      {/* УБРАЛИ container mx-auto: теперь main занимает 100% ширины экрана */}
      <main className="flex-grow">
        {children}
      </main>

      <footer className="bg-gray-800 text-white p-6 text-center">
        <p>© 2026 Портал финансовой грамотности ХМАО-Югры</p>
      </footer>
    </div>
  );
};

export default MainLayout;