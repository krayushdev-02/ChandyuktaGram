'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Home, Search, Video, MessageSquare, User, 
  ShieldAlert, Bell, Palette, LogOut, ChevronLeft, ChevronRight, Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore, ThemeType } from '@/store/useStore';
import { supabase } from '@/lib/supabase';

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { 
    currentUser, setCurrentUser, theme, setTheme,
    isSidebarCollapsed, toggleSidebar 
  } = useStore();
  
  const [showThemeSelector, setShowThemeSelector] = useState(false);

  const menuItems = [
    { name: 'Feed', href: '/feed', icon: Home },
    { name: 'Explore', href: '/explore', icon: Search },
    { name: 'Reels', href: '/reels', icon: Video },
    { 
      name: 'Messages', 
      href: '/messages', 
      icon: MessageSquare,
      badge: 3 // Unread messages badge
    },
    { 
      name: 'Notifications', 
      href: '#', 
      icon: Bell, 
      action: 'notifications',
      badge: 2 
    },
    { 
      name: 'Profile', 
      href: `/profile/${currentUser?.username || 'chand_preview'}`, 
      icon: User 
    },
    { name: 'Admin Panel', href: '/admin', icon: ShieldAlert },
  ];

  const themes: { id: ThemeType; label: string; bg: string }[] = [
    { id: 'dark', label: 'Neon Dark', bg: 'bg-[#161616]' },
    { id: 'light', label: 'Clean Light', bg: 'bg-[#FFFFFF] border border-gray-200' },
    { id: 'amoled', label: 'AMOLED Black', bg: 'bg-[#000000] border border-zinc-800' },
    { id: 'cyberpunk', label: 'Cyberpunk', bg: 'bg-[#170926] border border-[#FF007F]' },
    { id: 'minimal', label: 'Minimalist', bg: 'bg-[#1C1C1C]' },
    { id: 'glass', label: 'Crystal Glass', bg: 'glass-panel' },
    { id: 'gradient', label: 'Magic Mesh', bg: 'bg-gradient-to-br from-[#0F021A] to-[#6C63FF]/30' }
  ];

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
    router.push('/');
  };

  return (
    <aside 
      className={`hidden md:flex flex-col h-screen sticky top-0 border-r border-[var(--card-border)] bg-[var(--card)]/60 backdrop-blur-xl transition-all duration-300 z-30 ${
        isSidebarCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Logo */}
      <div className="p-6 flex items-center justify-between border-b border-[var(--card-border)]">
        <Link href="/feed" className="flex items-center gap-3">
          <motion.div 
            className="w-8 h-8 rounded-xl bg-gradient-premium flex items-center justify-center shadow-lg cursor-pointer"
            whileHover={{ scale: 1.1, rotate: 10 }}
          >
            <span className="font-bold text-white text-lg font-mono">C</span>
          </motion.div>
          {!isSidebarCollapsed && (
            <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-lg font-bold text-gradient font-mono tracking-wider"
            >
              ChandyuktaGram
            </motion.span>
          )}
        </Link>
        <button 
          onClick={toggleSidebar}
          className="p-1.5 rounded-lg border border-[var(--card-border)] hover:bg-[var(--primary)]/10 text-[var(--foreground-secondary)] hover:text-[var(--primary)] transition-colors cursor-pointer"
        >
          {isSidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = pathname.startsWith(item.href) && item.href !== '#';
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`relative flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group hover:bg-[var(--primary)]/5 ${
                isActive 
                  ? 'text-[var(--primary)] font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]' 
                  : 'text-[var(--foreground-secondary)] hover:text-[var(--foreground)]'
              }`}
            >
              {/* Highlight Slide Background */}
              {isActive && (
                <motion.div
                  layoutId="active-indicator"
                  className="absolute inset-0 bg-[var(--primary)]/10 border-l-2 border-[var(--primary)] rounded-xl -z-10"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}

              <div className="relative">
                <Icon size={20} className={`transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-[var(--primary)]' : ''}`} />
                {item.badge && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[var(--secondary)] text-[10px] text-white rounded-full flex items-center justify-center font-bold">
                    {item.badge}
                  </span>
                )}
              </div>

              {!isSidebarCollapsed && (
                <motion.span 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-sm tracking-wide"
                >
                  {item.name}
                </motion.span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer / Controls */}
      <div className="p-4 border-t border-[var(--card-border)] space-y-3">
        {/* Active Profile Info */}
        {currentUser && !isSidebarCollapsed && (
          <div className="flex items-center gap-3 p-2 rounded-xl bg-[var(--foreground)]/5 border border-[var(--card-border)] mb-2">
            <img 
              src={currentUser.avatar_url} 
              alt={currentUser.username} 
              className="w-9 h-9 rounded-full object-cover border border-[var(--primary)]/50"
            />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate text-[var(--foreground)]">{currentUser.full_name}</p>
              <p className="text-[10px] text-[var(--foreground-secondary)] truncate">@{currentUser.username}</p>
            </div>
            {currentUser.verified && (
              <span className="text-[var(--accent)] font-semibold text-[10px] bg-[var(--accent)]/10 px-1.5 py-0.5 rounded-full border border-[var(--accent)]/20 shadow-sm animate-pulse-glow">Pro</span>
            )}
          </div>
        )}

        {/* Theme Settings Selector */}
        <div className="relative">
          <button
            onClick={() => setShowThemeSelector(!showThemeSelector)}
            className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-[var(--foreground-secondary)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5 transition-colors cursor-pointer"
          >
            <Palette size={20} />
            {!isSidebarCollapsed && <span className="text-sm text-left flex-1">Change Theme</span>}
          </button>

          <AnimatePresence>
            {showThemeSelector && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 15 }}
                className="absolute bottom-14 left-0 w-56 p-3 rounded-2xl glass-panel-glow z-50 border border-[var(--card-border)] grid grid-cols-1 gap-1.5 shadow-2xl"
              >
                <div className="text-[10px] font-bold text-[var(--foreground-secondary)] tracking-wider px-2 py-1 uppercase">Aesthetic Presets</div>
                {themes.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setTheme(t.id);
                      setShowThemeSelector(false);
                    }}
                    className={`flex items-center justify-between p-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                      theme === t.id 
                        ? 'bg-[var(--primary)]/10 text-[var(--primary)] font-medium' 
                        : 'hover:bg-[var(--foreground)]/5 text-[var(--foreground-secondary)] hover:text-[var(--foreground)]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-3.5 h-3.5 rounded-md ${t.bg}`} />
                      {t.label}
                    </div>
                    {theme === t.id && <Check size={12} />}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Logout Toggle */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-[var(--danger)] hover:bg-[var(--danger)]/10 transition-colors cursor-pointer"
        >
          <LogOut size={20} />
          {!isSidebarCollapsed && <span className="text-sm">Log out</span>}
        </button>
      </div>
    </aside>
  );
}
