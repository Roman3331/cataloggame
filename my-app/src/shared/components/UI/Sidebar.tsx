'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/shared/utils/cn';

export interface SidebarItem {
  id: string;
  label: string;
  icon: React.ElementType;
  href?: string;
  onClick?: () => void;
}

interface SidebarProps {
  items: SidebarItem[];
  activeId?: string;
  className?: string;
  logo?: React.ReactNode;
}

export const Sidebar = ({ items, activeId, className, logo }: SidebarProps) => {
  const pathname = usePathname();

  return (
    <aside className={cn(
      'w-64 border-r border-zinc-800 p-6 flex flex-col gap-8 bg-zinc-900/10 backdrop-blur-md',
      className
    )}>
      {logo && (
        <div className="px-2">
          {logo}
        </div>
      )}

      <nav className="flex flex-col gap-1.5">
        {items.map((item) => {
          const isActive = activeId === item.id || (item.href && pathname === item.href);
          const Icon = item.icon;

          const content = (
            <>
              <Icon className={cn('w-5 h-5 transition-colors', isActive ? 'text-white' : 'text-zinc-500')} />
              <span className="font-medium">{item.label}</span>
            </>
          );

          const baseClasses = cn(
            'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group w-full text-left',
            isActive 
              ? 'bg-primary text-white shadow-lg shadow-primary/20' 
              : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/50'
          );

          if (item.href) {
            return (
              <Link key={item.id} href={item.href} className={baseClasses}>
                {content}
              </Link>
            );
          }

          return (
            <button key={item.id} onClick={item.onClick} className={baseClasses}>
              {content}
            </button>
          );
        })}
      </nav>
    </aside>
  );
};
