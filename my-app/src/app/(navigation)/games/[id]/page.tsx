'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star,
  Calendar,
  Gamepad2,
  ArrowLeft,
  ArrowRight,
  Share2,
  Heart,
  Download,
  ShieldCheck,
  Trophy,
  Users,
  Clock,
  Image as ImageIcon,
  Monitor,
  ExternalLink,
  X
} from 'lucide-react';
import { Button, Badge, Skeleton } from '@/shared/components/UI';
import Link from 'next/link';
import { GameComments } from '@/shared/components/GameComments';
import { GameRating } from '@/shared/components/GameRating';
import { useAuthStore } from '@/shared/store/authStore';
import { GameModal } from '@/pages/components/AddGameModal';
import { Pencil } from 'lucide-react';

interface Game {
  _id: string;
  title: string;
  description: string;
  genre: string;
  platform: string[];
  rating: number;
  image?: string;
  screenshots?: string[];
  trailerUrl?: string;
  releaseDate: string;
  developer?: string;
  publisher?: string;
  price?: number;
  purchaseUrl?: string;
  systemRequirements?: {
    minimum?: string;
    recommended?: string;
  };
  addedBy?: string;
}

export default function GameDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [game, setGame] = useState<Game | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [activeScreenshotIndex, setActiveScreenshotIndex] = useState<number | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const { user } = useAuthStore();

  useEffect(() => {
    const fetchGame = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(`http://localhost:3100/api/games/${id}`);
        if (!response.ok) throw new Error('Game not found');
        const data = await response.json();
        setGame(data);
      } catch (error) {
        console.error('Failed to fetch game details:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchGame();
    }
  }, [id]);

  useEffect(() => {
    const checkWishlist = async () => {
      if (!user) return;
      try {
        const response = await fetch('http://localhost:3100/api/users/profile', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (data.wishlist && Array.isArray(data.wishlist)) {
          setIsLiked(data.wishlist.includes(id));
        }
      } catch (error) {
        console.error('Failed to check wishlist:', error);
      }
    };

    if (id && user) checkWishlist();
  }, [id, user]);

  const token = useAuthStore.getState().token;

  const handleWishlistToggle = async () => {
    if (!user) {
      alert('Будь ласка, увійдіть, щоб додавати ігри в бажане');
      return;
    }
    try {
      const response = await fetch(`http://localhost:3100/api/users/wishlist/${id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setIsLiked(data.inWishlist);
    } catch (error) {
      console.error('Failed to toggle wishlist:', error);
    }
  };

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveScreenshotIndex(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const imageUrl = game?.image
    ? `http://localhost:3100${game.image}`
    : 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop';

  const allScreenshots = game ? [imageUrl, ...(game.screenshots?.map(s => `http://localhost:3100${s}`) || [])] : [];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeScreenshotIndex === null) return;
      if (e.key === 'ArrowLeft') setActiveScreenshotIndex((i) => i !== null ? (i - 1 + allScreenshots.length) % allScreenshots.length : null);
      if (e.key === 'ArrowRight') setActiveScreenshotIndex((i) => i !== null ? (i + 1) % allScreenshots.length : null);
      if (e.key === 'Escape') setActiveScreenshotIndex(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeScreenshotIndex, allScreenshots.length]);

  if (isLoading) {
    return <GameDetailsSkeleton />;
  }

  if (!game) {
    return (
      <div className="container mx-auto px-4 py-32 text-center">
        <h1 className="text-3xl font-bold text-white mb-4">Гру не знайдено</h1>
        <Button onClick={() => router.back()}>Повернутися назад</Button>
      </div>
    );
  }

  const getYoutubeEmbedUrl = (url?: string) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) 
      ? `https://www.youtube.com/embed/${match[2]}` 
      : null;
  };

  const embedUrl = getYoutubeEmbedUrl(game.trailerUrl);

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeScreenshotIndex !== null) {
      setActiveScreenshotIndex((activeScreenshotIndex - 1 + allScreenshots.length) % allScreenshots.length);
    }
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeScreenshotIndex !== null) {
      setActiveScreenshotIndex((activeScreenshotIndex + 1) % allScreenshots.length);
    }
  };

  return (
    <div className="min-h-screen bg-bg-dark pb-24">
      {/* Hero Header */}
      <div className="relative h-[50vh] md:h-[75vh] w-full overflow-hidden">
        <img
          src={imageUrl}
          alt={game.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg-dark via-bg-dark/40 to-transparent" />

        <div className="absolute top-8 left-4 md:left-8 flex gap-4">
          <Button
            variant="ghost"
            size="sm"
            className="bg-black/20 backdrop-blur-md border-white/10 hover:bg-black/40"
            onClick={() => router.back()}
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            <span className="hidden sm:inline">Назад</span>
          </Button>

          {(user?.role === 'admin' || user?.id === game.addedBy) && (
            <Button
              variant="ghost"
              size="sm"
              className="bg-primary/20 backdrop-blur-md border-primary/20 hover:bg-primary/40 text-primary"
              onClick={() => setIsEditModalOpen(true)}
            >
              <Pencil className="w-5 h-5 mr-2" />
              <span className="hidden sm:inline">Редагувати</span>
            </Button>
          )}
        </div>

        <div className="absolute bottom-0 left-0 w-full p-6 md:p-12">
          <div className="container mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl space-y-4 md:space-y-6"
            >
              <div className="flex flex-wrap gap-2 md:gap-3">
                <Badge variant="primary" className="text-xs md:text-base py-1 px-3 md:px-4">{game.genre}</Badge>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-500/20 border border-yellow-500/30 text-yellow-500 font-bold text-xs md:text-sm backdrop-blur-md">
                  <Star className="w-3 h-3 md:w-4 md:h-4 fill-current" />
                  {game.rating} / 5
                </div>
              </div>

              <h1 className="text-3xl md:text-7xl font-black text-white tracking-tight drop-shadow-2xl">
                {game.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 md:gap-8 text-zinc-300 text-xs md:text-base font-medium">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                  <span>{new Date(game.releaseDate).toLocaleDateString('uk-UA', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Gamepad2 className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                  <span>{game.developer || 'Unknown Developer'}</span>
                </div>
                <div className="hidden sm:flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-primary" />
                  <span>Офіційна ліцензія</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="container mx-auto px-4 md:px-8 -mt-6 md:-mt-12 relative z-10">
        <div className="flex flex-col lg:grid lg:grid-cols-3 gap-8 md:gap-12">
          
          {/* Sidebar Actions - Top on mobile */}
          <div className="order-1 lg:order-2 space-y-6">
            <div className="glass-panel p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] bg-zinc-900/60 backdrop-blur-xl border-zinc-800 lg:sticky lg:top-24">
              <div className="space-y-6">
                <div className="space-y-6">
                  <div className="pb-6 border-b border-zinc-800/50">
                    <GameRating 
                      gameId={game._id} 
                      initialRating={game.rating} 
                      onRatingUpdate={(newAvg) => setGame(prev => prev ? { ...prev, rating: newAvg } : null)}
                    />
                  </div>

                  <div>
                    <p className="text-zinc-500 text-xs md:text-sm font-bold uppercase tracking-widest mb-1">Статус</p>
                    <p className="text-3xl md:text-4xl font-black text-white">Доступно</p>
                  </div>

                  <div className="flex flex-col gap-3 md:gap-4">
                    {(user?.role === 'admin' || user?.id === game.addedBy) && (
                      <Button 
                        variant="outline" 
                        className="w-full h-12 border-primary/30 text-primary hover:bg-primary/5 font-bold"
                        onClick={() => setIsEditModalOpen(true)}
                      >
                        <Pencil className="w-4 h-4 mr-2" />
                        Редагувати дані
                      </Button>
                    )}
                    {game.purchaseUrl ? (
                      <a href={game.purchaseUrl} target="_blank" rel="noopener noreferrer" className="block w-full">
                        <Button className="w-full h-14 text-base md:text-lg font-bold shadow-lg shadow-primary/20 group" size="lg">
                          Перейти до магазину
                          <ExternalLink className="w-5 h-5 ml-2 group-hover:translate-y-0.5 transition-transform" />
                        </Button>
                      </a>
                    ) : (
                      <Button className="w-full h-14 text-base md:text-lg font-bold shadow-lg shadow-primary/20 group" size="lg">
                        Завантажити
                        <Download className="w-5 h-5 ml-2 group-hover:translate-y-0.5 transition-transform" />
                      </Button>
                    )}

                    <div className="flex gap-3 md:gap-4">
                      <Button
                        variant="outline"
                        className={`flex-1 h-12 ${isLiked ? 'text-red-500 border-red-500/50 bg-red-500/5' : ''}`}
                        onClick={handleWishlistToggle}
                      >
                        <Heart className={`w-5 h-5 mr-2 ${isLiked ? 'fill-current' : ''}`} />
                        {isLiked ? 'В бажаному' : 'В бажане'}
                      </Button>
                      <Button variant="outline" className="h-12 w-12 p-0 flex items-center justify-center">
                        <Share2 className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-zinc-800/50 space-y-4">
                  <div className="flex items-center justify-between text-xs md:text-sm">
                    <span className="text-zinc-500 font-medium">Рейтинг</span>
                    <div className="flex items-center gap-1.5 text-yellow-500 font-bold">
                      <Star className="w-3.5 h-3.5 md:w-4 md:h-4 fill-current" />
                      {game.rating} / 5
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs md:text-sm">
                    <span className="text-zinc-500 font-medium">Розробник</span>
                    <span className="text-white font-semibold truncate ml-4 text-right">{game.developer || 'N/A'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content - Bottom on mobile */}
          <div className="order-2 lg:order-1 lg:col-span-2 space-y-8 md:space-y-12">
            <section className="glass-panel p-6 md:p-12 rounded-[2rem] md:rounded-[2.5rem] bg-zinc-900/40 backdrop-blur-xl border-zinc-800/50">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">Про гру</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-zinc-400 text-sm md:text-lg leading-relaxed whitespace-pre-wrap">
                  {game.description}
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mt-8 md:mt-12 pt-8 md:pt-12 border-t border-zinc-800/50">
                <div className="space-y-1">
                  <p className="text-zinc-500 text-[10px] md:text-sm uppercase tracking-wider font-bold">Платформи</p>
                  <p className="text-white text-sm md:text-base font-medium">{game.platform.join(', ')}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-zinc-500 text-[10px] md:text-sm uppercase tracking-wider font-bold">Розробник</p>
                  <p className="text-white text-sm md:text-base font-medium">{game.developer || 'N/A'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-zinc-500 text-[10px] md:text-sm uppercase tracking-wider font-bold">Видавець</p>
                  <p className="text-white text-sm md:text-base font-medium">{game.publisher || 'N/A'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-zinc-500 text-[10px] md:text-sm uppercase tracking-wider font-bold">Дата виходу</p>
                  <p className="text-white text-sm md:text-base font-medium">{new Date(game.releaseDate).getFullYear()}</p>
                </div>
              </div>
            </section>

            {/* Trailer Section */}
            {game.trailerUrl && (
              <section className="space-y-4 md:space-y-6">
                <h2 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-3">
                  <Gamepad2 className="w-6 h-6 md:w-8 md:h-8 text-primary" />
                  Трейлер гри
                </h2>
                <div className="aspect-video w-full rounded-[1.5rem] md:rounded-[2.5rem] overflow-hidden border border-zinc-800 shadow-2xl bg-black">
                  {embedUrl ? (
                    <iframe 
                      src={embedUrl}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <video 
                      src={`http://localhost:3100${game.trailerUrl}`}
                      className="w-full h-full"
                      controls
                      poster={imageUrl}
                    />
                  )}
                </div>
              </section>
            )}

            {/* Screenshots Gallery */}
            {allScreenshots.length > 0 && (
              <section className="space-y-4 md:space-y-6">
                <h2 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-3">
                  <ImageIcon className="w-6 h-6 md:w-8 md:h-8 text-primary" />
                  Галерея
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
                  {allScreenshots.map((src, index) => (
                    <motion.div
                      key={index}
                      whileHover={{ scale: 1.05 }}
                      className="aspect-video rounded-xl md:rounded-2xl overflow-hidden border border-zinc-800 cursor-pointer group"
                      onClick={() => setActiveScreenshotIndex(index)}
                    >
                      <img src={src} alt={`Screenshot ${index}`} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {/* System Requirements */}
            {(game.systemRequirements?.minimum || game.systemRequirements?.recommended) && (
              <section className="space-y-4 md:space-y-6">
                <h2 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-3">
                  <Monitor className="w-6 h-6 md:w-8 md:h-8 text-primary" />
                  Системні вимоги
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
                  {game.systemRequirements?.minimum && (
                    <div className="glass-panel p-6 md:p-8 rounded-2xl md:rounded-3xl bg-zinc-900/20 border-zinc-800/50">
                      <h3 className="text-lg md:text-xl font-bold text-white mb-4 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-zinc-500" />
                        Мінімальні
                      </h3>
                      <p className="text-zinc-400 text-xs md:text-sm leading-relaxed whitespace-pre-wrap">
                        {game.systemRequirements.minimum}
                      </p>
                    </div>
                  )}
                  {game.systemRequirements?.recommended && (
                    <div className="glass-panel p-6 md:p-8 rounded-2xl md:rounded-3xl bg-zinc-900/20 border-primary/20">
                      <h3 className="text-lg md:text-xl font-bold text-primary mb-4 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-primary" />
                        Рекомендовані
                      </h3>
                      <p className="text-zinc-400 text-xs md:text-sm leading-relaxed whitespace-pre-wrap">
                        {game.systemRequirements.recommended}
                      </p>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Comments Section */}
            <GameComments 
              gameId={id as string} 
              onRatingUpdate={(newAvg) => setGame(prev => prev ? { ...prev, rating: newAvg } : null)}
            />
          </div>
        </div>
      </div>

      {/* Screenshot Modal (Lightroom Slider) */}
      <AnimatePresence>
        {activeScreenshotIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center"
            onClick={() => setActiveScreenshotIndex(null)}
          >
            <div className="absolute top-8 left-1/2 -translate-x-1/2 px-6 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md text-white/60 text-xs font-black tracking-widest uppercase z-10">
              {activeScreenshotIndex + 1} / {allScreenshots.length}
            </div>

            <Button
              variant="ghost"
              className="absolute left-2 md:left-8 w-12 h-12 md:w-16 md:h-16 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white z-20 group transition-all"
              onClick={handlePrev}
            >
              <ArrowLeft className="w-6 h-6 md:w-8 md:h-8 group-hover:-translate-x-1 transition-transform" />
            </Button>

            <motion.div
              key={activeScreenshotIndex}
              initial={{ opacity: 0, x: 100, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -100, scale: 0.9 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative w-full max-w-7xl px-4 aspect-video flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img 
                src={allScreenshots[activeScreenshotIndex]} 
                className="max-w-full max-h-full object-contain rounded-3xl shadow-[0_0_100px_rgba(0,0,0,0.5)]" 
                alt="Fullscreen screenshot"
              />
            </motion.div>

            <Button
              variant="ghost"
              className="absolute right-2 md:right-8 w-12 h-12 md:w-16 md:h-16 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white z-20 group transition-all"
              onClick={handleNext}
            >
              <ArrowRight className="w-6 h-6 md:w-8 md:h-8 group-hover:translate-x-1 transition-transform" />
            </Button>

            <button
              onClick={() => setActiveScreenshotIndex(null)}
              className="absolute top-4 right-4 md:top-8 md:right-8 p-2 md:p-4 text-white/40 hover:text-white transition-colors z-20"
            >
              <X className="w-8 h-8 md:w-10 md:h-10" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <GameModal 
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSuccess={() => {
          // Re-fetch game data
          const fetchGame = async () => {
            const response = await fetch(`http://localhost:3100/api/games/${id}`);
            if (response.ok) {
              const data = await response.json();
              setGame(data);
            }
          };
          fetchGame();
        }}
        game={game}
        mode="admin" // Using admin mode logic but the backend will check permissions
      />
    </div>
  );
}

function GameDetailsSkeleton() {
  return (
    <div className="min-h-screen bg-bg-dark pb-24">
      <div className="h-[60vh] md:h-[75vh] bg-zinc-900 animate-pulse" />
      <div className="container mx-auto px-4 md:px-8 -mt-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-12">
            <div className="h-96 bg-zinc-900/40 rounded-[2.5rem] animate-pulse" />
          </div>
          <div className="h-80 bg-zinc-900/60 rounded-[2.5rem] animate-pulse" />
        </div>
      </div>
    </div>
  );
}
