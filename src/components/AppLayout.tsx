'use client';

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Sidebar } from './Sidebar';
import { BottomNavbar } from './BottomNavbar';
import { useStore } from '@/store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, PhoneOff } from 'lucide-react';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { 
    currentUser, isLoadingAuth, checkUserSession, 
    activeCall, callStatus, setActiveCall, setCallStatus 
  } = useStore();

  useEffect(() => {
    // Initial fetch of session
    checkUserSession();
  }, [checkUserSession]);

  useEffect(() => {
    // Protect routes (all routes except '/' and '/signup' and public assets should redirect if not logged in)
    if (!isLoadingAuth && !currentUser && pathname !== '/' && pathname !== '/signup') {
      router.push('/');
    }
  }, [currentUser, isLoadingAuth, pathname, router]);

  // Handle call accept/decline simulation
  const handleAcceptCall = () => {
    setCallStatus('connected');
    router.push(`/calls/${activeCall?.id}`);
  };

  const handleDeclineCall = () => {
    setCallStatus('ended');
    setTimeout(() => {
      setActiveCall(null);
      setCallStatus('idle');
    }, 1000);
  };

  // Auth Loading State Render
  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 bg-[#0A0A0A] flex flex-col items-center justify-center z-50">
        <motion.div 
          className="w-16 h-16 rounded-2xl bg-gradient-premium flex items-center justify-center shadow-xl"
          animate={{ scale: [1, 1.1, 1], rotate: [0, 180, 360] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        >
          <span className="font-bold text-white text-2xl font-mono">C</span>
        </motion.div>
        <motion.p 
          className="mt-6 text-sm text-[var(--foreground-secondary)] font-mono tracking-widest"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
        >
          CONNECTING...
        </motion.p>
      </div>
    );
  }

  // Render auth view if user is logged out (to allow Auth screen)
  if (!currentUser && pathname === '/') {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-[var(--background)] text-[var(--foreground)] selection:bg-[var(--primary)]/30">
      {/* Background Mesh Gradients */}
      <div className="ambient-glow top-1/4 left-1/4" />
      <div className="ambient-glow bottom-1/4 right-1/4" />

      {/* Main Layout Elements */}
      <Sidebar />
      
      <main className="flex-1 flex flex-col md:pb-0 pb-20 relative z-10 w-full overflow-x-hidden">
        {children}
      </main>

      <BottomNavbar />

      {/* 1. Ringing/Incoming Call Glass Modal Simulation */}
      <AnimatePresence>
        {activeCall && callStatus === 'ringing_in' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 50 }}
            className="fixed bottom-24 right-4 md:bottom-6 md:right-6 w-80 p-4 rounded-2xl glass-panel-glow border border-[var(--primary)]/30 z-50 shadow-2xl flex flex-col items-center"
          >
            <div className="relative mb-3">
              <motion.div 
                className="absolute inset-0 rounded-full bg-[var(--primary)]/20"
                animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0, 0.6] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              />
              <img 
                src="https://api.dicebear.com/7.x/bottts/svg?seed=IncomingCall" 
                alt="caller"
                className="w-16 h-16 rounded-full object-cover border-2 border-[var(--primary)] relative z-10"
              />
            </div>
            <h3 className="font-bold text-sm text-[var(--foreground)]">{activeCall.hostName}</h3>
            <p className="text-xs text-[var(--foreground-secondary)] mb-4 animate-pulse">Incoming {activeCall.isVideo ? 'Video' : 'Audio'} Call...</p>
            
            <div className="flex gap-4 w-full">
              <button 
                onClick={handleAcceptCall}
                className="flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-[var(--success)] text-white hover:brightness-110 active:scale-95 transition-all text-xs font-semibold cursor-pointer"
              >
                <Volume2 size={14} /> Accept
              </button>
              <button 
                onClick={handleDeclineCall}
                className="flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-[var(--danger)] text-white hover:brightness-110 active:scale-95 transition-all text-xs font-semibold cursor-pointer"
              >
                <PhoneOff size={14} /> Decline
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
