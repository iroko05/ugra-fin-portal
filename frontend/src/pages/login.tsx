import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/router';

// 1. Схема валидации
const loginSchema = z.object({
  email: z.string().min(1, 'Email обязателен').email('Некорректный формат email'),
  password: z.string().min(6, 'Пароль должен быть не менее 6 символов')
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // 2. Инициализация формы
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur'
  });

  // 3. Обработка отправки
  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setServerError(null);

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Неверный логин или пароль');
      }

      // Сохраняем токен
      localStorage.setItem('token', result.token);
      
      // СОХРАНЯЕМ ОБЪЕКТ ПОЛЬЗОВАТЕЛЯ (здесь хранится роль для макета)
      localStorage.setItem('user', JSON.stringify(result.user));
      
      // Перенаправляем на дашборд
      router.push('/dashboard');
      
    } catch (err: any) {
      setServerError(err.message || 'Ошибка соединения с сервером.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.card}>
      <h2 style={styles.title}>Вход в систему</h2>
      <p style={styles.subtitle}>РЦФГ ХМАО-Югры</p>

      <form onSubmit={handleSubmit(onSubmit)} style={styles.form}>
        {/* Email */}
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

        {/* Пароль */}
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

        {/* Ошибка сервера */}
        {serverError && <div style={styles.serverError}>{serverError}</div>}

        {/* Кнопка */}
        <button type="submit" disabled={isLoading} style={styles.button}>
          {isLoading ? 'Проверка...' : 'Войти'}
        </button>

        {/* Ссылка на регистрацию */}
        <div style={{ marginTop: '16px', textAlign: 'center', fontSize: '14px' }}>
          <span style={{ color: '#6B7280' }}>Нет аккаунта? </span>
          <button
            type="button"
            onClick={() => router.push('/register')}
            style={{ 
              color: '#4F46E5', 
              background: 'none', 
              border: 'none', 
              cursor: 'pointer', 
              fontWeight: 'bold',
              textDecoration: 'underline' 
            }}
          >
            Зарегистрироваться
          </button>
        </div>
      </form>
    </div>
  );
}

// Стили
const styles: { [key: string]: React.CSSProperties } = {
  card: { maxWidth: '400px', width: '100%', margin: '40px auto', padding: '32px', backgroundColor: '#ffffff', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0, 0, 0, 0.05)', fontFamily: 'sans-serif' },
  title: { fontSize: '20px', fontWeight: 'bold', color: '#1F2937', textAlign: 'center', marginBottom: '4px' },
  subtitle: { fontSize: '14px', color: '#6B7280', textAlign: 'center', marginBottom: '24px' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '14px', fontWeight: 500, color: '#374151' },
  input: { padding: '10px 12px', fontSize: '14px', borderRadius: '6px', border: '1px solid #D1D5DB', outline: 'none', backgroundColor: '#ffffff', color: '#000000' },
  errorText: { fontSize: '12px', color: '#EF4444', marginTop: '2px' },
  serverError: { padding: '10px', backgroundColor: '#FEF2F2', color: '#991B1B', borderRadius: '6px', fontSize: '13px', textAlign: 'center', border: '1px solid #FCA5A5' },
  button: { padding: '12px', backgroundColor: '#4F46E5', color: '#ffffff', border: 'none', borderRadius: '6px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer', marginTop: '8px' }
};