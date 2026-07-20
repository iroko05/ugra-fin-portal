import React, { useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';

export default function AdminSettingsPage() {
  const [siteName, setSiteName] = useState('Портал финансовой грамотности ХМАО-Югры');
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <DashboardLayout>
      <div style={{ maxWidth: '800px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: '#1F2937' }}>
          Системные настройки
        </h1>

        <form onSubmit={handleSave} style={{ backgroundColor: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '14px', fontWeight: '500', color: '#374151' }}>
              Название портала
            </label>
            <input
              type="text"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              style={{ padding: '10px 12px', borderRadius: '6px', border: '1px solid #D1D5DB', fontSize: '14px' }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <input
              type="checkbox"
              id="maintenance"
              checked={maintenanceMode}
              onChange={(e) => setMaintenanceMode(e.target.checked)}
              style={{ width: '18px', height: '18px', cursor: 'pointer' }}
            />
            <label htmlFor="maintenance" style={{ fontSize: '14px', color: '#374151', cursor: 'pointer' }}>
              Режим обслуживания (технические работы)
            </label>
          </div>

          {saved && (
            <div style={{ padding: '10px', backgroundColor: '#ECFDF5', color: '#065F46', borderRadius: '6px', fontSize: '13px', border: '1px solid #A7F3D0' }}>
              Настройки успешно сохранены!
            </div>
          )}

          <div>
            <button
              type="submit"
              style={{ backgroundColor: '#4F46E5', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}
            >
              Сохранить изменения
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}