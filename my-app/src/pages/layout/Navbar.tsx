'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Gamepad2, User, LogOut, Search, Settings } from 'lucide-react';
import { useAuthStore } from '@/shared/store/authStore';
import { motion } from 'framer-motion';

export const Navbar = () => {
  const { user, isAuthenticated, logout, updateUser } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  useEffect(() => {
    const syncProfile = async () => {
      if (isAuthenticated && useAuthStore.getState().token) {
        try {
          const response = await fetch('http://localhost:3100/api/users/profile', {
            headers: { 'Authorization': `Bearer ${useAuthStore.getState().token}` }
          });
          if (response.ok) {
            const data = await response.json();
            updateUser(data);
          }
        } catch (error) {
          console.error('Failed to sync profile in Navbar:', error);
        }
      }
    };
    syncProfile();
  }, [isAuthenticated]);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-20 glass-panel border-x-0 border-t-0 bg-bg-dark/80 backdrop-blur-md">
      <div className="container mx-auto h-full px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
            <Gamepad2 className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">GameVault</span>
        </Link>

        <div className="hidden md:flex items-center bg-zinc-900/50 border border-zinc-800 rounded-full px-4 py-2 w-96 transition-all focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/50">
          <Search className="text-zinc-500 w-4 h-4" />
          <input 
            type="text" 
            placeholder="Пошук ігор..." 
            className="bg-transparent border-none outline-none text-zinc-100 text-sm ml-2 w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                router.push(`/?q=${encodeURIComponent(searchQuery)}`);
              }
            }}
          />
        </div>

        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <div className="flex items-center gap-4">
              <Link href="/profile" className="flex items-center gap-3 bg-zinc-900/50 border border-zinc-800 rounded-full pl-2 pr-4 py-1.5 hover:border-primary/50 hover:bg-zinc-800 transition-all cursor-pointer group">
                <div className="w-8 h-8 bg-zinc-800 rounded-full flex items-center justify-center text-primary border border-zinc-700 group-hover:bg-primary group-hover:text-white transition-all overflow-hidden">
                  {user?.avatar ? (
                    <img src={`http://localhost:3100${user.avatar}`} alt={user.username} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-4 h-4" />
                  )}
                </div>
                <span className="text-sm font-bold text-zinc-200 group-hover:text-white transition-colors">{user?.username}</span>
              </Link>
              
              {user?.role === 'admin' && (
                <Link href="/admin" className="p-2 text-zinc-400 hover:text-primary transition-colors" title="Панель керування">
                  <Settings className="w-5 h-5" />
                </Link>
              )}

              <button 
                onClick={() => logout()}
                className="p-2 text-zinc-400 hover:text-red-400 transition-colors"
                title="Вийти"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <Link href="/auth" className="btn-primary px-6 py-2 h-auto text-sm">
              Увійти
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};
