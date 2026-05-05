'use client';

import React from 'react';
import Link from 'next/link';
import { Gamepad2, Github, Twitter, Instagram, Mail, ChevronRight, Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="relative mt-24 border-t border-white/5 bg-[#09090b]/80 backdrop-blur-2xl overflow-hidden">
      {/* Decorative Gradients */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[120px] -translate-y-1/2 pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px] translate-y-1/2 pointer-events-none" />

      <div className="container mx-auto px-6 py-20 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
          
          {/* Brand Column */}
          <div className="space-y-6">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(255,59,48,0.3)] group-hover:scale-110 transition-transform duration-300">
                <Gamepad2 className="w-7 h-7 text-white" />
              </div>
              <span className="text-2xl font-black text-white tracking-tighter">
                GAME<span className="text-primary">VAULT</span>
              </span>
            </Link>
            <p className="text-zinc-500 text-sm leading-relaxed max-w-xs">
              Найкращий каталог ігор для справжніх геймерів. Відкривайте нові світи, діліться враженнями та збирайте свою ідеальну колекцію.
            </p>
            <div className="flex items-center gap-4">
              {[
                { icon: <Github className="w-5 h-5" />, href: "#" },
                { icon: <Twitter className="w-5 h-5" />, href: "#" },
                { icon: <Instagram className="w-5 h-5" />, href: "#" },
              ].map((social, i) => (
                <a 
                  key={i} 
                  href={social.href}
                  className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-primary/20 hover:border-primary/30 transition-all duration-300"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-6">
            <h4 className="text-white font-black uppercase tracking-[0.2em] text-xs">Навігація</h4>
            <ul className="space-y-4">
              {[
                { label: 'Головна', href: '/' },
                { label: 'Каталог', href: '/#catalog' },
                { label: 'Топ ігор', href: '/?minRating=4.5' },
                { label: 'Профіль', href: '/profile' }
              ].map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-zinc-500 hover:text-primary flex items-center gap-2 group transition-colors">
                    <ChevronRight className="w-4 h-4 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
                    <span className="text-sm font-bold">{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div className="space-y-6">
            <h4 className="text-white font-black uppercase tracking-[0.2em] text-xs">Категорії</h4>
            <ul className="space-y-4">
              {['Бойовики', 'Пригоди', 'Рольові ігри', 'Інді', 'Симулятори'].map((link) => (
                <li key={link}>
                  <Link href={`/?genre=${encodeURIComponent(link)}`} className="text-zinc-500 hover:text-primary flex items-center gap-2 group transition-colors">
                    <ChevronRight className="w-4 h-4 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
                    <span className="text-sm font-bold">{link}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-6">
            <h4 className="text-white font-black uppercase tracking-[0.2em] text-xs">Контакти</h4>
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 text-primary">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-white text-sm font-bold">Email</p>
                  <p className="text-zinc-500 text-sm">support@gamevault.com</p>
                </div>
              </div>
              <div className="p-6 rounded-[2rem] bg-gradient-to-br from-white/5 to-transparent border border-white/10 space-y-3">
                <p className="text-white text-xs font-black uppercase tracking-widest">Підписка</p>
                <div className="relative">
                  <input 
                    type="email" 
                    placeholder="Ваш email"
                    className="w-full h-12 bg-zinc-950 border border-zinc-800 rounded-xl px-4 text-xs text-white focus:outline-none focus:border-primary transition-colors"
                  />
                  <button className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white hover:scale-105 transition-transform">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-20 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-zinc-600 text-xs font-bold uppercase tracking-widest">
            © 2026 GAMEVAULT. ВСІ ПРАВА ЗАХИЩЕНІ.
          </p>
          <div className="flex items-center gap-2 text-zinc-600 text-xs font-bold uppercase tracking-widest">
            Зроблено з <Heart className="w-4 h-4 text-primary fill-current inline mx-1" /> для геймерів
          </div>
        </div>
      </div>
    </footer>
  );
};
