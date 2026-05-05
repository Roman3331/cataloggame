'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, 
  Mail, 
  MapPin, 
  Calendar, 
  Camera, 
  Save, 
  Shield, 
  MessageSquare, 
  Star, 
  Clock,
  Layout,
  Pencil,
  Heart,
  X
} from 'lucide-react';
import { useAuthStore } from '@/shared/store/authStore';
import { Button, Input, Badge } from '@/shared/components/UI';
import { GameModal } from '@/pages/components/AddGameModal';
import { Gamepad2, ExternalLink } from 'lucide-react';
import Link from 'next/link';

export default function ProfilePage() {
  const { user, token, updateUser } = useAuthStore();
  const [profile, setProfile] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    bio: '',
    location: ''
  });
  const [selectedAvatar, setSelectedAvatar] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [userGames, setUserGames] = useState<any[]>([]);
  const [userSuggestions, setUserSuggestions] = useState<any[]>([]);
  const [userWishlist, setUserWishlist] = useState<any[]>([]);
  const [selectedGame, setSelectedGame] = useState<any>(null);
  const [isGameModalOpen, setIsGameModalOpen] = useState(false);

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('http://localhost:3100/api/users/profile', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      setProfile(data);
      updateUser(data);
      setFormData({
        username: data.username,
        bio: data.bio || '',
        location: data.location || ''
      });
      if (data.avatar) {
        setPreviewUrl(`http://localhost:3100${data.avatar}`);
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserGames = async () => {
    try {
      const response = await fetch('http://localhost:3100/api/users/games', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (Array.isArray(data)) {
        setUserGames(data);
      }
    } catch (error) {
      console.error('Failed to fetch user games:', error);
    }
  };

  const fetchUserSuggestions = async () => {
    try {
      const response = await fetch('http://localhost:3100/api/users/suggestions', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (Array.isArray(data)) {
        setUserSuggestions(data);
      }
    } catch (error) {
      console.error('Failed to fetch user suggestions:', error);
    }
  };

  const fetchUserWishlist = async () => {
    try {
      const response = await fetch('http://localhost:3100/api/users/wishlist', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (Array.isArray(data)) {
        setUserWishlist(data);
      }
    } catch (error) {
      console.error('Failed to fetch user wishlist:', error);
    }
  };

  useEffect(() => {
    if (token) {
      fetchProfile();
      fetchUserGames();
      fetchUserSuggestions();
      fetchUserWishlist();
    }
  }, [token]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedAvatar(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    try {
      // 1. Update text data
      const response = await fetch('http://localhost:3100/api/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      // 2. Update avatar if selected
      if (selectedAvatar) {
        const avatarData = new FormData();
        avatarData.append('avatar', selectedAvatar);
        await fetch('http://localhost:3100/api/users/profile/avatar', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: avatarData
        });
      }

      if (response.ok) {
        setIsEditing(false);
        fetchProfile();
        // You might want to update the auth store username too
      }
    } catch (error) {
      alert('Помилка при збереженні профілю');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 relative overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute top-0 left-0 w-full h-[40vh] bg-gradient-to-b from-primary/10 to-transparent -z-10" />
      <div className="absolute top-20 right-[10%] w-96 h-96 bg-primary/10 rounded-full blur-[120px] -z-10" />

      <div className="container mx-auto px-6 pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Profile Sidebar */}
          <div className="lg:col-span-4 space-y-8">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-panel p-8 rounded-[2.5rem] bg-zinc-900/40 border-zinc-800/50 text-center relative"
            >
              <div className="relative w-40 h-40 mx-auto mb-6 group">
                <div className="w-full h-full rounded-full overflow-hidden border-4 border-zinc-800 bg-zinc-950 shadow-2xl">
                  {previewUrl ? (
                    <img src={previewUrl} alt={profile?.username} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-700">
                      <User size={60} />
                    </div>
                  )}
                </div>
                
                {isEditing && (
                  <label className="absolute inset-0 bg-black/60 rounded-full flex flex-col items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera className="w-8 h-8 text-white mb-2" />
                    <span className="text-[10px] text-white font-black uppercase">Змінити фото</span>
                    <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
                  </label>
                )}

                <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg border-4 border-[#09090b]">
                  <Shield className="w-5 h-5 text-white" />
                </div>
              </div>

              <h2 className="text-3xl font-black text-white tracking-tight mb-2">{profile?.username}</h2>
              <div className="flex items-center justify-center gap-2 mb-6">
                <Badge variant="primary" className="px-3 py-1 text-[10px] font-black uppercase">
                  {profile?.role === 'admin' ? 'Адміністратор' : 'Геймер'}
                </Badge>
                <Badge variant="outline" className="px-3 py-1 text-[10px] font-black uppercase">
                  {userGames.length > 10 ? 'LEGEND' : userGames.length > 5 ? 'PRO' : userGames.length > 0 ? 'CONTRIBUTOR' : 'NEWBIE'}
                </Badge>
              </div>

              <div className="pt-6 border-t border-zinc-800/50 grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-xl font-black text-white">{userGames.length}</div>
                  <div className="text-[10px] text-zinc-500 font-bold uppercase">Додано ігор</div>
                </div>
                <div className="text-center border-l border-zinc-800/50">
                  <div className="text-xl font-black text-white">{userWishlist.length}</div>
                  <div className="text-[10px] text-zinc-500 font-bold uppercase">В бажаному</div>
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-panel p-8 rounded-[2.5rem] bg-zinc-900/40 border-zinc-800/50 space-y-6"
            >
              <h3 className="text-sm font-black text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                <Layout className="w-4 h-4 text-primary" /> Заповненість профілю
              </h3>
              
              <div className="space-y-4">
                <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all duration-1000" 
                    style={{ width: `${(profile?.avatar ? 33 : 0) + (profile?.bio ? 33 : 0) + (profile?.location ? 34 : 0)}%` }} 
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${profile?.avatar ? 'bg-primary' : 'bg-zinc-800'}`} />
                    <span className={`text-xs font-bold ${profile?.avatar ? 'text-zinc-300' : 'text-zinc-600'}`}>Аватар</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${profile?.bio ? 'bg-primary' : 'bg-zinc-800'}`} />
                    <span className={`text-xs font-bold ${profile?.bio ? 'text-zinc-300' : 'text-zinc-600'}`}>Біографія</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${profile?.location ? 'bg-primary' : 'bg-zinc-800'}`} />
                    <span className={`text-xs font-bold ${profile?.location ? 'text-zinc-300' : 'text-zinc-600'}`}>Місце проживання</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Main Profile Info */}
          <div className="lg:col-span-8 space-y-8">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel p-10 rounded-[2.5rem] bg-zinc-900/40 border-zinc-800/50 relative overflow-hidden"
            >
              <div className="flex justify-between items-center mb-10">
                <div>
                  <h1 className="text-4xl font-black text-white tracking-tighter mb-2">Налаштування профілю</h1>
                  <p className="text-zinc-500 font-medium">Керуйте своєю публічною інформацією та приватністю</p>
                </div>
                <Button 
                  variant={isEditing ? "outline" : "primary"}
                  onClick={() => isEditing ? setIsEditing(false) : setIsEditing(true)}
                  leftIcon={isEditing ? <X className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
                  className="rounded-2xl px-6 h-12"
                >
                  {isEditing ? 'Скасувати' : 'Редагувати'}
                </Button>
              </div>

              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-xs font-black text-zinc-500 uppercase tracking-widest ml-1">Юзернейм</label>
                    <Input 
                      disabled={!isEditing}
                      icon={<User className="w-5 h-5" />}
                      value={formData.username}
                      onChange={(e) => setFormData({...formData, username: e.target.value})}
                      className="bg-zinc-950/50 h-14 rounded-2xl border-zinc-800 text-white"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-xs font-black text-zinc-500 uppercase tracking-widest ml-1">Email</label>
                    <Input 
                      disabled={true}
                      icon={<Mail className="w-5 h-5" />}
                      value={profile?.email}
                      className="bg-zinc-950/20 h-14 rounded-2xl border-zinc-800/50 text-zinc-500"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-black text-zinc-500 uppercase tracking-widest ml-1">Місце проживання</label>
                  <Input 
                    disabled={!isEditing}
                    icon={<MapPin className="w-5 h-5" />}
                    placeholder="Напр. Київ, Україна"
                    value={formData.location}
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                    className="bg-zinc-950/50 h-14 rounded-2xl border-zinc-800 text-white"
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-black text-zinc-500 uppercase tracking-widest ml-1">Про себе</label>
                  <textarea 
                    disabled={!isEditing}
                    value={formData.bio}
                    onChange={(e) => setFormData({...formData, bio: e.target.value})}
                    placeholder="Розкажіть спільноті про себе..."
                    className="w-full min-h-[160px] bg-zinc-950/50 border border-zinc-800 rounded-3xl p-6 text-white focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all disabled:opacity-50 resize-none"
                  />
                </div>

                <div className="pt-6 border-t border-zinc-800/50 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-zinc-500 text-sm italic">
                    <Calendar className="w-4 h-4" />
                    Зареєстрований: {new Date(profile?.createdAt).toLocaleDateString('uk-UA')}
                  </div>
                  
                  <AnimatePresence>
                    {isEditing && (
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                      >
                        <Button 
                          className="px-10 h-14 rounded-2xl font-black shadow-xl shadow-primary/20"
                          leftIcon={<Save className="w-5 h-5" />}
                          onClick={handleSave}
                        >
                          ЗБЕРЕГТИ ЗМІНИ
                        </Button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Decorative Blur */}
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-primary/5 rounded-full blur-3xl" />
            </motion.div>

            {/* My Wishlist */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="glass-panel p-10 rounded-[2.5rem] bg-zinc-900/40 border-zinc-800/50"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black text-white tracking-tighter flex items-center gap-3">
                  <Heart className="w-6 h-6 text-red-500 fill-current" />
                  Моє бажане
                </h2>
                <Badge variant="outline" className="px-3 py-1 text-[10px] font-black">{userWishlist.length} ВСЬОГО</Badge>
              </div>

              {userWishlist.length === 0 ? (
                <div className="p-20 text-center flex flex-col items-center gap-4">
                  <div className="w-16 h-16 bg-zinc-950 rounded-2xl flex items-center justify-center border border-zinc-800 text-zinc-700">
                    <Heart size={32} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-white font-bold">Список бажаного порожній</p>
                    <p className="text-zinc-500 text-sm">Додавайте ігри, які хочете придбати або пройти пізніше</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {userWishlist.map((game) => (
                    <Link 
                      href={`/games/${game._id}`} 
                      key={game._id} 
                      className="group p-4 bg-zinc-950/50 rounded-3xl border border-zinc-800/50 hover:border-red-500/30 transition-all flex items-center gap-4"
                    >
                      <div className="w-16 h-20 rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 flex-shrink-0">
                        {game.image && <img src={`http://localhost:3100${game.image}`} className="w-full h-full object-cover" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-white font-bold truncate group-hover:text-red-500 transition-colors">{game.title}</h4>
                        <p className="text-xs text-zinc-500 font-medium">{game.genre}</p>
                        <div className="flex items-center gap-1 mt-2">
                          <Star className="w-3 h-3 text-yellow-500 fill-current" />
                          <span className="text-[10px] text-zinc-400 font-bold">{game.rating}</span>
                        </div>
                      </div>
                      <div className="p-2 rounded-lg text-zinc-500 group-hover:text-red-500 transition-colors">
                        <ExternalLink className="w-4 h-4" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </motion.div>

            {/* My Added Games */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-panel p-10 rounded-[2.5rem] bg-zinc-900/40 border-zinc-800/50"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black text-white tracking-tighter">Мої додані ігри</h2>
                <Badge variant="outline" className="px-3 py-1 text-[10px] font-black">{userGames.length} ВСЬОГО</Badge>
              </div>

              {userGames.length === 0 ? (
                <div className="p-20 text-center flex flex-col items-center gap-4">
                  <div className="w-16 h-16 bg-zinc-950 rounded-2xl flex items-center justify-center border border-zinc-800 text-zinc-700">
                    <Gamepad2 size={32} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-white font-bold">Ви ще не додали жодної гри</p>
                    <p className="text-zinc-500 text-sm">Ваші схвалені пропозиції з'являться тут</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {userGames.map((game) => (
                    <div key={game._id} className="group p-4 bg-zinc-950/50 rounded-3xl border border-zinc-800/50 hover:border-primary/30 transition-all flex items-center gap-4">
                      <div className="w-16 h-20 rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 flex-shrink-0">
                        {game.image && <img src={`http://localhost:3100${game.image}`} className="w-full h-full object-cover" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-white font-bold truncate group-hover:text-primary transition-colors">{game.title}</h4>
                        <p className="text-xs text-zinc-500 font-medium">{game.genre}</p>
                        <div className="flex items-center gap-1 mt-2">
                          <Star className="w-3 h-3 text-yellow-500 fill-current" />
                          <span className="text-[10px] text-zinc-400 font-bold">{game.rating}</span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0 rounded-lg hover:bg-zinc-800"
                          onClick={() => {
                            setSelectedGame(game);
                            setIsGameModalOpen(true);
                          }}
                        >
                          <Pencil className="w-3.5 h-3.5 text-zinc-400" />
                        </Button>
                        <a 
                          href={`/games/${game._id}`}
                          target="_blank"
                          className="h-8 w-8 flex items-center justify-center rounded-lg text-zinc-400 hover:bg-primary/10 hover:text-primary transition-all"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>

            {/* My Suggestions */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-panel p-10 rounded-[2.5rem] bg-zinc-900/40 border-zinc-800/50"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black text-white tracking-tighter">Мої запити</h2>
                <Badge variant="outline" className="px-3 py-1 text-[10px] font-black">{userSuggestions.length} ВСЬОГО</Badge>
              </div>

              {userSuggestions.length === 0 ? (
                <div className="p-20 text-center text-zinc-600 font-bold uppercase tracking-widest text-xs">
                  Жодних запитів на додавання
                </div>
              ) : (
                <div className="space-y-4">
                  {userSuggestions.map((s) => (
                    <div key={s._id} className="p-4 bg-zinc-950/50 rounded-3xl border border-zinc-800/50 flex items-center justify-between">
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-12 h-16 rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 flex-shrink-0">
                          {s.image && <img src={`http://localhost:3100${s.image}`} className="w-full h-full object-cover" />}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-white font-bold truncate">{s.title}</h4>
                          <p className="text-xs text-zinc-500">{new Date(s.createdAt).toLocaleDateString('uk-UA')}</p>
                        </div>
                      </div>
                      <Badge 
                        variant={s.status === 'pending' ? 'outline' : s.status === 'approved' ? 'primary' : 'outline'}
                        className={
                          s.status === 'pending' ? 'text-yellow-500 border-yellow-500/20' : 
                          s.status === 'approved' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 
                          'text-red-500 border-red-500/20'
                        }
                      >
                        {s.status === 'pending' ? 'Очікує' : s.status === 'approved' ? 'Схвалено' : 'Відхилено'}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      <GameModal 
        isOpen={isGameModalOpen}
        onClose={() => setIsGameModalOpen(false)}
        onSuccess={() => {
          fetchUserGames();
          setIsGameModalOpen(false);
        }}
        game={selectedGame}
        mode="admin"
      />
    </div>
  );
}
