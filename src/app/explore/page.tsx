'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, Sparkles, Flame, Eye, MapPin, Grid } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function ExplorePage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);

  const categories = ['All', 'Design', 'Development', 'AI Art', 'Minimalism', '3D Graphics'];

  useEffect(() => {
    fetchExploreData();
    generateAiSuggestions();
  }, []);

  const fetchExploreData = async () => {
    const { data } = await supabase.from('posts').select('*, profiles(*)');
    setPosts(data || []);
  };

  const generateAiSuggestions = async () => {
    // Simulated AI creator recommendations based on general user profile
    setAiSuggestions([
      { name: 'Chandani Yukta', handle: 'chand_yukta', match: '98%', reason: 'Interests in Framer Motion & UI Design', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120' },
      { name: 'Alex Rivera', handle: 'alex_codes', match: '92%', reason: 'Frequently writes Supabase code', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120' }
    ]);
  };

  const filteredPosts = posts.filter(post => {
    const matchesSearch = 
      post.caption?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.metadata?.location?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (activeCategory === 'All') return matchesSearch;
    if (activeCategory === 'Design' && post.caption?.toLowerCase().includes('design')) return matchesSearch;
    if (activeCategory === 'Development' && (post.caption?.toLowerCase().includes('dev') || post.caption?.toLowerCase().includes('code') || post.caption?.toLowerCase().includes('webrtc'))) return matchesSearch;
    if (activeCategory === 'AI Art' && post.caption?.toLowerCase().includes('ai')) return matchesSearch;
    if (activeCategory === 'Minimalism' && post.caption?.toLowerCase().includes('glassmorphism')) return matchesSearch;
    
    return matchesSearch;
  });

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 md:px-8 space-y-8 pb-12">
      {/* 1. Header & Search Input */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Explore Trends</h1>
          <p className="text-xs text-[var(--foreground-secondary)]">Discover creative creators and trending posts</p>
        </div>

        <div className="flex items-center gap-3 w-full md:max-w-md">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--foreground-secondary)]" />
            <input 
              type="text" 
              placeholder="Search posts, location, tags..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs glass-input"
            />
          </div>
          <button className="p-2.5 rounded-xl border border-[var(--card-border)] hover:bg-[var(--foreground)]/5 text-[var(--foreground-secondary)] hover:text-white cursor-pointer active:scale-95 transition-all">
            <SlidersHorizontal size={16} />
          </button>
        </div>
      </div>

      {/* 2. Category Pill Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`py-1.5 px-4 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-all border ${
              activeCategory === cat
                ? 'bg-gradient-premium text-white border-transparent shadow-lg shadow-[var(--primary)]/10'
                : 'bg-[var(--card)] border-[var(--card-border)] text-[var(--foreground-secondary)] hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 3. AI Recommendations Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-3xl glass-panel border border-[var(--card-border)] space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)]">
              <Sparkles size={16} className="animate-pulse-glow" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">AI Friend Recommendations</h3>
              <p className="text-[10px] text-[var(--foreground-secondary)]">Algorithmic matches based on tags</p>
            </div>
          </div>

          <div className="divide-y divide-[var(--card-border)]">
            {aiSuggestions.map((sug) => (
              <div key={sug.handle} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <img src={sug.avatar} alt="avatar" className="w-10 h-10 rounded-xl object-cover" />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-white leading-none">{sug.name}</span>
                      <span className="text-[9px] bg-[var(--accent)]/15 border border-[var(--accent)]/30 text-[var(--accent)] px-1.5 py-0.5 rounded-full font-mono font-bold leading-none">{sug.match} Match</span>
                    </div>
                    <p className="text-[9px] text-[var(--foreground-secondary)] mt-1">{sug.reason}</p>
                  </div>
                </div>
                <button 
                  className="py-1 px-3 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/20 text-[10px] font-bold hover:bg-[var(--primary)]/25 transition-colors cursor-pointer"
                >
                  Follow
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Trending Hashtags */}
        <div className="p-5 rounded-3xl glass-panel border border-[var(--card-border)] space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--secondary)]/10 flex items-center justify-center text-[var(--secondary)]">
              <Flame size={16} />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">Trending in Your Network</h3>
              <p className="text-[10px] text-[var(--foreground-secondary)]">Updated hourly by active reels</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            {[
              { tag: '#UIUXDesign', posts: '4.2k uploads' },
              { tag: '#NextJS15', posts: '1.8k uploads' },
              { tag: '#Glassmorphism', posts: '2.5k uploads' },
              { tag: '#SupabaseRealtime', posts: '890 uploads' }
            ].map((item, i) => (
              <div key={i} className="p-3 rounded-2xl bg-[var(--foreground)]/5 border border-[var(--card-border)]">
                <p className="font-bold text-white font-mono">{item.tag}</p>
                <p className="text-[9px] text-[var(--foreground-secondary)] mt-0.5">{item.posts}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Grid Gallery */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Grid size={15} className="text-[var(--foreground-secondary)]" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-secondary)]">Aesthetic Grids</h3>
        </div>

        {filteredPosts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {filteredPosts.map((post) => (
              <motion.div
                whileHover={{ scale: 1.02 }}
                key={post.id}
                className="relative rounded-2xl overflow-hidden aspect-[4/5] border border-[var(--card-border)] bg-[var(--card)] group cursor-pointer"
              >
                <img 
                  src={post.media_urls?.[0]} 
                  alt="explore post" 
                  className="w-full h-full object-cover"
                />
                
                {/* Location and likes glow hover card */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-0 group-hover:opacity-100 flex flex-col justify-end p-4 transition-opacity text-white">
                  <p className="text-[10px] line-clamp-2 pr-2">{post.caption}</p>
                  <div className="flex items-center justify-between mt-2.5">
                    {post.metadata?.location ? (
                      <span className="text-[8px] flex items-center gap-0.5 font-mono text-[var(--foreground-secondary)]"><MapPin size={8} /> {post.metadata.location}</span>
                    ) : <span />}
                    <span className="text-[9px] flex items-center gap-1 font-bold"><Eye size={10} /> View details</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <p className="text-center text-xs text-[var(--foreground-secondary)] py-12">No media match your search.</p>
        )}
      </div>
    </div>
  );
}
