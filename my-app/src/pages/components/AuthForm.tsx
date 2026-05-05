'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { Gamepad2, Mail, Lock, User, ArrowRight, Github, Chrome } from 'lucide-react';
import { useAuthStore } from '@/shared/store/authStore';
import { useRouter } from 'next/navigation';
import { Input } from '@/shared/components/UI';

export const AuthForm = () => {
  const [isLogin, setIsLogin] = useState(true);
  const { login } = useAuthStore();
  const router = useRouter();
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data: any) => {
    try {
      const endpoint = isLogin ? '/login' : '/register';
      const response = await fetch(`http://localhost:3100/api/auth${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Помилка авторизації');
      }

      login(result.user, result.token);
      router.push('/');
    } catch (error: any) {
      alert(error.message);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="glass-panel p-8 rounded-2xl relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/20 rounded-full blur-3xl" />
        
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mb-4 shadow-xl shadow-primary/30">
            <Gamepad2 className="text-white w-10 h-10" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            {isLogin ? 'З поверненням' : 'Приєднуйтесь'}
          </h1>
          <p className="text-zinc-400 mt-2 text-center">
            {isLogin ? 'Введіть свої дані, щоб продовжити' : 'Створіть акаунт, щоб почати свою подорож'}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {!isLogin && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
            >
              <Input
                {...register('username', { required: !isLogin })}
                placeholder="Ім'я користувача"
                icon={<User className="w-5 h-5" />}
              />
            </motion.div>
          )}

          <Input
            {...register('email', { required: 'Електронна пошта обов\'язкова' })}
            type="email"
            placeholder="Електронна пошта"
            icon={<Mail className="w-5 h-5" />}
            error={errors.email?.message as string}
          />

          <Input
            {...register('password', { required: 'Пароль обов\'язковий' })}
            type="password"
            placeholder="Пароль"
            icon={<Lock className="w-5 h-5" />}
            error={errors.password?.message as string}
          />

          {isLogin && (
            <div className="flex justify-end">
              <button type="button" className="text-sm text-primary hover:text-primary-dark transition-colors">
                Забули пароль?
              </button>
            </div>
          )}

          <button type="submit" className="btn-primary flex items-center justify-center gap-2 group">
            <span>{isLogin ? 'Увійти' : 'Створити акаунт'}</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        <div className="mt-8 flex flex-col items-center">
          <div className="flex items-center w-full gap-4 mb-6">
            <div className="h-px bg-zinc-800 flex-1" />
            <span className="text-zinc-500 text-sm">Або продовжити через</span>
            <div className="h-px bg-zinc-800 flex-1" />
          </div>

          <div className="grid grid-cols-2 gap-4 w-full">
            <button className="flex items-center justify-center gap-2 py-2.5 bg-zinc-900 border border-zinc-800 rounded-lg hover:bg-zinc-800 transition-colors text-zinc-300">
              <Chrome className="w-5 h-5" />
              <span>Google</span>
            </button>
            <button className="flex items-center justify-center gap-2 py-2.5 bg-zinc-900 border border-zinc-800 rounded-lg hover:bg-zinc-800 transition-colors text-zinc-300">
              <Github className="w-5 h-5" />
              <span>GitHub</span>
            </button>
          </div>

          <p className="mt-8 text-zinc-400">
            {isLogin ? "Немає акаунту?" : "Вже є акаунт?"}{' '}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-primary font-semibold hover:underline"
            >
              {isLogin ? 'Зареєструватися' : 'Увійти'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
