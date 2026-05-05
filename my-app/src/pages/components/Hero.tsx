'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Star, ArrowRight, Play, Gamepad2, ShieldCheck, Zap } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/shared/components/UI';

interface HeroProps {
  isAuthenticated: boolean;
  username?: string;
}

export const Hero = ({ isAuthenticated, username }: HeroProps) => {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center pt-20 pb-32 px-6 overflow-hidden">
      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
        
        {/* Abstract Grid Overlay */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-50 mix-blend-overlay" />
        <div className="absolute inset-0 bg-gradient-to-b from-bg-dark/0 via-bg-dark/80 to-bg-dark" />
      </div>

      <div className="container mx-auto relative z-10">
        <div className="flex flex-col items-center text-center max-w-5xl mx-auto">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 text-zinc-300 text-xs font-black uppercase tracking-[0.2em] mb-10"
          >
            <div className="w-2 h-2 rounded-full bg-primary animate-ping" />
            Каталог ігор нового покоління
          </motion.div>
          
          {/* Main Title */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-6xl md:text-8xl font-black text-white mb-8 tracking-tighter leading-[0.9] drop-shadow-2xl"
          >
            ГРАЙ. ВІДСТЕЖУЙ. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-blue-400 to-primary bg-[length:200%_auto] animate-gradient">ПЕРЕМАГАЙ.</span>
          </motion.h1>
          
          {/* Subtext */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-zinc-400 text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed font-medium"
          >
            Приєднуйтесь до преміальної спільноти геймерів. <br className="hidden md:block" />
            Відкрийте для себе тисячі проектів з усього світу в один клік.
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-6 w-full"
          >
            {isAuthenticated ? (
              <div className="glass-panel px-8 py-4 rounded-2xl border-primary/20 bg-primary/5 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                  <Gamepad2 className="w-5 h-5 text-primary" />
                </div>
                <div className="text-left">
                  <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest">З поверненням</p>
                  <p className="text-white font-black text-lg">{username}</p>
                </div>
              </div>
            ) : (
              <>
                <Link href="/auth" className="w-full sm:w-auto">
                  <Button className="w-full h-16 px-12 text-lg font-black rounded-2xl shadow-2xl shadow-primary/30 group" size="lg">
                    СТВОРИТИ АКАУНТ
                    <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Button 
                  variant="outline" 
                  className="w-full sm:w-auto h-16 px-12 text-lg font-black rounded-2xl border-zinc-800 bg-zinc-900/30 backdrop-blur-md hover:bg-zinc-800 transition-all flex items-center gap-2"
                  size="lg"
                  onClick={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  <Play className="w-5 h-5 fill-current" />
                  КАТАЛОГ
                </Button>
              </>
            )}
          </motion.div>
        </div>
      </div>

      {/* Floating Elements */}
      <motion.div
        animate={{ y: [0, -20, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1/4 right-[10%] hidden xl:block opacity-20"
      >
        <Zap className="w-24 h-24 text-primary" />
      </motion.div>
      <motion.div
        animate={{ y: [0, 20, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-1/4 left-[10%] hidden xl:block opacity-20"
      >
        <ShieldCheck className="w-24 h-24 text-blue-500" />
      </motion.div>
    </section>
  );
};
