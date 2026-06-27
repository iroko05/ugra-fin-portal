import React, { useEffect, useState } from 'react';

// Типизация данных
interface Municipality {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  events_count: number;
  rating: number;
}

const MunicipalitiesList: React.FC = () => {
  const [data, setData] = useState<Municipality[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    console.log('Начинаю запрос к API...');

    // Обязательно вызываем fetch перед .then()
    fetch('http://localhost:5000/api/municipalities')
      .then((res) => {
        console.log('Статус ответа:', res.status);
        return res.json();
      })
      .then((result) => {
        console.log('Результат, который пришел:', result);
        // Проверяем, что пришел массив
        setData(Array.isArray(result) ? result : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Ошибка при fetch:', err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Загрузка данных...</div>;

  return (
    <div>
      <h1>Муниципалитеты ХМАО-Югры</h1>
      <p>Количество элементов: {data.length}</p>
      <ul>
        {data.map((item) => (
          <li key={item.id}>
            {item.name}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default MunicipalitiesList;