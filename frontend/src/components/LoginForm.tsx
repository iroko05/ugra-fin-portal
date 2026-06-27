import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod'; // Исправленный импорт

// 1. Описываем схему валидации с помощью Zod
const loginSchema = z.object({
  email: z.string().min(1, 'Email обязателен для заполнения').email('Некорректный формат email'),
  password: z.string().min(6, 'Пароль должен быть не менее 6 символов')
});

// Выводим тип данных из схемы Zod для TypeScript
type LoginFormData = z.infer<typeof loginSchema>;

function LoginForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // 2. Инициализируем форму и подключаем валидатор Zod через резолвер
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur' // Валидация срабатывает, когда пользователь убирает фокус с поля
  });

  // 3. Функция отправки данных на бэкенд REST API
  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setServerError(null);

    try {
      // Отправляем POST-запрос на эндпоинт авторизации бэкенда
      const response = await fetch('http://localhost:5000/api/auth/login', { // Укажите порт вашего бэкенда (например, 5000 или 8000)
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      // Если бэкенд вернул ошибку (например, 400, 401, 403)
      if (!response.ok) {
        throw new Error(result.message || 'Неверный логин или пароль');
      }

      // Если всё успешно, бэкенд должен вернуть JWT-токен (например, result.token)
      console.log('Авторизация успешна, получен JWT:', result.token);
      
      // Сохраняем токен в localStorage для последующих запросов к защищенным роутам
      localStorage.setItem('token', result.token);

      alert('Успешный вход в панель администратора!');
      
      // Здесь можно сделать редирект на главную страницу админки, например:
      // window.location.href = '/admin/dashboard';
      
    } catch (err: any) {
      // Выводим ошибку, которую прислал бэкенд, или дефолтную, если бэк недоступен
      setServerError(err.message || 'Ошибка соединения с сервером. Попробуйте позже.');
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div style={styles.card}>
      <h2 style={styles.title}>Вход в панель администратора</h2>
      <p style={styles.subtitle}>РЦФГ ХМАО-Югры</p>

      <form onSubmit={handleSubmit(onSubmit)} style={styles.form}>
        {/* Поле Email */}
        <div style={styles.inputGroup}>
          <label style={styles.label}>Электронная почта</label>
          <input
            type="email"
            placeholder="admin@ugra-fin.ru"
            style={{ ...styles.input, borderColor: errors.email ? '#EF4444' : '#D1D5DB' }}
            {...register('email')}
          />
          {errors.email && <span style={styles.errorText}>{errors.email.message}</span>}
        </div>

        {/* Поле Пароля */}
        <div style={styles.inputGroup}>
          <label style={styles.label}>Пароль</label>
          <input
            type="password"
            placeholder="••••••••"
            style={{ ...styles.input, borderColor: errors.password ? '#EF4444' : '#D1D5DB' }}
            {...register('password')}
          />
          {errors.password && <span style={styles.errorText}>{errors.password.message}</span>}
        </div>

        {/* Ошибка от бэкенда, если данные не подошли */}
        {serverError && <div style={styles.serverError}>{serverError}</div>}

        {/* Кнопка отправки */}
        <button type="submit" disabled={isLoading} style={styles.button}>
          {isLoading ? 'Проверка...' : 'Войти'}
        </button>
      </form>
    </div>
  );
}

// Встроенные стили для быстрой проверки внешнего вида
const styles: { [key: string]: React.CSSProperties } = {
  card: {
    maxWidth: '400px',
    width: '100%',
    margin: '40px auto',
    padding: '32px',
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    boxShadow: '0 4px 10px rgba(0, 0, 0, 0.05), 0 1px 3px rgba(0, 0, 0, 0.1)',
    fontFamily: 'sans-serif'
  },
  title: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: '4px'
  },
  subtitle: {
    fontSize: '14px',
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: '24px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  label: {
    fontSize: '14px',
    fontWeight: 500,
    color: '#374151'
  },
  input: {
    padding: '10px 12px',
    fontSize: '14px',
    borderRadius: '6px',
    border: '1px solid #D1D5DB',
    outline: 'none',
    backgroundColor: '#ffffff',
    color: '#000000'
  },
  errorText: {
    fontSize: '12px',
    color: '#EF4444',
    marginTop: '2px'
  },
  serverError: {
    padding: '10px',
    backgroundColor: '#FEF2F2',
    color: '#991B1B',
    borderRadius: '6px',
    fontSize: '13px',
    textAlign: 'center',
    border: '1px solid #FCA5A5'
  },
  button: {
    padding: '12px',
    backgroundColor: '#4F46E5',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: 'bold',
    cursor: 'pointer',
    marginTop: '8px'
  }
};

export default LoginForm;