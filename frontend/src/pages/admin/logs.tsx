'use client';

import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('http://localhost:5000/api/logs', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setLogs(data);
        }
      } catch (e) {
        console.error('Ошибка загрузки логов', e);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  return (
    <DashboardLayout>
      <div style={{ maxWidth: '1200px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: '#1F2937' }}>
          Журналы действий (Audit Logs)
        </h1>

        {loading ? (
          <p>Загрузка логов...</p>
        ) : logs.length === 0 ? (
          <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '8px', textAlign: 'center', color: '#6B7280' }}>
            <p>Журнал действий пока пуст.</p>
            <p style={{ fontSize: '13px', marginTop: '8px' }}>
              Действия появятся здесь автоматически, когда вы создадите, отредактируете или удалите мероприятие.
            </p>
          </div>
        ) : (
          <div style={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB', fontSize: '14px', color: '#4B5563' }}>
                  <th style={{ padding: '12px 16px' }}>Пользователь</th>
                  <th style={{ padding: '12px 16px' }}>Действие</th>
                  <th style={{ padding: '12px 16px' }}>Описание</th>
                  <th style={{ padding: '12px 16px' }}>Дата и время</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} style={{ borderBottom: '1px solid #E5E7EB', fontSize: '14px', color: '#1F2937' }}>
                    <td style={{ padding: '12px 16px' }}>{log.user_email || `ID: ${log.user_id}`}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ backgroundColor: '#EEF2FF', color: '#4F46E5', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 600 }}>
                        {log.action}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>{log.description}</td>
                    <td style={{ padding: '12px 16px', color: '#6B7280' }}>
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}