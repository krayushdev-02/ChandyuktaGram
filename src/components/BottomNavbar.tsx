'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, Video, MessageSquare, User } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '@/store/useStore';

export function BottomNavbar() {
  const pathname = usePathname();
  const { currentUser } = useStore();

  const navItems = [
    { name: 'Feed', href: '/feed', icon: Home },
    { name: 'Explore', href: '/explore', icon: Search },
    { name: 'Reels', href: '/reels', icon: Video },
    { name: 'Messages', href: '/messages', icon: MessageSquare, badge: 3 },
    { name: 'Profile', href: `/profile/${currentUser?.username || 'chand_preview'}`, icon: User },
  ];

  return (
    <div className="md:hidden fixed bottom-4 left-4 right-4 z-40">
      <nav className="glass-panel-glow border border-[var(--card-border)] rounded-2xl flex items-center justify-around py-3 px-2 shadow-2xl backdrop-blur-xl">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`relative p-2 rounded-xl transition-all duration-150 ${
                isActive ? 'text-[var(--primary)]' : 'text-[var(--foreground-secondary)]'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="active-bottom-indicator"
                  className="absolute inset-0 bg-[var(--primary)]/10 border-b-2 border-[var(--primary)] rounded-xl -z-10"
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                />
              )}
              
              <div className="relative">
                <Icon size={22} className={isActive ? 'scale-110' : ''} />
                {item.badge && (
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-[var(--secondary)] text-[8px] text-white rounded-full flex items-center justify-center font-bold">
                    {item.badge}
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
