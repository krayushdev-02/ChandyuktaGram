'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Heart, MessageSquare, Send, Bookmark, Music, Play, Pause, RotateCw, Volume2, Sparkles } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useStore } from '@/store/useStore';

export default function ReelsPage() {
  const { currentUser } = useStore();
  const [reels, setReels] = useState<any[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1); // Playback speed (0.5, 1, 2)
  const [volume, setVolume] = useState(0.8);
  
  const videoRefs = useRef<HTMLVideoElement[]>([]);

  useEffect(() => {
    fetchReelsData();
  }, []);

  const fetchReelsData = async () => {
    const { data } = await supabase.from('reels').select('*, profiles(*)');
    setReels(data || []);
  };

  useEffect(() => {
    // Play active video, pause others
    videoRefs.current.forEach((video, idx) => {
      if (video) {
        if (idx === activeIndex && playing) {
          video.play().catch(() => {});
          video.playbackRate = speed;
          video.volume = volume;
        } else {
          video.pause();
        }
      }
    });
  }, [activeIndex, playing, speed, volume, reels]);

  const togglePlay = () => {
    setPlaying(!playing);
  };

  const handleLikeReel = async (id: string, index: number) => {
    if (!currentUser) return;
    const nextReels = [...reels];
    nextReels[index].likes_count += 1;
    setReels(nextReels);

    // Save update in DB
    await supabase.from('reels').update({ likes_count: nextReels[index].likes_count }).eq('id', id);
  };

  const cycleSpeed = () => {
    const nextSpeed = speed === 1 ? 1.5 : speed === 1.5 ? 2 : speed === 2 ? 0.5 : 1;
    setSpeed(nextSpeed);
  };

  return (
    <div className="flex-1 bg-black flex items-center justify-center p-4 relative overflow-hidden">
      {/* Dynamic Visual Gradients */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-[var(--primary)]/10 filter blur-[80px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-[var(--secondary)]/10 filter blur-[80px] pointer-events-none" />

      {/* 1. Immersive Video Frame Layout */}
      {reels.length > 0 ? (
        <div className="relative w-full max-w-sm aspect-[9/16] rounded-3xl overflow-hidden shadow-2xl border border-zinc-800 flex flex-col justify-end bg-zinc-950">
          
          {/* Active Reel Element */}
          <div className="absolute inset-0 z-0">
            <video
              ref={el => { if (el) videoRefs.current[activeIndex] = el; }}
              src={reels[activeIndex].video_url}
              className="w-full h-full object-cover"
              loop
              playsInline
              onClick={togglePlay}
            />
          </div>

          {/* Quick Overlay Indicators (Speed, Volume, Pause indicator) */}
          <div className="absolute top-4 left-4 z-20 flex gap-2">
            <button 
              onClick={cycleSpeed}
              className="py-1 px-2.5 rounded-lg bg-black/60 border border-white/10 text-white text-[10px] font-bold hover:bg-black font-mono flex items-center gap-1 cursor-pointer"
            >
              <RotateCw size={10} /> {speed}x
            </button>
            <div className="flex items-center gap-1 bg-black/60 border border-white/10 rounded-lg py-1 px-2.5 text-[10px] text-white">
              <Volume2 size={10} />
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.1" 
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-12 h-1 bg-white/30 rounded-lg appearance-none cursor-pointer accent-[var(--primary)]"
              />
            </div>
          </div>

          <div className="absolute top-4 right-4 z-20">
            <span className="flex items-center gap-1 py-1 px-2 bg-gradient-premium rounded-lg text-[9px] font-bold text-white shadow-md shadow-[var(--primary)]/20 animate-pulse">
              <Sparkles size={8} /> Trending Reels
            </span>
          </div>

          {/* Pause Center Overlay Icon */}
          {!playing && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
              <motion.div 
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="p-4 rounded-full bg-black/75 text-white"
              >
                <Pause size={28} />
              </motion.div>
            </div>
          )}

          {/* 2. Reels Details & Action Buttons Overlay Layout */}
          <div className="relative z-10 p-5 bg-gradient-to-t from-black/90 via-black/30 to-transparent flex items-end justify-between gap-6 text-white w-full">
            
            {/* Creator Description Area */}
            <div className="flex-1 space-y-3 mb-2">
              <div className="flex items-center gap-2">
                <img 
                  src={reels[activeIndex].profiles?.avatar_url || 'https://api.dicebear.com/7.x/bottts/svg?seed=ReelsCreator'} 
                  alt="avatar" 
                  className="w-8 h-8 rounded-lg object-cover border border-white/10"
                />
                <div>
                  <div className="flex items-center gap-1">
                    <p className="text-xs font-bold font-mono">@{reels[activeIndex].profiles?.username || 'creator'}</p>
                    {reels[activeIndex].profiles?.verified && <span className="w-3 h-3 bg-[var(--accent)] text-white rounded-full flex items-center justify-center text-[7px] font-bold">✓</span>}
                  </div>
                  <p className="text-[8px] text-zinc-400">Audio track • Remix match</p>
                </div>
              </div>

              <p className="text-xs line-clamp-2 pr-4 font-light leading-relaxed text-zinc-200">
                {reels[activeIndex].caption}
              </p>

              {/* Music / sound indicator with scrolling vinyl rotation */}
              <div className="flex items-center gap-2 text-[10px] text-zinc-400">
                <Music size={12} className="shrink-0 animate-bounce" />
                <span className="truncate pr-4 font-mono">{reels[activeIndex].music_title || 'Original audio track'}</span>
              </div>
            </div>

            {/* Right Action Icons Column */}
            <div className="flex flex-col gap-4 text-center shrink-0">
              {/* Like */}
              <button 
                onClick={() => handleLikeReel(reels[activeIndex].id, activeIndex)}
                className="group flex flex-col items-center gap-1 cursor-pointer"
              >
                <div className="p-3 bg-zinc-900/80 rounded-2xl border border-white/5 hover:border-[var(--secondary)]/30 hover:bg-zinc-800 transition-colors">
                  <Heart size={18} className="text-white group-hover:text-[var(--secondary)]" />
                </div>
                <span className="text-[10px] font-semibold text-zinc-300">{reels[activeIndex].likes_count}</span>
              </button>

              {/* Comment */}
              <button className="group flex flex-col items-center gap-1 cursor-pointer">
                <div className="p-3 bg-zinc-900/80 rounded-2xl border border-white/5 hover:border-[var(--primary)]/30 hover:bg-zinc-800 transition-colors">
                  <MessageSquare size={18} className="text-white group-hover:text-[var(--primary)]" />
                </div>
                <span className="text-[10px] font-semibold text-zinc-300">42</span>
              </button>

              {/* Share */}
              <button className="p-3 bg-zinc-900/80 rounded-2xl border border-white/5 hover:bg-zinc-800 transition-colors cursor-pointer">
                <Send size={18} />
              </button>

              {/* Save Bookmark */}
              <button className="p-3 bg-zinc-900/80 rounded-2xl border border-white/5 hover:bg-zinc-800 transition-colors cursor-pointer">
                <Bookmark size={18} />
              </button>

              {/* Spinning Vinyl Disk */}
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
                className="w-8 h-8 rounded-full border-2 border-zinc-700 bg-zinc-900 flex items-center justify-center text-zinc-500 shadow-xl cursor-pointer"
              >
                💿
              </motion.div>
            </div>
          </div>

          {/* Swipe Indicators Navigation overlay dots */}
          <div className="absolute top-1/2 -right-3 -translate-y-1/2 flex flex-col gap-1.5 z-20 p-2">
            {reels.map((_, i) => (
              <button
                key={i}
                onClick={() => {
                  setActiveIndex(i);
                  setPlaying(true);
                }}
                className={`w-1.5 h-1.5 rounded-full transition-all cursor-pointer ${
                  i === activeIndex ? 'bg-[var(--primary)] h-4' : 'bg-white/40'
                }`}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="w-8 h-8 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin" />
      )}
    </div>
  );
}
