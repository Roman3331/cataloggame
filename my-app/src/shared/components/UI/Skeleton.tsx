import React from 'react';
import { cn } from '@/shared/utils/cn';

interface SkeletonProps {
  className?: string;
  circle?: boolean;
}

export const Skeleton = ({ className, circle }: SkeletonProps) => {
  return (
    <div
      className={cn(
        'animate-pulse bg-zinc-800/50',
        circle ? 'rounded-full' : 'rounded-lg',
        className
      )}
    />
  );
};
