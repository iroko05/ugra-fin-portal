import React, { useState, useRef } from 'react';

export default function AddProjectModal({ isOpen, onClose, municipalityName }: any) {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Сброс состояния при закрытии
  const handleClose = () => {
    setIsSubmitted(false);
    setSelectedFile(null);
    onClose();
  };

  if (!isOpen) return null;

  // Логика отправки
  const handleSubmit = () => {
    // Здесь будет ваш запрос к API (например, fetch)
    // После успешного ответа от сервера ставим setIsSubmitted(true)
    setIsSubmitted(true);
  };

  // Логика выбора файла
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-lg p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto relative">
        <button onClick={handleClose} className="absolute top-4 right-4 text-gray-500 hover:text-black text-2xl">×</button>

        {isSubmitted ? (
          // Экран успеха
          <div className="flex flex-col items-center justify-center py-20">
            <h2 className="text-xl font-bold text-blue-900">Данные успешно отправлены!</h2>
            <button 
              onClick={handleClose} 
              className="mt-6 bg-blue-900 text-white px-8 py-2 rounded font-medium hover:bg-blue-800"
            >
              Закрыть
            </button>
          </div>
        ) : (
          // Форма
          <>
            <h2 className="text-xl font-bold mb-6">ЗАПОЛНИТЕ ФОРМУ, ЧТОБЫ ДОБАВИТЬ ПРОЕКТ</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-1">
                <label className="text-xs text-gray-500">Название *</label>
                <input type="text" className="w-full border border-gray-300 rounded p-2 mt-1" />
              </div>
              <div className="col-span-1">
                <label className="text-xs text-gray-500">Соцсети</label>
                <input type="text" className="w-full border border-gray-300 rounded p-2 mt-1" />
              </div>
              
              <div className="col-span-2">
                <label className="text-xs text-gray-500">Короткое описание проекта</label>
                <textarea className="w-full border border-gray-300 rounded p-2 mt-1 h-20"></textarea>
              </div>
              
              <div className="col-span-2">
                <label className="text-xs text-gray-500">Подробное описание проекта</label>
                <textarea className="w-full border border-gray-300 rounded p-2 mt-1 h-20"></textarea>
              </div>
              
              <div className="col-span-2">
                <label className="text-xs text-gray-500">Целевая аудитория</label>
                <input type="text" className="w-full border border-gray-300 rounded p-2 mt-1" />
              </div>

              <div className="col-span-1">
                <label className="text-xs text-gray-500">Ссылка на ресурсы проекта</label>
                <input type="text" className="w-full border border-gray-300 rounded p-2 mt-1" />
              </div>
              <div className="col-span-1">
                <label className="text-xs text-gray-500">Автор проекта</label>
                <input type="text" className="w-full border border-gray-300 rounded p-2 mt-1" />
              </div>
              <div className="col-span-1">
                <label className="text-xs text-gray-500">Результаты</label>
                <input type="text" className="w-full border border-gray-300 rounded p-2 mt-1" />
              </div>
            </div>

            {/* Скрытый input для файла */}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept="image/*"
            />

            <div className="mt-6 flex justify-between items-center">
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="text-blue-900 font-medium flex items-center gap-2"
              >
                <span>{selectedFile ? `Файл: ${selectedFile.name}` : '+ Прикрепить фото'}</span> 
                {!selectedFile && <span className="text-gray-400 text-xs">(Файл до 5 Мб)</span>}
              </button>
              <button 
                onClick={handleSubmit}
                className="bg-blue-900 text-white px-8 py-2 rounded font-medium hover:bg-blue-800"
              >
                Отправить заявку
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}