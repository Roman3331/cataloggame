'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Gamepad2, Users, TrendingUp, Trophy, Zap, Flame } from 'lucide-react';

export const Stats = () => {
  const [data, setData] = React.useState({ games: 0, users: 0, suggestions: 0 });

  React.useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('http://localhost:3100/api/games/stats');
        const stats = await response.json();
        setData(stats);
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      }
    };
    fetchStats();
  }, []);

  const stats = [
    { 
      icon: Gamepad2, 
      label: 'Ігор у базі', 
      value: data.games.toLocaleString(),
      color: 'text-primary',
      bg: 'bg-primary/10',
      border: 'group-hover:border-primary/50'
    },
    { 
      icon: Users, 
      label: 'Активних геймерів', 
      value: data.users.toLocaleString(),
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
      border: 'group-hover:border-blue-500/50'
    },
    { 
      icon: Flame, 
      label: 'Щотижневі оновлення', 
      value: '24/7',
      color: 'text-orange-500',
      bg: 'bg-orange-500/10',
      border: 'group-hover:border-orange-500/50'
    },
  ];

  return (
    <section className="py-24 px-6 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[150%] bg-primary/5 rounded-[100%] blur-[120px] -z-10" />
      
      <div className="container mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`glass-panel p-10 rounded-[2.5rem] bg-zinc-900/40 backdrop-blur-xl border-zinc-800/50 flex flex-col items-center text-center group transition-all duration-500 hover:-translate-y-2 ${stat.border}`}
            >
              <div className={`w-16 h-16 ${stat.bg} rounded-2xl flex items-center justify-center mb-6 border border-white/5 shadow-inner transition-transform duration-500 group-hover:rotate-[10deg] group-hover:scale-110`}>
                <stat.icon className={`w-8 h-8 ${stat.color} drop-shadow-[0_0_8px_rgba(var(--primary-rgb),0.5)]`} />
              </div>
              <div className="text-4xl font-black text-white mb-2 tracking-tight">{stat.value}</div>
              <div className="text-zinc-500 font-bold uppercase tracking-widest text-xs">{stat.label}</div>
              
              {/* Decorative Line */}
              <div className="w-8 h-1 bg-zinc-800 rounded-full mt-6 group-hover:w-16 group-hover:bg-primary transition-all duration-500" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
