import React from 'react';
import { cn } from '@/shared/utils/cn';

interface HeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}

export const Header = ({ title, description, actions, className }: HeaderProps) => {
  return (
    <header className={cn('flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8', className)}>
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight mb-1">
          {title}
        </h1>
        {description && (
          <p className="text-zinc-500 font-medium">
            {description}
          </p>
        )}
      </div>
      
      {actions && (
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {actions}
        </div>
      )}
    </header>
  );
};
