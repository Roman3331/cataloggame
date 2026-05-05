'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Gamepad2, 
  Users, 
  Settings, 
  Plus, 
  Search, 
  MoreVertical,
  TrendingUp,
  Package,
  Trash2,
  ExternalLink,
  Pencil,
  MessageSquare,
  Star,
  ChevronRight,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  Menu,
  X as CloseIcon
} from 'lucide-react';
import { useAuthStore } from '@/shared/store/authStore';
import { redirect } from 'next/navigation';
import { cn } from '@/shared/utils/cn';
import { Button, Sidebar, Header, Input, Badge } from '@/shared/components/UI';
import { GameModal } from '@/pages/components/AddGameModal';

export default function AdminDashboard() {
  const { user, isAuthenticated, token } = useAuthStore();
  const [activeTab, setActiveTab] = useState('games');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedGame, setSelectedGame] = useState<any>(null);
  const [games, setGames] = useState<any[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [dashboardStats, setDashboardStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const fetchGames = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('http://localhost:3100/api/games');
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

  const fetchSuggestions = async () => {
    try {
      const response = await fetch('http://localhost:3100/api/suggestions/admin/list', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (Array.isArray(data)) {
        setSuggestions(data);
      }
    } catch (error) {
      console.error('Failed to fetch suggestions:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch('http://localhost:3100/api/admin/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (Array.isArray(data)) setUsers(data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const fetchDashboardStats = async () => {
    try {
      const response = await fetch('http://localhost:3100/api/admin/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setDashboardStats(data);
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      fetchGames();
      fetchSuggestions();
      fetchUsers();
      fetchDashboardStats();
    }
  }, [isAuthenticated, user]);

  const handleApprove = async (id: string) => {
    try {
      const response = await fetch(`http://localhost:3100/api/suggestions/admin/${id}/approve`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        alert('Гру успішно додано до каталогу!');
        fetchSuggestions();
        fetchGames();
      }
    } catch (error) {
      alert('Помилка при схваленні');
    }
  };

  const handleReject = async (id: string) => {
    try {
      const response = await fetch(`http://localhost:3100/api/suggestions/admin/${id}/reject`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        alert('Запит відхилено');
        fetchSuggestions();
      }
    } catch (error) {
      alert('Помилка при відхиленні');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Ви впевнені, що хочете видалити цю гру?')) return;
    
    try {
      const response = await fetch(`http://localhost:3100/api/admin/games/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        setGames(games.filter(g => g._id !== id));
      }
    } catch (error) {
      alert('Помилка при видаленні гри');
    }
  };

  const handleEdit = (game: any) => {
    setSelectedGame(game);
    setIsModalOpen(true);
  };

  const handleDeleteUser = async (id: string) => {
    if (!confirm('Ви впевнені, що хочете видалити цього користувача?')) return;
    try {
      const response = await fetch(`http://localhost:3100/api/admin/users/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) fetchUsers();
    } catch (error) {
      alert('Помилка при видаленні користувача');
    }
  };

  const handleAdd = () => {
    setSelectedGame(null);
    setIsModalOpen(true);
  };

  if (!isAuthenticated || user?.role !== 'admin') {
    if (typeof window !== 'undefined') redirect('/');
    return null;
  }

  const sidebarItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Огляд', onClick: () => setActiveTab('dashboard') },
    { id: 'games', icon: Gamepad2, label: 'Керування іграми', onClick: () => setActiveTab('games') },
    { id: 'requests', icon: MessageSquare, label: 'Запити', onClick: () => setActiveTab('requests') },
    { id: 'users', icon: Users, label: 'Користувачі', onClick: () => setActiveTab('users') },
    { id: 'stats', icon: TrendingUp, label: 'Аналітика', onClick: () => setActiveTab('stats') },
  ];

  const filteredGames = games.filter(g => 
    g.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    g.genre.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#09090b] flex flex-col lg:flex-row overflow-x-hidden">
      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between p-4 bg-zinc-950 border-b border-zinc-800/50 sticky top-0 z-[60]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-primary to-blue-600 rounded-lg flex items-center justify-center">
            <Settings className="text-white w-4 h-4 animate-spin-slow" />
          </div>
          <span className="text-sm font-black text-white tracking-tighter">ADMIN</span>
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          className="p-2 h-auto"
          onClick={() => setIsSidebarOpen(true)}
        >
          <Menu className="w-6 h-6 text-white" />
        </Button>
      </div>

      {/* Backdrop for mobile sidebar */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[51] lg:hidden"
          />
        )}
      </AnimatePresence>

      <Sidebar 
        items={sidebarItems.map(item => ({ ...item, onClick: () => { item.onClick(); setIsSidebarOpen(false); } }))} 
        activeId={activeTab}
        className={cn(
          "fixed inset-y-0 left-0 z-[70] w-72 lg:relative lg:translate-x-0 transition-transform duration-300 ease-in-out border-zinc-800/50 bg-zinc-950",
          !isSidebarOpen && "-translate-x-full"
        )}
        logo={
          <div className="flex items-center justify-between mb-4 w-full">
            <div className="flex items-center gap-3 px-2">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
                <Settings className="text-white w-5 h-5 animate-spin-slow" />
              </div>
              <div>
                <span className="text-lg font-black text-white tracking-tighter block leading-none">ADMIN</span>
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Control Panel</span>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              className="lg:hidden p-2 h-auto text-zinc-500 hover:text-white"
              onClick={() => setIsSidebarOpen(false)}
            >
              <CloseIcon className="w-6 h-6" />
            </Button>
          </div>
        }
      />

      <main className="flex-1 p-4 md:p-8 lg:p-12 overflow-x-hidden bg-gradient-to-br from-[#09090b] via-[#09090b] to-primary/5">
        <Header 
          title={activeTab === 'games' ? 'Управління' : activeTab === 'dashboard' ? 'Огляд' : activeTab === 'users' ? 'Користувачі' : 'Звіт'}
          description="Повний контроль"
          className="mb-8 md:mb-12"
          actions={
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto">
              <div className="relative group flex-1 sm:flex-initial">
                <div className="absolute inset-0 bg-primary/5 blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity" />
                <Input 
                  placeholder="Пошук..." 
                  icon={<Search className="w-4 h-4 text-zinc-500" />}
                  className="w-full sm:w-64 lg:w-72 bg-zinc-900/50 border-zinc-800 rounded-2xl h-12 relative z-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button 
                className="h-12 px-6 rounded-2xl font-black shadow-xl shadow-primary/20 group whitespace-nowrap"
                leftIcon={<Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />}
                onClick={handleAdd}
              >
                ДОДАТИ
              </Button>
            </div>
          }
        />

        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {[
            { label: 'Бібліотека', value: dashboardStats?.games?.value || games.length, icon: Gamepad2, color: 'text-blue-400', trend: dashboardStats?.games?.trend || '+5%', up: dashboardStats?.games?.up !== false },
            { label: 'Користувачі', value: dashboardStats?.users?.value || '0', icon: Users, color: 'text-purple-400', trend: dashboardStats?.users?.trend || '+10%', up: true },
            { label: 'Запити', value: dashboardStats?.suggestions?.value || '0', icon: MessageSquare, color: 'text-green-400', trend: dashboardStats?.suggestions?.trend || '0%', up: dashboardStats?.suggestions?.up !== false },
            { label: 'Обсяг даних', value: dashboardStats?.storage?.value || '1.2 TB', icon: Package, color: 'text-pink-400', trend: dashboardStats?.storage?.trend || '+0.8%', up: true },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-panel p-8 rounded-[2rem] bg-zinc-900/40 border-zinc-800/50 relative overflow-hidden group hover:border-primary/30 transition-colors"
            >
              <div className="flex justify-between items-start mb-6">
                <div className={`p-3 rounded-2xl bg-zinc-950 border border-zinc-800 ${stat.color} group-hover:scale-110 transition-transform`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div className={`flex items-center gap-1 text-[10px] font-black px-2 py-1 rounded-full bg-zinc-950 border border-zinc-800 ${stat.up ? 'text-green-500' : 'text-red-500'}`}>
                  {stat.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {stat.trend}
                </div>
              </div>
              <div className="text-3xl font-black text-white mb-1 tracking-tight">{stat.value}</div>
              <div className="text-zinc-500 text-xs font-bold uppercase tracking-widest">{stat.label}</div>
              
              <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors" />
            </motion.div>
          ))}
        </div>

        {/* Content Area */}
        <AnimatePresence mode="wait">
          {activeTab === 'games' ? (
            <motion.div
              key="games"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="glass-panel rounded-[2.5rem] bg-zinc-900/40 border-zinc-800/50 overflow-hidden shadow-2xl"
            >
              <div className="p-8 border-b border-zinc-800/50 flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-3">
                    <div className="w-2 h-8 bg-primary rounded-full shadow-[0_0_10px_rgba(var(--primary-rgb),0.5)]" />
                    Список ігор
                  </h2>
                  <Badge variant="outline" className="px-3 py-1 text-[10px] font-black bg-zinc-950">
                    {filteredGames.length} ВСЬОГО
                  </Badge>
                </div>
              </div>

              <div className="overflow-x-auto">
                {filteredGames.length === 0 ? (
                  <div className="p-32 text-center flex flex-col items-center gap-6">
                    <div className="w-20 h-20 bg-zinc-950 rounded-[2rem] flex items-center justify-center border border-zinc-800">
                      <Gamepad2 className="w-10 h-10 text-zinc-700" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xl font-bold text-white">Каталог порожній</h3>
                      <p className="text-zinc-500 max-w-xs mx-auto">Додайте свою першу гру, щоб вона з'явилася в цьому списку.</p>
                    </div>
                  </div>
                ) : (
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em] border-b border-zinc-800/50 bg-zinc-950/30">
                        <th className="px-8 py-5">Гра</th>
                        <th className="px-8 py-5">Категорія</th>
                        <th className="px-8 py-5">Рейтинг</th>
                        <th className="px-8 py-5">Дата виходу</th>
                        <th className="px-8 py-5 text-right">Дії</th>
                      </tr>
                    </thead>
                    <tbody className="text-zinc-300 divide-y divide-zinc-800/30">
                      {filteredGames.map((game) => (
                        <tr key={game._id} className="hover:bg-zinc-800/20 transition-colors group">
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-16 bg-zinc-950 rounded-xl overflow-hidden flex-shrink-0 border border-zinc-800 shadow-lg">
                                {game.image && (
                                  <img 
                                    src={`http://localhost:3100${game.image}`} 
                                    alt={game.title}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                  />
                                )}
                              </div>
                              <div>
                                <div className="font-bold text-white group-hover:text-primary transition-colors">{game.title}</div>
                                <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-tight">{game.developer || 'Unknown Dev'}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <Badge variant="outline" className="text-[10px] font-black">{game.genre}</Badge>
                          </td>
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-1.5">
                              <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                              <span className="font-bold text-white">{game.rating}</span>
                            </div>
                          </td>
                          <td className="px-8 py-5 text-zinc-500 text-xs font-bold">
                            {game.releaseDate}
                          </td>
                          <td className="px-8 py-5 text-right">
                            <div className="flex items-center justify-end gap-2 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="w-10 h-10 p-0 rounded-xl hover:bg-zinc-800"
                                onClick={() => handleEdit(game)}
                              >
                                <Pencil className="w-4 h-4 text-zinc-400" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="w-10 h-10 p-0 rounded-xl hover:bg-red-500/10"
                                onClick={() => handleDelete(game._id)}
                              >
                                <Trash2 className="w-4 h-4 text-red-500" />
                              </Button>
                              <a 
                                href={`/games/${game._id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-10 h-10 flex items-center justify-center rounded-xl text-zinc-400 hover:text-primary hover:bg-primary/10 transition-colors"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </motion.div>
          ) : activeTab === 'requests' ? (
            <motion.div
              key="requests"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="glass-panel rounded-[2.5rem] bg-zinc-900/40 border-zinc-800/50 overflow-hidden shadow-2xl"
            >
              <div className="p-8 border-b border-zinc-800/50 flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-3">
                    <div className="w-2 h-8 bg-blue-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                    Запити на додавання
                  </h2>
                  <Badge variant="primary" className="px-3 py-1 text-[10px] font-black bg-zinc-950">
                    {suggestions.filter(s => s.status === 'pending').length} НОВИХ
                  </Badge>
                </div>
              </div>

              <div className="overflow-x-auto">
                {suggestions.length === 0 ? (
                  <div className="p-32 text-center flex flex-col items-center gap-6">
                    <div className="w-20 h-20 bg-zinc-950 rounded-[2rem] flex items-center justify-center border border-zinc-800">
                      <MessageSquare className="w-10 h-10 text-zinc-700" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xl font-bold text-white">Жодного запиту</h3>
                      <p className="text-zinc-500 max-w-xs mx-auto">Коли користувачі запропонують ігри, вони з'являться тут.</p>
                    </div>
                  </div>
                ) : (
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em] border-b border-zinc-800/50 bg-zinc-950/30">
                        <th className="px-8 py-5">Гра</th>
                        <th className="px-8 py-5">Категорія</th>
                        <th className="px-8 py-5">Дата запиту</th>
                        <th className="px-8 py-5">Статус</th>
                        <th className="px-8 py-5 text-right">Дії</th>
                      </tr>
                    </thead>
                    <tbody className="text-zinc-300 divide-y divide-zinc-800/30">
                      {suggestions.map((s) => (
                        <tr key={s._id} className="hover:bg-zinc-800/20 transition-colors group">
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-16 bg-zinc-950 rounded-xl overflow-hidden flex-shrink-0 border border-zinc-800">
                                {s.image && (
                                  <img 
                                    src={`http://localhost:3100${s.image}`} 
                                    alt={s.title}
                                    className="w-full h-full object-cover"
                                  />
                                )}
                              </div>
                              <div className="font-bold text-white">{s.title}</div>
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <Badge variant="outline" className="text-[10px] font-black">{s.genre}</Badge>
                          </td>
                          <td className="px-8 py-5 text-zinc-500 text-xs font-bold">
                            {new Date(s.createdAt).toLocaleDateString('uk-UA')}
                          </td>
                          <td className="px-8 py-5">
                            <Badge 
                              variant={s.status === 'pending' ? 'outline' : s.status === 'approved' ? 'primary' : 'outline'}
                              className={cn(
                                "px-3 py-1 text-[10px] font-black uppercase",
                                s.status === 'pending' ? 'text-yellow-500 border-yellow-500/20' : 
                                s.status === 'approved' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 
                                'text-red-500 border-red-500/20'
                              )}
                            >
                              {s.status === 'pending' ? 'Очікує' : s.status === 'approved' ? 'Схвалено' : 'Відхилено'}
                            </Badge>
                          </td>
                          <td className="px-8 py-5 text-right">
                            {s.status === 'pending' && (
                              <div className="flex items-center justify-end gap-3">
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="text-red-500 hover:bg-red-500/10 font-bold"
                                  onClick={() => handleReject(s._id)}
                                >
                                  Відхилити
                                </Button>
                                <Button 
                                  size="sm" 
                                  className="bg-green-600 hover:bg-green-500 text-white font-black px-6 rounded-xl"
                                  onClick={() => handleApprove(s._id)}
                                >
                                  Схвалити
                                </Button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </motion.div>
          ) : activeTab === 'users' ? (
            <motion.div
              key="users"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="glass-panel rounded-[2.5rem] bg-zinc-900/40 border-zinc-800/50 overflow-hidden shadow-2xl"
            >
              <div className="p-8 border-b border-zinc-800/50">
                <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-3">
                  <div className="w-2 h-8 bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]" />
                  База користувачів
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em] border-b border-zinc-800/50 bg-zinc-950/30">
                      <th className="px-8 py-5">Користувач</th>
                      <th className="px-8 py-5">Email</th>
                      <th className="px-8 py-5">Роль</th>
                      <th className="px-8 py-5 text-right">Дії</th>
                    </tr>
                  </thead>
                  <tbody className="text-zinc-300 divide-y divide-zinc-800/30">
                    {users.map((u) => (
                      <tr key={u._id} className="hover:bg-zinc-800/20 transition-colors group">
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center overflow-hidden">
                              {u.avatar ? <img src={`http://localhost:3100${u.avatar}`} className="w-full h-full object-cover" /> : <Users className="w-5 h-5 text-zinc-600" />}
                            </div>
                            <span className="font-bold text-white">{u.username}</span>
                          </div>
                        </td>
                        <td className="px-8 py-5 text-zinc-500 font-medium">{u.email}</td>
                        <td className="px-8 py-5">
                          <Badge variant={u.role === 'admin' ? 'primary' : 'outline'} className="text-[10px] font-black uppercase">
                            {u.role === 'admin' ? 'Адмін' : 'Користувач'}
                          </Badge>
                        </td>
                        <td className="px-8 py-5 text-right">
                          {u.role !== 'admin' && (
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-red-500 hover:bg-red-500/10 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity"
                              onClick={() => handleDeleteUser(u._id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          ) : activeTab === 'stats' ? (
            <motion.div
              key="stats"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8"
            >
              <div className="glass-panel p-10 rounded-[3rem] bg-zinc-900/40 border-zinc-800/50 space-y-8">
                <h3 className="text-xl font-black text-white flex items-center gap-3">
                  <TrendingUp className="w-6 h-6 text-primary" /> Популярність категорій
                </h3>
                <div className="space-y-6">
                  {[
                    { name: 'Бойовики', value: 85 },
                    { name: 'Пригоди', value: 72 },
                    { name: 'Рольові ігри', value: 64 },
                    { name: 'Інді', value: 58 },
                    { name: 'Симулятори', value: 42 }
                  ].map((cat, i) => (
                    <div key={cat.name} className="space-y-2">
                      <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-zinc-400">
                        <span>{cat.name}</span>
                        <span>{cat.value}%</span>
                      </div>
                      <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${cat.value}%` }}
                          transition={{ duration: 1, delay: i * 0.1 }}
                          className="h-full bg-primary" 
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="glass-panel p-10 rounded-[3rem] bg-zinc-900/40 border-zinc-800/50 flex flex-col items-center justify-center text-center space-y-6">
                <div className="w-24 h-24 rounded-full border-8 border-primary border-t-zinc-800 animate-spin-slow" />
                <div>
                  <h3 className="text-2xl font-black text-white">Аналітика в реальному часі</h3>
                  <p className="text-zinc-500 mt-2">Система автоматично збирає дані про активність користувачів.</p>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-8"
            >
               <div className="glass-panel p-10 rounded-[3rem] bg-zinc-900/40 border-zinc-800/50">
                  <h3 className="text-lg font-black text-white mb-6 uppercase tracking-widest flex items-center gap-3">
                    <TrendingUp className="w-5 h-5 text-primary" /> Остання активність
                  </h3>
                  <div className="space-y-6">
                    {games.slice(0, 4).map((game, i) => (
                      <div key={game._id} className="flex items-center gap-4 group">
                        <div className="w-12 h-12 rounded-xl bg-zinc-800 overflow-hidden border border-zinc-700 flex-shrink-0">
                          {game.image && <img src={`http://localhost:3100${game.image}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-bold text-white truncate">{game.title}</div>
                          <div className="text-[10px] text-zinc-500 font-bold uppercase">Додано {new Date(game.createdAt).toLocaleDateString('uk-UA')}</div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-primary transition-colors" />
                      </div>
                    ))}
                    {games.length === 0 && <p className="text-zinc-600 italic">Активності поки немає</p>}
                  </div>
               </div>
               <div className="glass-panel p-10 rounded-[3rem] bg-zinc-900/40 border-zinc-800/50">
                  <h3 className="text-lg font-black text-white mb-6 uppercase tracking-widest">Останні запити</h3>
                  <div className="space-y-4">
                    {suggestions.slice(0, 3).map(s => (
                      <div key={s._id} className="flex items-center justify-between p-4 bg-zinc-950/50 rounded-2xl border border-zinc-800/50">
                        <span className="font-bold text-white">{s.title}</span>
                        <Badge variant="outline" className="text-[10px]">{s.status}</Badge>
                      </div>
                    ))}
                    {suggestions.length === 0 && <p className="text-zinc-600 italic">Запитів поки немає</p>}
                  </div>
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <GameModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchGames}
        game={selectedGame}
      />
    </div>
  );
}
