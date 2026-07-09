import React, { useEffect, useState } from 'react';
import Link from 'next/link';

export default function MunicipalitiesList() {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5000/api/municipalities')
      .then(res => res.json())
      .then(setData);
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-6">
      {data.map((city: any) => (
        // Каждая карточка теперь ведет на страницу города
        <Link href={`/municipality/${city.id}`} key={city.id}>
          <div className="p-4 border rounded-lg cursor-pointer hover:bg-blue-50 transition border-gray-200">
            {city.name}
          </div>
        </Link>
      ))}
    </div>
  );
}