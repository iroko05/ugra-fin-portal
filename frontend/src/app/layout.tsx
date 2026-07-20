import '@/styles/globals.css';
import Header from '../components/Header'; // Это правильный импорт, оставь только его

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-screen flex flex-col bg-gray-50">
        <Header /> 
        <main className="flex-grow">
          {children}
        </main>
        <footer className="p-4 text-center text-gray-500">
          © 2026 Ugra-Fin-Portal
        </footer>
      </body>
    </html>
  );
}