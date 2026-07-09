// components/Header.tsx
import Link from 'next/link';

export default function Header() {
  return (
    <header className="bg-white shadow-sm border-b border-gray-100">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="font-bold text-xl text-blue-900 tracking-tight">
          Югра.ФинГрамотность
        </div>

        <div className="flex space-x-4"> {/* Увеличили отступ между кнопками */}
          {/* Кнопка Регистрации (контурная) */}
          <Link href="/register" className="text-blue-600 border border-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-all">
            Регистрация
          </Link>
          
          {/* Кнопка Войти (заливка) */}
          <Link href="/login" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-all">
            Войти
          </Link>
        </div>
      </nav>
    </header>
  );
}