'use client';

import React, { useState, useEffect } from 'react';
import { useAuthStore } from '@/shared/store/authStore';
import { Hero } from '@/pages/components/Hero';
import { Stats } from '@/pages/components/Stats';
import { GameCard } from '@/pages/components/GameCard';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, Filter, Gamepad2, Gamepad, Monitor, SwitchCamera, Plus } from 'lucide-react';
import { Input, Button } from '@/shared/components/UI';
import { motion, AnimatePresence } from 'framer-motion';
import { GameModal } from '@/pages/components/AddGameModal';

export default function Home() {
  const { isAuthenticated, user } = useAuthStore();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [games, setGames] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [isSuggestModalOpen, setIsSuggestModalOpen] = useState(false);
  
  // Filter States
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [genre, setGenre] = useState(searchParams.get('genre') || 'all');
  const [platform, setPlatform] = useState(searchParams.get('platform') || 'all');
  const [minRating, setMinRating] = useState(searchParams.get('minRating') || '0');

  const genres = [
    { label: 'Бойовики', value: 'Бойовики' },
    { label: 'Пригоди', value: 'Пригоди' },
    { label: 'Рольові ігри', value: 'Рольові ігри' },
    { label: 'Інді', value: 'Інді' },
    { label: 'Симулятори', value: 'Симулятори' },
    { label: 'Хоррор', value: 'Хоррор' },
    { label: 'Стратегії', value: 'Стратегії' },
    { label: 'Перегони', value: 'Перегони' },
    { label: 'Спорт', value: 'Спорт' },
    { label: 'MMO', value: 'MMO' }
  ];
  const platforms = ['PC', 'PS5', 'Xbox', 'Nintendo Switch'];

  // Sync state with URL
  useEffect(() => {
    setSearchQuery(searchParams.get('q') || '');
    setGenre(searchParams.get('genre') || 'all');
    setPlatform(searchParams.get('platform') || 'all');
    setMinRating(searchParams.get('minRating') || '0');
  }, [searchParams]);

  // Update URL and fetch games when filters change
  useEffect(() => {
    const handler = setTimeout(() => {
      const params = new URLSearchParams();
      if (searchQuery) params.set('q', searchQuery);
      if (genre !== 'all') params.set('genre', genre);
      if (platform !== 'all') params.set('platform', platform);
      if (minRating !== '0') params.set('minRating', minRating);

      const newPath = `/?${params.toString()}`;
      window.history.replaceState(null, '', newPath);

      const fetchGames = async () => {
        try {
          setIsLoading(true);
          const url = new URL('http://localhost:3100/api/games');
          if (searchQuery) url.searchParams.append('q', searchQuery);
          if (genre !== 'all') url.searchParams.append('genre', genre);
          if (platform !== 'all') url.searchParams.append('platform', platform);
          if (minRating !== '0') url.searchParams.append('minRating', minRating);
          
          const response = await fetch(url.toString());
          const data = await response.json();
          if (Array.isArray(data)) {
            setGames(data);
          }
        } catch (error) {
          console.error('Failed to fetch games:', error);
        } finally {
          setIsLoading(false);
        }
      };

      fetchGames();
    }, 500);

    return () => clearTimeout(handler);
  }, [searchQuery, genre, platform, minRating]);

  const clearFilters = () => {
    setSearchQuery('');
    setGenre('all');
    setPlatform('all');
    setMinRating('0');
  };

  return (
    <div className="min-h-[calc(100vh-80px)] relative overflow-hidden flex flex-col pb-24 bg-bg-dark">
      {/* Decorative Background Blobs */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute top-[20%] right-[-10%] w-[40rem] h-[40rem] bg-primary/5 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute bottom-[10%] left-[-10%] w-[30rem] h-[30rem] bg-blue-600/5 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '3s' }} />
      </div>

      <Hero isAuthenticated={isAuthenticated} username={user?.username} />
      <Stats />

      {/* Catalog Section */}
      <section className="container mx-auto px-4 lg:px-8 relative py-20" id="catalog">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div className="space-y-4">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="flex items-center gap-3 text-primary font-black tracking-[0.3em] uppercase text-xs"
            >
              <div className="w-12 h-[2px] bg-primary shadow-[0_0_10px_rgba(var(--primary-rgb),0.5)]" />
              Досліджуйте
            </motion.div>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-5xl md:text-6xl font-black text-white tracking-tighter"
            >
              Каталог ігор
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-zinc-500 text-lg max-w-xl font-medium leading-relaxed"
            >
              Найкращі проекти від світових студій та незалежних розробників в одній преміальній колекції.
            </motion.p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative group">
              <div className="absolute inset-0 bg-primary/10 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <Input 
                placeholder="Пошук гри..." 
                className="w-full sm:w-80 h-14 rounded-2xl bg-zinc-900/50 border-zinc-800 focus:border-primary relative z-10"
                icon={<Search className="w-5 h-5" />}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button 
              variant={showFilters ? "primary" : "outline"} 
              className="h-14 px-8 rounded-2xl font-bold transition-all hover:scale-105 active:scale-95"
              leftIcon={<Filter className="w-5 h-5" />}
              onClick={() => setShowFilters(!showFilters)}
            >
              Фільтри
            </Button>
            {isAuthenticated && user?.role !== 'admin' && (
              <Button 
                variant="outline"
                className="h-14 px-8 rounded-2xl font-bold border-primary/30 text-primary hover:bg-primary/5"
                leftIcon={<Plus className="w-5 h-5" />}
                onClick={() => setIsSuggestModalOpen(true)}
              >
                Запропонувати гру
              </Button>
            )}
          </div>
        </div>

        <GameModal 
          isOpen={isSuggestModalOpen}
          onClose={() => setIsSuggestModalOpen(false)}
          onSuccess={() => {}}
          mode="suggest"
        />

        {/* Premium Filter Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0, y: -20 }}
              animate={{ height: 'auto', opacity: 1, y: 0 }}
              exit={{ height: 0, opacity: 0, y: -20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="overflow-hidden mb-12"
            >
              <div className="glass-panel p-8 md:p-10 rounded-[3rem] bg-zinc-900/40 border-zinc-800/50 shadow-2xl space-y-10">
                {/* Genre Pills */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-black text-zinc-500 uppercase tracking-[0.2em]">Категорії</label>
                    {genre !== 'all' && (
                      <button onClick={() => setGenre('all')} className="text-xs text-primary font-bold hover:underline">Очистити</button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setGenre('all')}
                      className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all duration-300 border ${
                        genre === 'all' 
                          ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20 scale-105' 
                          : 'bg-zinc-950/50 text-zinc-400 border-zinc-800/50 hover:border-zinc-700 hover:text-white'
                      }`}
                    >
                      Всі жанри
                    </button>
                    {genres.map((g, i) => (
                      <motion.button
                        key={g.value}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.03 }}
                        onClick={() => setGenre(g.value)}
                        className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all duration-300 border ${
                          genre === g.value 
                            ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20 scale-105' 
                            : 'bg-zinc-950/50 text-zinc-400 border-zinc-800/50 hover:border-zinc-700 hover:text-white'
                        }`}
                      >
                        {g.label}
                      </motion.button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  {/* Platform Selection */}
                  <div className="space-y-4">
                    <label className="text-xs font-black text-zinc-500 uppercase tracking-[0.2em]">Платформа</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {['PC', 'PS5', 'Xbox', 'Nintendo Switch'].map((p) => (
                        <button
                          key={p}
                          onClick={() => setPlatform(platform === p ? 'all' : p)}
                          className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all duration-300 gap-3 group ${
                            platform === p 
                              ? 'bg-zinc-800 border-primary text-white shadow-xl scale-105' 
                              : 'bg-zinc-950/30 border-zinc-800/50 text-zinc-500 hover:border-zinc-700 hover:bg-zinc-900/30'
                          }`}
                        >
                          <div className={`p-2 rounded-xl transition-colors ${platform === p ? 'bg-primary text-white' : 'bg-zinc-900 text-zinc-600 group-hover:text-zinc-400'}`}>
                            {p === 'PC' && <Monitor className="w-5 h-5" />}
                            {p === 'PS5' && <Gamepad2 className="w-5 h-5" />}
                            {p === 'Xbox' && <Gamepad className="w-5 h-5" />}
                            {p === 'Nintendo Switch' && <SwitchCamera className="w-5 h-5" />}
                          </div>
                          <span className="text-[10px] font-black uppercase tracking-wider">{p}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Rating Slider */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-black text-zinc-500 uppercase tracking-[0.2em]">Мінімальний рейтинг</label>
                      <span className="bg-yellow-500/10 text-yellow-500 px-3 py-1 rounded-lg text-sm font-black border border-yellow-500/20">
                        {minRating === '0' ? 'Будь-який' : `${minRating}+ ★`}
                      </span>
                    </div>
                    <div className="relative pt-6">
                      <input 
                        type="range" 
                        min="0" 
                        max="5" 
                        step="0.5"
                        value={minRating}
                        onChange={(e) => setMinRating(e.target.value)}
                        className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-primary"
                      />
                      <div className="flex justify-between mt-4 text-[10px] text-zinc-600 font-black uppercase tracking-widest">
                        <span>Всі ігри</span>
                        <span>Тільки найкращі</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="pt-8 border-t border-zinc-800/50 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-2 text-zinc-500 italic text-sm">
                    <Filter className="w-4 h-4" />
                    Застосовано {Object.values({q: searchQuery, g: genre, p: platform, r: minRating}).filter(v => v && v !== 'all' && v !== '0').length} фільтрів
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                    <Button 
                      variant="ghost" 
                      className="w-full sm:w-auto text-zinc-500 hover:text-white font-bold px-6"
                      onClick={clearFilters}
                    >
                      Скинути все
                    </Button>
                    <Button 
                      className="w-full sm:w-auto px-10 rounded-2xl font-black shadow-xl shadow-primary/20"
                      onClick={() => setShowFilters(false)}
                    >
                      Застосувати
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="aspect-[3/4] bg-zinc-900/50 rounded-2xl animate-pulse border border-zinc-800" />
            ))}
          </div>
        ) : games.length > 0 ? (
          <motion.div 
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
          >
            <AnimatePresence mode="popLayout">
              {games.map((game) => (
                <motion.div
                  key={game._id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                >
                  <GameCard game={game} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="py-32 text-center space-y-8 glass-panel rounded-[2rem] border-zinc-800/50 bg-zinc-900/20 backdrop-blur-sm">
            <div className="w-24 h-24 bg-zinc-900/80 rounded-full flex items-center justify-center mx-auto border border-zinc-800 shadow-2xl">
              <Gamepad2 className="w-12 h-12 text-zinc-700" />
            </div>
            <div className="space-y-3">
              <h3 className="text-2xl font-bold text-white">Нічого не знайдено</h3>
              <p className="text-zinc-500 text-lg max-w-md mx-auto">
                Ми не змогли знайти ігор за вашим запитом. Спробуйте змінити фільтри або пошуковий запит.
              </p>
            </div>
            <Button variant="ghost" onClick={clearFilters}>Очистити пошук та фільтри</Button>
          </div>
        )}
      </section>
    </div>
  );
}
