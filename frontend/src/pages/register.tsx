import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/router';

// 1. Схема валидации
const registerSchema = z.object({
  email: z.string().min(1, 'Email обязателен').email('Некорректный email'),
  password: z.string().min(6, 'Минимум 6 символов'),
  confirmPassword: z.string().min(6, 'Подтвердите пароль')
}).refine((data) => data.password === data.confirmPassword, {
  message: "Пароли не совпадают",
  path: ["confirmPassword"],
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    mode: 'onBlur'
  });

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    setServerError(null);

    try {
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: data.email, password: data.password }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Ошибка регистрации');
      }

      alert('Регистрация прошла успешно!');
      router.push('/login'); // Перенаправляем на страницу входа
    } catch (err: any) {
      setServerError(err.message || 'Ошибка сервера');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.card}>
      <h2 style={styles.title}>Регистрация</h2>
      <p style={styles.subtitle}>Создайте новый аккаунт</p>

      <form onSubmit={handleSubmit(onSubmit)} style={styles.form}>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Электронная почта</label>
          <input type="email" style={styles.input} {...register('email')} />
          {errors.email && <span style={styles.errorText}>{errors.email.message}</span>}
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Пароль</label>
          <input type="password" style={styles.input} {...register('password')} />
          {errors.password && <span style={styles.errorText}>{errors.password.message}</span>}
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Подтверждение пароля</label>
          <input type="password" style={styles.input} {...register('confirmPassword')} />
          {errors.confirmPassword && <span style={styles.errorText}>{errors.confirmPassword.message}</span>}
        </div>

        {serverError && <div style={styles.serverError}>{serverError}</div>}

        <button type="submit" disabled={isLoading} style={styles.button}>
          {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
        </button>
      </form>
    </div>
  );
}

// Стили используем те же, что были в вашем LoginForm для консистентности
const styles: { [key: string]: React.CSSProperties } = {
  card: { maxWidth: '400px', width: '100%', margin: '40px auto', padding: '32px', backgroundColor: '#ffffff', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0, 0, 0, 0.05)', fontFamily: 'sans-serif' },
  title: { fontSize: '20px', fontWeight: 'bold', color: '#1F2937', textAlign: 'center', marginBottom: '4px' },
  subtitle: { fontSize: '14px', color: '#6B7280', textAlign: 'center', marginBottom: '24px' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '14px', fontWeight: 500, color: '#374151' },
  input: { padding: '10px 12px', fontSize: '14px', borderRadius: '6px', border: '1px solid #D1D5DB', outline: 'none' },
  errorText: { fontSize: '12px', color: '#EF4444', marginTop: '2px' },
  serverError: { padding: '10px', backgroundColor: '#FEF2F2', color: '#991B1B', borderRadius: '6px', fontSize: '13px', textAlign: 'center', border: '1px solid #FCA5A5' },
  button: { padding: '12px', backgroundColor: '#4F46E5', color: '#ffffff', border: 'none', borderRadius: '6px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer', marginTop: '8px' }
};