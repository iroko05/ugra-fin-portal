import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Layout from '../../components/Layout';
import AddProjectModal from '../../components/AddProjectModal';
import { MUNICIPALITIES_DATA } from '../data/municipalities';
export default function MunicipalityDetails() {
  const router = useRouter();
  const { id } = router.query;
  
  const [city, setCity] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('проекты');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    setLoading(true);
    
    // Пытаемся получить данные с API
    fetch(`http://localhost:5000/api/municipalities/${id}`)
      .then(res => {
        if (!res.ok) throw new Error("API вернул ошибку");
        return res.json();
      })
      .then(data => {
        setCity(data);
        setLoading(false);
      })
      .catch(err => {
        console.warn("API недоступен или район не найден, используем локальные данные:", err);
        // ФОЛЛБЭК: Ищем район в локальном массиве
        const localCity = MUNICIPALITIES_DATA.find(item => item.id === Number(id));
        setCity(localCity || null);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="p-10 text-center text-gray-500">Загрузка данных...</div>;
  if (!city) return <div className="p-10 text-center text-red-500">Данные не найдены (ни в API, ни локально).</div>;

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-10 bg-white min-h-screen">
        <div className="text-sm text-gray-500 mb-4">Главная / {city.name || "Район"}</div>
        <h1 className="text-4xl font-bold text-blue-900 mb-8">{city.name || "Район не определен"}</h1>
        
        {/* Статистика */}
        <div className="flex gap-12 border-b border-gray-200 pb-8 mb-8">
          {[
            { label: 'проекты', value: city.projects_count },
            { label: 'пользователи на 1.04.2026', value: city.users_count },
            { label: 'волонтеры на 1.04.2026', value: city.volunteers_count },
            { label: 'новости и события', value: city.news_count },
          ].map((item, idx) => (
            <div key={idx} className="text-center">
              <div className="text-3xl font-bold text-blue-900">{item.value || 0}</div>
              <div className="text-sm text-gray-500">{item.label}</div>
            </div>
          ))}
        </div>

        {/* Контейнер вкладок */}
        <div className="flex justify-between items-end mb-6 border-b border-gray-100">
          <div className="flex gap-8">
            {['проекты', 'волонтеры', 'новости'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)} 
                className={`pb-2 font-bold capitalize ${activeTab === tab ? 'text-blue-900 border-b-2 border-blue-900' : 'text-gray-500'}`}
              >
                {tab}
              </button>
            ))}
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="mb-2 px-4 py-2 border border-blue-900 text-blue-900 rounded hover:bg-blue-50 transition cursor-pointer text-sm font-medium"
          >
            ДОБАВИТЬ ПРОЕКТ 
          </button>
        </div>

        {/* Контент вкладок */}
        <div className="p-6 bg-gray-50 rounded-lg">
          {activeTab === 'проекты' && (
            <div>
              <h3 className="text-xl font-bold mb-2">Клуб финансовой грамотности</h3>
              <p className="text-gray-600 mb-4">Регион: {city.name || "Не указан"}</p>
              <Link href={`/project/1`}>
                <span className="text-blue-600 font-medium cursor-pointer hover:underline">ПОДРОБНЕЕ</span>
              </Link>
            </div>
          )}
          {activeTab !== 'проекты' && (
            <p className="text-gray-600">Раздел "{activeTab}" для {city.name} пока в разработке.</p>
          )}
        </div>

        <AddProjectModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          municipalityName={city?.name}
        />
      </div>
    </Layout>
  );
}