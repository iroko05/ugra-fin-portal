import Header from './Header';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      
      {/* Убрали p-5, чтобы не было внутренних отступов */}
      <main className="flex-grow w-full">
        {children}
      </main>
      
      <footer className="p-4 text-center border-t border-gray-200 bg-white">
        © 2026 Ugra-Fin-Portal
      </footer>
    </div>
  );
}