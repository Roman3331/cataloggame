'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Send, Trash2, User, Clock, AlertTriangle } from 'lucide-react';
import { Button, Modal } from '@/shared/components/UI';
import { useAuthStore } from '@/shared/store/authStore';

interface Comment {
  _id: string;
  gameId: string;
  userId: string;
  username: string;
  userAvatar?: string;
  content: string;
  createdAt: string;
}

interface GameCommentsProps {
  gameId: string;
  onRatingUpdate?: (newRating: number) => void;
}

export const GameComments: React.FC<GameCommentsProps> = ({ gameId, onRatingUpdate }) => {
  const { user, isAuthenticated } = useAuthStore();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Deletion Modal State
  const [commentToDelete, setCommentToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchComments = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`http://localhost:3100/api/comments/${gameId}`);
      if (response.ok) {
        const data = await response.json();
        setComments(data);
      }
    } catch (error) {
      console.error('Failed to fetch comments:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (gameId) {
      fetchComments();

      let ws: WebSocket;
      let retryCount = 0;
      const maxRetries = 3;

      const connectWS = () => {
        // Using localhost and path parameter for better stability
        const wsUrl = `ws://localhost:3100/ws/${gameId}`;
        console.log(`🔌 Attempting WS connection to ${wsUrl}...`);
        
        ws = new WebSocket(wsUrl);

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.type === 'NEW_COMMENT') {
              setComments(prev => {
                if (prev.find(c => c._id === data.comment._id)) return prev;
                return [data.comment, ...prev];
              });
            } else if (data.type === 'DELETE_COMMENT') {
              setComments(prev => prev.filter(c => c._id !== data.commentId));
            } else if (data.type === 'UPDATE_RATING') {
              if (onRatingUpdate) onRatingUpdate(data.rating);
            }
          } catch (error) {
            console.error('❌ WS Message error:', error);
          }
        };

        ws.onopen = () => {
          console.log('✅ Connected to Comments WS');
          retryCount = 0;
        };

        ws.onerror = (error) => {
          console.error('⚠️ WS Error details:', error);
        };

        ws.onclose = (e) => {
          console.log(`ℹ️ WS Closed (code: ${e.code}, reason: ${e.reason})`);
          if (retryCount < maxRetries) {
            retryCount++;
            console.log(`🔄 Retrying WS connection (${retryCount}/${maxRetries})...`);
            setTimeout(connectWS, 2000);
          }
        };
      };

      connectWS();

      return () => {
        if (ws) ws.close();
      };
    }
  }, [gameId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !isAuthenticated) return;

    try {
      setIsSubmitting(true);
      const response = await fetch('http://localhost:3100/api/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${useAuthStore.getState().token}`,
        },
        body: JSON.stringify({
          gameId,
          content: newComment,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setNewComment('');
        // We don't necessarily need to fetch again as WS will handle it, 
        // but adding it locally for instant feedback is already done by the POST logic if we want,
        // however the WS listener checks for duplicates.
        setComments(prev => [data, ...prev]);
      }
    } catch (error) {
      console.error('Failed to post comment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!commentToDelete) return;

    try {
      setIsDeleting(true);
      const response = await fetch(`http://localhost:3100/api/comments/${commentToDelete}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${useAuthStore.getState().token}`,
        },
      });

      if (response.ok) {
        setComments(prev => prev.filter(c => c._id !== commentToDelete));
      }
    } catch (error) {
      console.error('Failed to delete comment:', error);
    } finally {
      setIsDeleting(false);
      setCommentToDelete(null);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    show: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15
      }
    },
    exit: { 
      opacity: 0, 
      scale: 0.9, 
      x: -20,
      transition: { duration: 0.2 }
    }
  };

  return (
    <section className="space-y-8 mt-16">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-white flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-xl">
            <MessageSquare className="w-8 h-8 text-primary" />
          </div>
          Коментарі 
          <span className="text-zinc-500 text-xl font-medium">({comments.length})</span>
        </h2>
      </div>

      {/* Add Comment Form */}
      {isAuthenticated ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-6 rounded-[2rem] bg-zinc-900/40 border-zinc-800/50 shadow-2xl relative overflow-hidden group"
        >
          <div className="absolute top-0 left-0 w-1 h-full bg-primary/50 opacity-0 group-focus-within:opacity-100 transition-opacity" />
          <form onSubmit={handleSubmit} className="flex gap-4">
            <div className="w-12 h-12 rounded-2xl bg-zinc-800 flex items-center justify-center overflow-hidden flex-shrink-0 border border-zinc-700/50 shadow-inner">
              {user?.avatar ? (
                <img src={`http://localhost:3100${user.avatar}`} alt={user.username} className="w-full h-full object-cover" />
              ) : (
                <User className="w-6 h-6 text-zinc-500" />
              )}
            </div>
            <div className="flex-1 space-y-4">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Поділіться своїми враженнями від гри..."
                className="w-full bg-zinc-950/50 border border-zinc-800/50 rounded-2xl p-4 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all resize-none h-28 custom-scrollbar"
              />
              <div className="flex justify-end items-center gap-4">
                <span className="text-xs text-zinc-600 font-medium">
                  {newComment.length} / 1000
                </span>
                <Button 
                  type="submit" 
                  disabled={isSubmitting || !newComment.trim()}
                  className="px-8 rounded-xl font-bold shadow-lg shadow-primary/10 active:scale-95 transition-transform"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                  ) : (
                    <Send className="w-4 h-4 mr-2" />
                  )}
                  Надіслати
                </Button>
              </div>
            </div>
          </form>
        </motion.div>
      ) : (
        <div className="glass-panel p-10 rounded-[2rem] bg-zinc-900/40 border-dashed border-zinc-800/50 text-center space-y-4">
          <div className="w-16 h-16 bg-zinc-800/50 rounded-full flex items-center justify-center mx-auto mb-2">
            <User className="w-8 h-8 text-zinc-600" />
          </div>
          <h3 className="text-xl font-bold text-white">Приєднуйтесь до обговорення</h3>
          <p className="text-zinc-500 max-w-md mx-auto">Тільки зареєстровані користувачі можуть залишати коментарі та оцінювати ігри</p>
          <Button variant="outline" className="rounded-xl px-8 border-zinc-700 hover:bg-zinc-800" onClick={() => window.location.href = '/login'}>Увійти в акаунт</Button>
        </div>
      )}

      {/* Comments List */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="space-y-6"
      >
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 bg-zinc-900/40 rounded-[2rem] animate-pulse border border-zinc-800/30" />
          ))
        ) : comments.length > 0 ? (
          <AnimatePresence mode="popLayout">
            {comments.map((comment) => (
              <motion.div
                key={comment._id}
                variants={itemVariants}
                layout
                className="glass-panel p-6 rounded-[2rem] bg-zinc-900/20 border-zinc-800/30 hover:bg-zinc-900/40 hover:border-zinc-700/50 transition-all duration-300 group"
              >
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-zinc-950 flex items-center justify-center overflow-hidden flex-shrink-0 border border-zinc-800 shadow-sm">
                    {comment.userAvatar ? (
                      <img src={`http://localhost:3100${comment.userAvatar}`} alt={comment.username} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center">
                        <User className="w-6 h-6 text-zinc-600" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="font-bold text-white text-lg group-hover:text-primary transition-colors">{comment.username}</span>
                        <div className="flex items-center gap-1.5 text-zinc-500 text-xs">
                          <Clock className="w-3 h-3" />
                          {new Date(comment.createdAt).toLocaleDateString('uk-UA', {
                            day: 'numeric',
                            month: 'long',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                      {user?.id === comment.userId && (
                        <button
                          onClick={() => setCommentToDelete(comment._id)}
                          className="p-2.5 text-zinc-600 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                    <div className="bg-zinc-950/30 rounded-2xl p-4 border border-zinc-800/20 group-hover:border-zinc-700/30 transition-colors">
                      <p className="text-zinc-400 leading-relaxed whitespace-pre-wrap">
                        {comment.content}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        ) : (
          <div className="text-center py-20 bg-zinc-900/10 rounded-[3rem] border border-dashed border-zinc-800/50">
            <div className="w-20 h-20 bg-zinc-900/50 rounded-full flex items-center justify-center mx-auto mb-6">
              <MessageSquare className="w-10 h-10 text-zinc-700" />
            </div>
            <h4 className="text-xl font-bold text-zinc-500 mb-2">Коментарів поки немає</h4>
            <p className="text-zinc-600">Будьте першим, хто поділиться своєю думкою про цю гру!</p>
          </div>
        )}
      </motion.div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!commentToDelete}
        onClose={() => setCommentToDelete(null)}
        title="Видалити коментар?"
        maxWidth="sm"
        footer={
          <div className="flex gap-4">
            <Button
              variant="outline"
              className="flex-1 rounded-xl"
              onClick={() => setCommentToDelete(null)}
              disabled={isDeleting}
            >
              Скасувати
            </Button>
            <Button
              className="flex-1 rounded-xl bg-red-600 hover:bg-red-700 border-red-600"
              onClick={confirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                'Так, видалити'
              )}
            </Button>
          </div>
        }
      >
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
          <p className="text-zinc-400">
            Ви впевнені, що хочете видалити цей коментар? Цю дію неможливо буде скасувати.
          </p>
        </div>
      </Modal>
    </section>
  );
};
