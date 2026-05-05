import React from 'react';
import { cn } from '@/shared/utils/cn';
import { motion, HTMLMotionProps } from 'framer-motion';

interface CardProps extends HTMLMotionProps<"div"> {
  glass?: boolean;
  hoverable?: boolean;
}

export const Card = ({ 
  children, 
  className, 
  glass = true, 
  hoverable = true,
  ...props 
}: CardProps) => {
  return (
    <motion.div
      whileHover={hoverable ? { y: -5, transition: { duration: 0.2 } } : {}}
      className={cn(
        'rounded-2xl border border-zinc-800 overflow-hidden bg-zinc-900/40',
        glass && 'glass-panel',
        hoverable && 'hover:border-zinc-700 transition-colors',
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export const CardHeader = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn('p-6 border-b border-zinc-800', className)}>{children}</div>
);

export const CardContent = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn('p-6', className)}>{children}</div>
);

export const CardFooter = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn('p-6 border-t border-zinc-800 bg-zinc-900/20', className)}>{children}</div>
);
