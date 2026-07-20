'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, Link as LinkIcon, BadgeCheck, Grid, Video, 
  Bookmark, Edit3, Check, Award, Globe, MessageSquare, AlertCircle
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useStore } from '@/store/useStore';

export default function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = React.use(params);
  const router = useRouter();
  const { currentUser, setCurrentUser } = useStore();

  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [reels, setReels] = useState<any[]>([]);
  const [savedPosts, setSavedPosts] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'posts' | 'reels' | 'saved'>('posts');
  
  // Modals Toggle
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  
  // Edit Profile Form States
  const [editForm, setEditForm] = useState({
    fullName: '',
    bio: '',
    website: '',
    location: '',
    skills: '',
    interests: '',
  });

  // Verification Form State
  const [verificationDoc, setVerificationDoc] = useState<string>('');
  const [verificationStatus, setVerificationStatus] = useState<string>('');

  useEffect(() => {
    fetchProfileData();
  }, [username]);

  const fetchProfileData = async () => {
    // 1. Fetch profile info
    const { data: pData } = await supabase
      .from('profiles')
      .select('*')
      .eq('username', username)
      .single();

    if (pData) {
      setProfile(pData);
      setEditForm({
        fullName: pData.full_name || '',
        bio: pData.bio || '',
        website: pData.website || '',
        location: pData.location || '',
        skills: pData.skills?.join(', ') || '',
        interests: pData.interests?.join(', ') || '',
      });

      // 2. Fetch posts
      const { data: postList } = await supabase
        .from('posts')
        .select('*, profiles(*)')
        .eq('profile_id', pData.id)
        .order('created_at', { ascending: false });
      setPosts(postList || []);

      // 3. Fetch reels
      const { data: reelList } = await supabase
        .from('reels')
        .select('*, profiles(*)')
        .eq('profile_id', pData.id)
        .order('created_at', { ascending: false });
      setReels(reelList || []);

      // 4. Fetch Saved/Bookmarks (mocked fallback)
      const { data: savedList } = await supabase
        .from('posts')
        .select('*')
        .limit(2);
      setSavedPosts(savedList || []);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    const updatedProfile = {
      full_name: editForm.fullName,
      bio: editForm.bio,
      website: editForm.website,
      location: editForm.location,
      skills: editForm.skills.split(',').map(s => s.trim()).filter(Boolean),
      interests: editForm.interests.split(',').map(i => i.trim()).filter(Boolean),
    };

    const { error } = await supabase
      .from('profiles')
      .update(updatedProfile)
      .eq('id', currentUser.id);

    if (!error) {
      const newProfile = { ...currentUser, ...updatedProfile };
      setCurrentUser(newProfile);
      setProfile(newProfile);
      setIsEditModalOpen(false);
    }
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    // Simulate verification request submission
    await supabase.from('verification_requests').insert({
      profile_id: currentUser.id,
      document_url: verificationDoc || 'passport_scan_mock.pdf',
      status: 'pending'
    });

    setVerificationStatus('Verification Request Submitted! Admins will review it shortly.');
    setTimeout(() => {
      setIsVerifyModalOpen(false);
      setVerificationStatus('');
      setVerificationDoc('');
    }, 2000);
  };

  const startDirectMessage = async () => {
    if (!currentUser || !profile) return;
    
    // Find or create direct message chat channel
    const { data: existingChats } = await supabase.from('chats').select('*');
    let dmChat = existingChats?.find((c: any) => !c.is_group);

    if (!dmChat) {
      const { data: newChat } = await supabase.from('chats').insert({ is_group: false });
      dmChat = newChat;
    }

    router.push(`/messages?chatId=${dmChat.id}`);
  };

  if (!profile) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const isOwnProfile = currentUser?.id === profile.id;

  return (
    <div className="flex-1 overflow-y-auto pb-12">
      {/* 1. Cover Photo & Profile Info Header */}
      <div className="relative h-64 md:h-80 w-full overflow-hidden bg-zinc-800">
        <img 
          src={profile.cover_url || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200'} 
          alt="cover" 
          className="w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--background)] to-transparent" />
      </div>

      {/* Profile Details Container */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-20 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[var(--card-border)]">
          {/* Avatar Photo and Name */}
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5 text-center sm:text-left">
            <motion.img 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              src={profile.avatar_url} 
              alt="avatar" 
              className="w-32 h-32 rounded-3xl object-cover border-4 border-[var(--background)] shadow-2xl bg-[var(--card)]"
            />
            <div className="space-y-1">
              <div className="flex items-center justify-center sm:justify-start gap-2.5">
                <h1 className="text-2xl font-bold text-white tracking-tight">{profile.full_name}</h1>
                {profile.verified && (
                  <BadgeCheck className="text-[var(--accent)] fill-[var(--accent)]/10 animate-pulse-glow" size={22} />
                )}
                {profile.tier !== 'free' && (
                  <span className="text-[9px] uppercase tracking-widest font-black bg-[var(--primary)]/10 border border-[var(--primary)]/30 text-[var(--primary)] px-2 py-0.5 rounded-full shadow-sm">
                    {profile.tier}
                  </span>
                )}
              </div>
              <p className="text-sm text-[var(--foreground-secondary)] font-mono">@{profile.username}</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center gap-3">
            {isOwnProfile ? (
              <>
                <button 
                  onClick={() => setIsEditModalOpen(true)}
                  className="flex items-center gap-2 py-2 px-4 rounded-xl glass-panel border border-[var(--card-border)] hover:bg-[var(--foreground)]/5 text-sm font-semibold active:scale-95 transition-all cursor-pointer"
                >
                  <Edit3 size={15} /> Edit Profile
                </button>
                {!profile.verified && (
                  <button 
                    onClick={() => setIsVerifyModalOpen(true)}
                    className="flex items-center gap-2 py-2 px-4 rounded-xl bg-gradient-premium text-white text-sm font-semibold hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                  >
                    <Award size={15} /> Get Verified
                  </button>
                )}
              </>
            ) : (
              <>
                <button 
                  className="py-2 px-6 rounded-xl bg-gradient-premium text-white text-sm font-semibold hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                >
                  Follow
                </button>
                <button 
                  onClick={startDirectMessage}
                  className="flex items-center justify-center p-2 rounded-xl glass-panel border border-[var(--card-border)] hover:bg-[var(--foreground)]/5 active:scale-95 transition-all cursor-pointer"
                >
                  <MessageSquare size={16} />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Bio, location, skills section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-8">
          <div className="md:col-span-2 space-y-5">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-secondary)] mb-2">Biography</h3>
              <p className="text-sm leading-relaxed text-[var(--foreground)] font-light">{profile.bio || 'No biography written yet.'}</p>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs text-[var(--foreground-secondary)]">
              {profile.location && (
                <div className="flex items-center gap-1.5">
                  <MapPin size={14} /> {profile.location}
                </div>
              )}
              {profile.website && (
                <div className="flex items-center gap-1.5">
                  <LinkIcon size={14} />
                  <a href={`https://${profile.website}`} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--primary)] hover:underline">
                    {profile.website}
                  </a>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <Globe size={14} /> Language: <span className="uppercase font-mono">{profile.language}</span>
              </div>
            </div>

            {/* Skills */}
            {profile.skills && profile.skills.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-secondary)] mb-2">Creative Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((skill: string) => (
                    <span key={skill} className="text-xs px-2.5 py-1 rounded-lg bg-[var(--card)] border border-[var(--card-border)] text-[var(--foreground)]">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Followers count panel */}
          <div className="p-5 rounded-2xl glass-panel border border-[var(--card-border)] h-fit space-y-4">
            <div className="grid grid-cols-3 gap-2 text-center divide-x divide-[var(--card-border)]">
              <div>
                <p className="text-lg font-bold text-white">{posts.length + reels.length}</p>
                <p className="text-[10px] uppercase text-[var(--foreground-secondary)]">Uploads</p>
              </div>
              <div>
                <p className="text-lg font-bold text-white">12.5k</p>
                <p className="text-[10px] uppercase text-[var(--foreground-secondary)]">Followers</p>
              </div>
              <div>
                <p className="text-lg font-bold text-white">482</p>
                <p className="text-[10px] uppercase text-[var(--foreground-secondary)]">Following</p>
              </div>
            </div>

            {profile.interests && profile.interests.length > 0 && (
              <div className="pt-3 border-t border-[var(--card-border)]">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--foreground-secondary)] mb-2">Interests</p>
                <div className="flex flex-wrap gap-1.5">
                  {profile.interests.map((interest: string) => (
                    <span key={interest} className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--primary)]/5 border border-[var(--primary)]/10 text-[var(--foreground-secondary)]">
                      #{interest}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 2. Interactive Media Tabs (Grid format) */}
        <div className="flex justify-center border-b border-[var(--card-border)] mt-6">
          <button 
            onClick={() => setActiveTab('posts')}
            className={`flex items-center gap-2 py-3 px-6 text-sm font-semibold tracking-wide border-b-2 transition-all cursor-pointer ${
              activeTab === 'posts' ? 'border-[var(--primary)] text-[var(--primary)]' : 'border-transparent text-[var(--foreground-secondary)]'
            }`}
          >
            <Grid size={15} /> Posts ({posts.length})
          </button>
          <button 
            onClick={() => setActiveTab('reels')}
            className={`flex items-center gap-2 py-3 px-6 text-sm font-semibold tracking-wide border-b-2 transition-all cursor-pointer ${
              activeTab === 'reels' ? 'border-[var(--primary)] text-[var(--primary)]' : 'border-transparent text-[var(--foreground-secondary)]'
            }`}
          >
            <Video size={15} /> Reels ({reels.length})
          </button>
          {isOwnProfile && (
            <button 
              onClick={() => setActiveTab('saved')}
              className={`flex items-center gap-2 py-3 px-6 text-sm font-semibold tracking-wide border-b-2 transition-all cursor-pointer ${
                activeTab === 'saved' ? 'border-[var(--primary)] text-[var(--primary)]' : 'border-transparent text-[var(--foreground-secondary)]'
              }`}
            >
              <Bookmark size={15} /> Saved ({savedPosts.length})
            </button>
          )}
        </div>

        {/* Content Grids */}
        <div className="py-6">
          {activeTab === 'posts' && (
            posts.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {posts.map((post) => (
                  <motion.div 
                    whileHover={{ y: -4 }}
                    key={post.id} 
                    className="relative aspect-square rounded-2xl overflow-hidden group cursor-pointer border border-[var(--card-border)] bg-[var(--card)]"
                  >
                    <img 
                      src={post.media_urls?.[0]} 
                      alt="post" 
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity gap-4 text-white text-sm font-bold">
                      <div className="flex items-center gap-1.5">❤️ 42</div>
                      <div className="flex items-center gap-1.5">💬 12</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <p className="text-center text-sm text-[var(--foreground-secondary)] py-12">No posts created yet.</p>
            )
          )}

          {activeTab === 'reels' && (
            reels.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {reels.map((reel) => (
                  <motion.div 
                    whileHover={{ y: -4 }}
                    key={reel.id} 
                    className="relative aspect-[9/16] rounded-2xl overflow-hidden group cursor-pointer border border-[var(--card-border)] bg-[var(--card)]"
                  >
                    <video 
                      src={reel.video_url} 
                      className="w-full h-full object-cover" 
                      muted 
                      loop 
                      playsInline
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent p-4 flex flex-col justify-end text-white">
                      <p className="text-xs font-semibold line-clamp-2">{reel.caption}</p>
                      <p className="text-[10px] text-[var(--foreground-secondary)] mt-1">🎵 {reel.music_title}</p>
                      <p className="text-xs font-bold mt-2">❤️ {reel.likes_count}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <p className="text-center text-sm text-[var(--foreground-secondary)] py-12">No reels uploaded yet.</p>
            )
          )}

          {activeTab === 'saved' && (
            savedPosts.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {savedPosts.map((post) => (
                  <div key={post.id} className="relative aspect-square rounded-2xl overflow-hidden group cursor-pointer border border-[var(--card-border)]">
                    <img 
                      src={post.media_urls?.[0]} 
                      alt="saved post" 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-sm font-bold">
                      Saved
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-sm text-[var(--foreground-secondary)] py-12">No bookmarked posts.</p>
            )
          )}
        </div>
      </div>

      {/* 3. MODALS */}

      {/* edit profile Modal */}
      <AnimatePresence>
        {isEditModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="w-full max-w-lg p-6 rounded-3xl glass-panel-glow border border-[var(--card-border)] max-h-[90vh] overflow-y-auto"
            >
              <h2 className="text-xl font-bold text-white mb-4">Edit Profile Settings</h2>
              <form onSubmit={handleEditSubmit} className="space-y-4 text-sm">
                <div>
                  <label className="text-xs font-semibold text-[var(--foreground-secondary)] mb-1 block">Full Name</label>
                  <input 
                    type="text" 
                    value={editForm.fullName}
                    onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                    className="w-full p-2.5 rounded-xl glass-input"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--foreground-secondary)] mb-1 block">Bio / Summary</label>
                  <textarea 
                    value={editForm.bio}
                    onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                    className="w-full p-2.5 rounded-xl glass-input h-24 resize-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-[var(--foreground-secondary)] mb-1 block">Website</label>
                    <input 
                      type="text" 
                      value={editForm.website}
                      onChange={(e) => setEditForm({ ...editForm, website: e.target.value })}
                      className="w-full p-2.5 rounded-xl glass-input"
                      placeholder="mysite.com"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[var(--foreground-secondary)] mb-1 block">Location</label>
                    <input 
                      type="text" 
                      value={editForm.location}
                      onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                      className="w-full p-2.5 rounded-xl glass-input"
                      placeholder="Paris, France"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--foreground-secondary)] mb-1 block">Creative Skills (comma separated)</label>
                  <input 
                    type="text" 
                    value={editForm.skills}
                    onChange={(e) => setEditForm({ ...editForm, skills: e.target.value })}
                    className="w-full p-2.5 rounded-xl glass-input"
                    placeholder="UX design, NextJS, Framing"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--foreground-secondary)] mb-1 block">Interests (comma separated)</label>
                  <input 
                    type="text" 
                    value={editForm.interests}
                    onChange={(e) => setEditForm({ ...editForm, interests: e.target.value })}
                    className="w-full p-2.5 rounded-xl glass-input"
                    placeholder="art, code, music"
                  />
                </div>

                <div className="flex gap-3 justify-end pt-4">
                  <button 
                    type="button" 
                    onClick={() => setIsEditModalOpen(false)}
                    className="py-2 px-4 rounded-xl glass-panel border border-[var(--card-border)] hover:bg-[var(--foreground)]/5 font-semibold text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="py-2 px-4 rounded-xl bg-gradient-premium text-white font-semibold text-xs hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* verification Blue Badge request Modal */}
      <AnimatePresence>
        {isVerifyModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="w-full max-w-md p-6 rounded-3xl glass-panel-glow border border-[var(--card-border)] shadow-2xl"
            >
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-8 h-8 rounded-full bg-[var(--accent)]/10 flex items-center justify-center text-[var(--accent)]">
                  <Award size={18} />
                </div>
                <h2 className="text-lg font-bold text-white">Creator Verification</h2>
              </div>
              <p className="text-xs text-[var(--foreground-secondary)] leading-relaxed mb-4">
                Upload your business registration document, government scan, or verification code to claim your verified blue badge.
              </p>

              {verificationStatus && (
                <div className="p-3 rounded-xl bg-[var(--success)]/10 border border-[var(--success)]/30 text-[var(--success)] text-xs flex items-center gap-2 mb-4">
                  <Check size={14} />
                  <span>{verificationStatus}</span>
                </div>
              )}

              <form onSubmit={handleVerifySubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-[var(--foreground-secondary)] mb-1 block">Identification File / Proof Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. passport_scan.pdf or verification_code"
                    value={verificationDoc}
                    onChange={(e) => setVerificationDoc(e.target.value)}
                    className="w-full p-2.5 rounded-xl glass-input text-xs"
                    required
                  />
                </div>

                <div className="flex gap-3 justify-end pt-2">
                  <button 
                    type="button" 
                    onClick={() => setIsVerifyModalOpen(false)}
                    className="py-2 px-4 rounded-xl glass-panel border border-[var(--card-border)] hover:bg-[var(--foreground)]/5 font-semibold text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="py-2 px-4 rounded-xl bg-gradient-premium text-white font-semibold text-xs hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                  >
                    Submit Request
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
