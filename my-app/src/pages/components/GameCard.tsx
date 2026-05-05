'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Star, Calendar, Monitor, Gamepad2, ArrowRight } from 'lucide-react';
import { Card, Badge, Button } from '@/shared/components/UI';

interface GameCardProps {
  game: {
    _id: string;
    title: string;
    description: string;
    genre: string;
    platform: string[];
    rating: number;
    image?: string;
    releaseDate: string;
    developer?: string;
  };
}

export const GameCard = ({ game }: GameCardProps) => {
  const imageUrl = game.image 
    ? `http://localhost:3100${game.image}` 
    : 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -8 }}
      transition={{ duration: 0.3 }}
      className="h-[35rem]"
    >
      <Link href={`/games/${game._id}`} className="block h-full">
        <Card className="h-full flex flex-col group overflow-hidden border-zinc-800/50 hover:border-primary/50 transition-all duration-500 bg-zinc-900/20 backdrop-blur-sm">
          <div className="relative aspect-[3/4] overflow-hidden">
            <img 
              src={imageUrl} 
              alt={game.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-bg-dark via-transparent to-transparent opacity-60" />
            
            <div className="absolute top-3 left-3 flex flex-wrap gap-2">
              <Badge variant="primary" className="backdrop-blur-md bg-primary/80">
                {game.genre}
              </Badge>
            </div>

            <div className="absolute bottom-3 right-3">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 text-yellow-400 font-bold text-sm">
                <Star className="w-3.5 h-3.5 fill-current" />
                {game.rating}
              </div>
            </div>
          </div>

          <div className="p-6 flex flex-col flex-1">
            <div className="min-h-[4rem]">
              <h3 className="text-xl font-bold text-white group-hover:text-primary transition-colors line-clamp-2 leading-tight mb-2">
                {game.title}
              </h3>
              <div className="flex items-center gap-2 text-zinc-500 text-xs font-medium">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(game.releaseDate).getFullYear()}
                </span>
                <span className="opacity-30">•</span>
                <span className="flex items-center gap-1.5">
                  <Gamepad2 className="w-3.5 h-3.5" />
                  <span className="line-clamp-1">{game.developer || 'Unknown'}</span>
                </span>
              </div>
            </div>

            <div className="mt-4 mb-6 flex-1">
              <p className="text-zinc-400 text-sm line-clamp-3 leading-relaxed">
                {game.description}
              </p>
            </div>

            <div className="flex items-center justify-between mt-auto pt-4 border-t border-zinc-800/50">
              <div className="flex -space-x-2">
                {game.platform.slice(0, 3).map((p, i) => (
                  <div 
                    key={i}
                    className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-[10px] font-bold text-zinc-400 shadow-lg"
                    title={p}
                  >
                    {p[0]}
                  </div>
                ))}
                {game.platform.length > 3 && (
                  <div className="w-8 h-8 rounded-full bg-zinc-950 border border-zinc-800 flex items-center justify-center text-[10px] font-bold text-zinc-600">
                    +{game.platform.length - 3}
                  </div>
                )}
              </div>

              <div className="flex items-center text-sm font-black uppercase tracking-wider text-primary opacity-80 group-hover:opacity-100 transition-all">
                Деталі
                <ArrowRight className="w-4 h-4 ml-1.5 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </div>
        </Card>
      </Link>
    </motion.div>
  );
};
