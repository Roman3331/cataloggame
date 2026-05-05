'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { Modal, Input, Button } from '@/shared/components/UI';
import { Gamepad2, FileText, Image as ImageIcon, Star, Calendar, Tag, Link as LinkIcon, Upload, Building2, Monitor, Plus, X } from 'lucide-react';
import { useAuthStore } from '@/shared/store/authStore';

interface GameModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  game?: any;
  mode?: 'admin' | 'suggest';
}

export const GameModal = ({ isOpen, onClose, onSuccess, game, mode = 'admin' }: GameModalProps) => {
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [selectedVideo, setSelectedVideo] = React.useState<File | null>(null);
  const [screenshots, setScreenshots] = React.useState<File[]>([]);
  const [existingScreenshots, setExistingScreenshots] = React.useState<string[]>([]);
  const { user } = useAuthStore();
  
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      title: '',
      description: '',
      genre: '',
      platform: '',
      releaseDate: '',
      rating: 0,
      purchaseUrl: '',
      developer: '',
      publisher: '',
      minReq: '',
      recReq: '',
      trailerUrl: '',
    }
  });

  React.useEffect(() => {
    if (game) {
      reset({
        title: game.title,
        description: game.description,
        genre: game.genre,
        platform: Array.isArray(game.platform) ? game.platform.join(', ') : game.platform,
        releaseDate: game.releaseDate,
        rating: game.rating,
        purchaseUrl: game.purchaseUrl || '',
        developer: game.developer || '',
        publisher: game.publisher || '',
        minReq: game.systemRequirements?.minimum || '',
        recReq: game.systemRequirements?.recommended || '',
        trailerUrl: game.trailerUrl || '',
      });
      setExistingScreenshots(game.screenshots || []);
    } else {
      reset({
        title: '',
        description: '',
        genre: '',
        platform: '',
        releaseDate: '',
        rating: 0,
        purchaseUrl: '',
        developer: '',
        publisher: '',
        minReq: '',
        recReq: '',
        trailerUrl: '',
      });
      setExistingScreenshots([]);
    }
    setSelectedFile(null);
    setSelectedVideo(null);
    setScreenshots([]);
  }, [game, reset, isOpen]);

  const onSubmit = async (data: any) => {
    try {
      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('description', data.description);
      formData.append('genre', data.genre);
      formData.append('platform', JSON.stringify(data.platform.split(',').map((p: string) => p.trim())));
      formData.append('releaseDate', data.releaseDate);
      formData.append('rating', data.rating);
      formData.append('purchaseUrl', data.purchaseUrl);
      formData.append('developer', data.developer);
      formData.append('publisher', data.publisher);
      formData.append('minReq', data.minReq);
      formData.append('recReq', data.recReq);
      formData.append('trailerUrl', data.trailerUrl || '');
      
      if (selectedFile) {
        formData.append('image', selectedFile);
      }

      if (selectedVideo) {
        formData.append('video', selectedVideo);
      }
      
      screenshots.forEach(file => {
        formData.append('screenshots[]', file);
      });

      const token = localStorage.getItem('auth-storage') 
        ? JSON.parse(localStorage.getItem('auth-storage')!).state.token 
        : '';

      let url = '';
      if (mode === 'suggest') {
        url = 'http://localhost:3100/api/suggestions';
      } else {
        // If user is admin, use admin endpoint, otherwise use regular game endpoint
        const isAdmin = user?.role === 'admin';
        url = game 
          ? (isAdmin ? `http://localhost:3100/api/admin/games/${game._id}` : `http://localhost:3100/api/games/${game._id}`)
          : (isAdmin ? 'http://localhost:3100/api/admin/games' : 'http://localhost:3100/api/admin/games'); // Regular users shouldn't create games directly
      }
      
      const method = (game) ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 
          'Authorization': `Bearer ${token}`
        },
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Не вдалося зберегти дані');
      }

      if (mode === 'suggest') {
        alert('Дякуємо! Ваш запит надіслано на розгляд адміністратору.');
      }

      reset();
      setSelectedFile(null);
      setSelectedVideo(null);
      setScreenshots([]);
      onSuccess();
      onClose();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const removeScreenshot = (index: number) => {
    setScreenshots(screenshots.filter((_, i) => i !== index));
  };

  const removeExistingScreenshot = (path: string) => {
    setExistingScreenshots(existingScreenshots.filter(p => p !== path));
    // Note: In a real app, you'd want to tell the server to delete this specific file
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={mode === 'suggest' ? 'Запропонувати гру' : (game ? 'Редагувати гру' : 'Додати нову гру')} 
      maxWidth="xl"
      footer={
        <div className="flex justify-end gap-3">
          <Button type="button" variant="ghost" onClick={onClose}>
            Скасувати
          </Button>
          <Button type="submit" form="add-game-form" isLoading={isSubmitting}>
            {mode === 'suggest' ? 'Відправити на розгляд' : (game ? 'Зберегти зміни' : 'Додати гру')}
          </Button>
        </div>
      }
    >
      <form id="add-game-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input
            {...register('title', { required: 'Назва обов\'язкова' })}
            label="Назва гри"
            placeholder="напр. Cyberpunk 2077"
            icon={<Gamepad2 className="w-5 h-5" />}
            error={errors.title?.message}
          />
          
          <Input
            {...register('genre', { required: 'Жанр обов\'язковий' })}
            label="Жанр"
            placeholder="напр. RPG, Action"
            icon={<Tag className="w-5 h-5" />}
            error={errors.genre?.message}
          />

          <Input
            {...register('platform', { required: 'Платформи обов\'язкові' })}
            label="Платформи (через кому)"
            placeholder="напр. PC, PS5, Xbox"
            icon={<ImageIcon className="w-5 h-5" />}
            error={errors.platform?.message}
          />

          <Input
            {...register('releaseDate', { required: 'Дата релізу обов\'язкова' })}
            label="Дата релізу"
            type="date"
            icon={<Calendar className="w-5 h-5" />}
            error={errors.releaseDate?.message}
          />

          <Input
            {...register('developer')}
            label="Розробник"
            placeholder="напр. CD Projekt Red"
            icon={<Building2 className="w-5 h-5" />}
          />

          <Input
            {...register('publisher')}
            label="Видавець"
            placeholder="напр. Warner Bros."
            icon={<Building2 className="w-5 h-5" />}
          />

          <Input
            {...register('rating', { 
              required: 'Рейтинг обов\'язковий',
              min: { value: 0, message: 'Мін 0' },
              max: { value: 10, message: 'Макс 10' }
            })}
            label="Рейтинг (0-10)"
            type="number"
            step="0.1"
            icon={<Star className="w-5 h-5" />}
            error={errors.rating?.message}
          />

          <Input
            {...register('purchaseUrl')}
            label="Посилання на гру (Steam/Epic)"
            placeholder="https://store.steampowered.com/..."
            icon={<LinkIcon className="w-5 h-5" />}
          />
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-zinc-400 ml-1 flex items-center gap-2">
                <Monitor className="w-4 h-4" /> Мінімальні вимоги
              </label>
              <textarea
                {...register('minReq')}
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-lg px-4 py-3 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200 min-h-[100px] text-sm"
                placeholder="Процесор, відеокарта, ОЗП..."
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-zinc-400 ml-1 flex items-center gap-2">
                <Monitor className="w-4 h-4 text-primary" /> Рекомендовані вимоги
              </label>
              <textarea
                {...register('recReq')}
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-lg px-4 py-3 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200 min-h-[100px] text-sm"
                placeholder="Процесор, відеокарта, ОЗП..."
              />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-zinc-400 ml-1">Обкладинка (файл)</label>
            <div className="flex items-center gap-4">
              <label className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-zinc-800 hover:border-primary/50 rounded-xl p-6 transition-colors cursor-pointer bg-zinc-900/50 group">
                <Upload className="w-8 h-8 text-zinc-600 group-hover:text-primary transition-colors mb-2" />
                <span className="text-sm text-zinc-500 group-hover:text-zinc-300">
                  {selectedFile ? selectedFile.name : 'Натисніть для вибору обкладинки'}
                </span>
                <input 
                  type="file" 
                  className="hidden" 
                  accept="image/*"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                />
              </label>
              {selectedFile && (
                <div className="w-24 h-24 rounded-lg overflow-hidden border border-zinc-800">
                  <img 
                    src={URL.createObjectURL(selectedFile)} 
                    alt="Preview" 
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-zinc-400 ml-1">Скріншоти (декілька файлів)</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {screenshots.map((file, index) => (
                <div key={index} className="relative aspect-video rounded-lg overflow-hidden border border-zinc-800 group">
                  <img 
                    src={URL.createObjectURL(file)} 
                    alt={`Screenshot ${index}`} 
                    className="w-full h-full object-cover"
                  />
                  <button 
                    type="button"
                    onClick={() => removeScreenshot(index)}
                    className="absolute top-1 right-1 p-1 bg-black/60 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-zinc-800 hover:border-primary/50 rounded-xl aspect-video transition-colors cursor-pointer bg-zinc-900/50 group">
                <Plus className="w-6 h-6 text-zinc-600 group-hover:text-primary transition-colors" />
                <input 
                  type="file" 
                  className="hidden" 
                  accept="image/*" 
                  multiple
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    setScreenshots([...screenshots, ...files]);
                  }}
                />
              </label>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-zinc-400 ml-1 flex items-center gap-2">
              <LinkIcon className="w-4 h-4 text-primary" /> Трейлер гри (YouTube посилання)
            </label>
            <Input
              {...register('trailerUrl')}
              placeholder="https://www.youtube.com/watch?v=..."
              className="bg-zinc-900/50 border-zinc-800"
            />
            
            <div className="relative">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-zinc-800/50"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-[#09090b] px-2 text-zinc-500 font-bold">або завантажте файл</span>
              </div>
            </div>

            <label className="flex flex-col items-center justify-center border-2 border-dashed border-zinc-800 hover:border-primary/50 rounded-xl p-6 transition-colors cursor-pointer bg-zinc-900/50 group">
              <Upload className="w-8 h-8 text-zinc-600 group-hover:text-primary transition-colors mb-2" />
              <span className="text-sm text-zinc-500 group-hover:text-zinc-300">
                {selectedVideo ? selectedVideo.name : 'Натисніть для вибору відеофайлу'}
              </span>
              <input 
                type="file" 
                className="hidden" 
                accept="video/*"
                onChange={(e) => setSelectedVideo(e.target.files?.[0] || null)}
              />
            </label>
          </div>
        </div>

        <div className="w-full space-y-1.5">
          <label className="text-sm font-medium text-zinc-400 ml-1">Опис</label>
          <textarea
            {...register('description', { required: 'Опис обов\'язковий' })}
            className="w-full bg-zinc-900/50 border border-zinc-800 rounded-lg px-4 py-3 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200 min-h-[120px]"
            placeholder="Введіть опис гри..."
          />
          {errors.description && <p className="text-xs text-red-400 ml-1">{errors.description.message}</p>}
        </div>
      </form>
    </Modal>
  );
};
