'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { useAuthStore } from '@/shared/store/authStore';

interface GameRatingProps {
  gameId: string;
  initialRating: number;
  onRatingUpdate?: (newRating: number) => void;
}

export const GameRating: React.FC<GameRatingProps> = ({ gameId, initialRating, onRatingUpdate }) => {
  const { isAuthenticated } = useAuthStore();
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [currentRating, setCurrentRating] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && gameId) {
      fetchUserRating();
    }
  }, [isAuthenticated, gameId]);

  const fetchUserRating = async () => {
    try {
      const response = await fetch(`http://localhost:3100/api/ratings/${gameId}`, {
        headers: {
          'Authorization': `Bearer ${useAuthStore.getState().token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        if (data) setCurrentRating(data.value);
      }
    } catch (error) {
      console.error('Failed to fetch user rating:', error);
    }
  };

  const handleRate = async (value: number) => {
    if (!isAuthenticated || isSubmitting) return;

    try {
      setIsSubmitting(true);
      const response = await fetch('http://localhost:3100/api/ratings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${useAuthStore.getState().token}`,
        },
        body: JSON.stringify({ gameId, value }),
      });

      if (response.ok) {
        const data = await response.json();
        setCurrentRating(value);
        if (onRatingUpdate) onRatingUpdate(data.average);
      }
    } catch (error) {
      console.error('Failed to submit rating:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-zinc-500 text-sm font-bold uppercase tracking-widest">Твоя оцінка</span>
        {!isAuthenticated && (
          <span className="text-zinc-600 text-[10px] uppercase font-bold">(Увійдіть щоб оцінити)</span>
        )}
      </div>
      
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <motion.button
            key={star}
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleRate(star)}
            onMouseEnter={() => setHoveredRating(star)}
            onMouseLeave={() => setHoveredRating(null)}
            disabled={!isAuthenticated || isSubmitting}
            className={`relative p-1 transition-colors ${!isAuthenticated ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
          >
            <Star
              className={`w-7 h-7 ${
                (hoveredRating !== null ? star <= hoveredRating : star <= currentRating)
                  ? 'fill-yellow-500 text-yellow-500'
                  : 'text-zinc-700'
              } transition-colors drop-shadow-[0_0_8px_rgba(234,179,8,0.2)]`}
            />
          </motion.button>
        ))}
      </div>
      
      {currentRating > 0 && (
        <motion.p 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-yellow-500 text-sm font-medium"
        >
          Ви поставили цій грі {currentRating} з 5
        </motion.p>
      )}
    </div>
  );
};
