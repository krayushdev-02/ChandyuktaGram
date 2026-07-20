'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, MessageCircle, Send, Bookmark, Image as ImageIcon, MapPin, 
  BarChart2, Sparkles, ChevronLeft, ChevronRight, X, AlertCircle, Smile, Check, SmilePlus
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useStore } from '@/store/useStore';

export default function FeedPage() {
  const router = useRouter();
  const { currentUser } = useStore();
  const [posts, setPosts] = useState<any[]>([]);
  const [likes, setLikes] = useState<any[]>([]);
  const [stories, setStories] = useState<any[]>([]);
  const [activeStoryGroup, setActiveStoryGroup] = useState<any[] | null>(null);
  const [activeStoryIndex, setActiveStoryIndex] = useState(0);
  
  // Post Creator States
  const [newCaption, setNewCaption] = useState('');
  const [newMediaUrls, setNewMediaUrls] = useState<string[]>([]);
  const [tempMediaUrl, setTempMediaUrl] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [isPollOpen, setIsPollOpen] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [isCreatingPost, setIsCreatingPost] = useState(false);

  // AI Generator overlay state
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiResult, setAiResult] = useState<string | null>(null);

  // Comments drawer states
  const [activePostComments, setActivePostComments] = useState<any[]>([]);
  const [selectedPostIdForComments, setSelectedPostIdForComments] = useState<string | null>(null);
  const [newCommentText, setNewCommentText] = useState('');

  // Reactions Modal state
  const [activeReactionPostId, setActiveReactionPostId] = useState<string | null>(null);

  useEffect(() => {
    fetchFeedData();
  }, []);

  const fetchFeedData = async () => {
    // Fetch posts
    const { data: postList } = await supabase
      .from('posts')
      .select('*, profiles(*)')
      .order('created_at', { ascending: false });
    setPosts(postList || []);

    // Fetch stories (simulated unexpired list)
    const { data: storyList } = await supabase
      .from('stories')
      .select('*, profiles(*)');
    setStories(storyList || []);

    // Fetch likes list
    const { data: likesList } = await supabase
      .from('post_likes')
      .select('*');
    setLikes(likesList || []);
  };

  // 1. Create a Post
  const handleAddMedia = () => {
    if (tempMediaUrl) {
      setNewMediaUrls([...newMediaUrls, tempMediaUrl]);
      setTempMediaUrl('');
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setIsCreatingPost(true);

    const postData: any = {
      profile_id: currentUser.id,
      caption: newCaption,
      media_urls: newMediaUrls.length > 0 ? newMediaUrls : ['https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600'],
      media_type: newMediaUrls.length > 1 ? 'carousel' : 'image',
      metadata: {
        location: newLocation || null,
        hashtags: newCaption.match(/#\w+/g)?.map(h => h.slice(1)) || [],
        mentions: newCaption.match(/@\w+/g)?.map(m => m.slice(1)) || []
      }
    };

    if (isPollOpen && pollQuestion) {
      postData.media_type = 'poll';
      postData.metadata.poll = {
        question: pollQuestion,
        options: pollOptions.filter(Boolean).map(opt => ({ text: opt, votes: 0 }))
      };
    }

    const { error } = await supabase.from('posts').insert(postData);
    if (!error) {
      setNewCaption('');
      setNewMediaUrls([]);
      setNewLocation('');
      setIsPollOpen(false);
      setPollQuestion('');
      setPollOptions(['', '']);
      fetchFeedData();
    }
    setIsCreatingPost(false);
  };

  // 2. Poll Vote
  const handlePollVote = async (postId: string, optionIndex: number) => {
    if (!currentUser) return;
    const post = posts.find(p => p.id === postId);
    if (!post || !post.metadata.poll) return;

    const updatedPoll = { ...post.metadata.poll };
    updatedPoll.options[optionIndex].votes += 1;

    const { error } = await supabase
      .from('posts')
      .update({ metadata: { ...post.metadata, poll: updatedPoll } })
      .eq('id', postId);

    if (!error) {
      fetchFeedData();
    }
  };

  // 3. Like Post
  const handleLikePost = async (postId: string, reaction: string = 'like') => {
    if (!currentUser) return;

    // Check if liked already
    const { data: existingLike } = await supabase
      .from('post_likes')
      .select('*')
      .eq('post_id', postId)
      .eq('profile_id', currentUser.id)
      .single();

    if (existingLike) {
      // Toggle or change reaction
      if (existingLike.reaction_type === reaction) {
        await supabase
          .from('post_likes')
          .delete()
          .eq('post_id', postId)
          .eq('profile_id', currentUser.id);
      } else {
        await supabase
          .from('post_likes')
          .update({ reaction_type: reaction })
          .eq('post_id', postId)
          .eq('profile_id', currentUser.id);
      }
    } else {
      await supabase.from('post_likes').insert({
        post_id: postId,
        profile_id: currentUser.id,
        reaction_type: reaction
      });
    }

    setActiveReactionPostId(null);
    fetchFeedData();
  };

  // 4. AI Generators
  const triggerAiGenerator = (type: 'caption' | 'hashtags') => {
    setAiGenerating(true);
    setAiResult(null);
    
    // Simulate AI model latency and response
    setTimeout(() => {
      if (type === 'caption') {
        const captions = [
          "Chasing pixels and dreams. ✨ Visual grids made easy with ChandyuktaGram.",
          "Code is art, designs are stories. Crafting glassmorphic interfaces all day long. 🎨👨‍💻",
          "Real-time, interactive, and completely fluid. The future of premium networking."
        ];
        setAiResult(captions[Math.floor(Math.random() * captions.length)]);
      } else {
        setAiResult("#UIUX #FramerMotion #NextJS15 #TailwindV4 #SupabaseWeb");
      }
      setAiGenerating(false);
    }, 1200);
  };

  // 5. Comments Drawer Toggle
  const openCommentsDrawer = async (postId: string) => {
    setSelectedPostIdForComments(postId);
    const { data: commentList } = await supabase
      .from('post_comments')
      .select('*, profiles(*)')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });
    setActivePostComments(commentList || []);
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !selectedPostIdForComments || !newCommentText) return;

    const { error } = await supabase.from('post_comments').insert({
      post_id: selectedPostIdForComments,
      profile_id: currentUser.id,
      content: newCommentText,
      parent_id: null
    });

    if (!error) {
      setNewCommentText('');
      openCommentsDrawer(selectedPostIdForComments);
    }
  };

  // Story Carousel Handler
  const openStories = (profileId: string) => {
    const list = stories.filter(s => s.profile_id === profileId);
    if (list.length > 0) {
      setActiveStoryGroup(list);
      setActiveStoryIndex(0);
    }
  };

  const nextStory = () => {
    if (!activeStoryGroup) return;
    if (activeStoryIndex < activeStoryGroup.length - 1) {
      setActiveStoryIndex(activeStoryIndex + 1);
    } else {
      setActiveStoryGroup(null);
    }
  };

  const prevStory = () => {
    if (!activeStoryGroup) return;
    if (activeStoryIndex > 0) {
      setActiveStoryIndex(activeStoryIndex - 1);
    }
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row divide-x divide-[var(--card-border)] overflow-hidden">
      
      {/* LEFT COLUMN: Stories & Posts listing */}
      <div className="flex-1 overflow-y-auto px-4 py-6 md:px-8 space-y-6">
        
        {/* 1. Stories Tray */}
        <div className="flex items-center gap-4 overflow-x-auto py-2 scrollbar-none">
          {currentUser && (
            <div className="flex flex-col items-center gap-1 shrink-0">
              <div className="relative w-16 h-16 rounded-2xl border-2 border-dashed border-[var(--primary)]/60 flex items-center justify-center cursor-pointer bg-[var(--card)]/40 hover:bg-[var(--foreground)]/5 transition-colors">
                <span className="text-xl text-[var(--primary)]">+</span>
              </div>
              <span className="text-[10px] text-[var(--foreground-secondary)]">Your Story</span>
            </div>
          )}

          {/* Group stories by profile */}
          {Array.from(new Set(stories.map(s => s.profile_id))).map(profId => {
            const story = stories.find(s => s.profile_id === profId);
            const profileName = story?.profiles?.username || 'user';
            const avatar = story?.profiles?.avatar_url;

            return (
              <div 
                key={profId} 
                onClick={() => openStories(profId)}
                className="flex flex-col items-center gap-1 shrink-0 cursor-pointer"
              >
                <div className="w-16 h-16 rounded-2xl p-[2px] bg-gradient-premium shadow-lg">
                  <img 
                    src={avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${profileName}`} 
                    alt="avatar" 
                    className="w-full h-full object-cover rounded-[14px] bg-[var(--card)] border border-transparent"
                  />
                </div>
                <span className="text-[10px] text-[var(--foreground-secondary)] max-w-[64px] truncate">@{profileName}</span>
              </div>
            );
          })}
        </div>

        {/* 2. Post Creator Card */}
        {currentUser && (
          <form onSubmit={handleCreatePost} className="p-5 rounded-3xl glass-panel border border-[var(--card-border)] space-y-4">
            <div className="flex gap-4">
              <img src={currentUser.avatar_url} alt="avatar" className="w-10 h-10 rounded-xl object-cover" />
              <textarea 
                placeholder="What is on your creative mind? Use #hashtags or @mentions..."
                value={newCaption}
                onChange={(e) => setNewCaption(e.target.value)}
                className="flex-1 bg-transparent border-0 text-sm focus:ring-0 resize-none h-16 placeholder:text-[var(--foreground-secondary)]"
              />
            </div>

            {/* Media URLs Preview List */}
            {newMediaUrls.length > 0 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {newMediaUrls.map((url, i) => (
                  <div key={i} className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-[var(--card-border)]">
                    <img src={url} alt="preview" className="w-full h-full object-cover" />
                    <button 
                      type="button"
                      onClick={() => setNewMediaUrls(newMediaUrls.filter((_, idx) => idx !== i))}
                      className="absolute top-0.5 right-0.5 bg-black/70 text-white rounded-full p-0.5 hover:bg-black"
                    >
                      <X size={10} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Interactive Poll Form */}
            {isPollOpen && (
              <div className="p-4 rounded-2xl bg-[var(--foreground)]/5 border border-[var(--card-border)] space-y-3">
                <input 
                  type="text" 
                  placeholder="Poll Question? (e.g. Which theme looks better?)" 
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  className="w-full bg-transparent border-b border-[var(--card-border)] pb-1.5 text-xs font-semibold focus:outline-none focus:border-[var(--primary)] text-white"
                />
                <div className="space-y-2">
                  {pollOptions.map((opt, index) => (
                    <input
                      key={index}
                      type="text"
                      placeholder={`Option ${index + 1}`}
                      value={opt}
                      onChange={(e) => {
                        const nextOptions = [...pollOptions];
                        nextOptions[index] = e.target.value;
                        setPollOptions(nextOptions);
                      }}
                      className="w-full bg-transparent border border-[var(--card-border)] rounded-xl py-1.5 px-3 text-xs focus:outline-none focus:border-[var(--primary)] text-white"
                    />
                  ))}
                  <button
                    type="button"
                    onClick={() => setPollOptions([...pollOptions, ''])}
                    className="text-[10px] text-[var(--primary)] hover:underline"
                  >
                    + Add Option
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3 items-center justify-between pt-3 border-t border-[var(--card-border)]">
              <div className="flex gap-2">
                {/* Media URL add trigger */}
                <div className="relative flex items-center">
                  <input 
                    type="text" 
                    placeholder="Paste Image URL"
                    value={tempMediaUrl}
                    onChange={(e) => setTempMediaUrl(e.target.value)}
                    className="w-28 sm:w-40 py-1 px-2.5 rounded-l-xl text-xs glass-input border-r-0"
                  />
                  <button 
                    type="button" 
                    onClick={handleAddMedia}
                    className="py-1.5 px-2 bg-[var(--primary)] text-white rounded-r-xl border border-[var(--primary)] text-xs font-semibold"
                  >
                    Add
                  </button>
                </div>

                {/* Poll Toggle */}
                <button
                  type="button"
                  onClick={() => setIsPollOpen(!isPollOpen)}
                  className={`p-2 rounded-xl border border-[var(--card-border)] hover:bg-[var(--foreground)]/5 transition-colors cursor-pointer text-[var(--foreground-secondary)] ${
                    isPollOpen ? 'text-[var(--primary)] border-[var(--primary)]/30' : ''
                  }`}
                >
                  <BarChart2 size={16} />
                </button>

                {/* AI Generative buttons */}
                <button
                  type="button"
                  onClick={() => triggerAiGenerator('caption')}
                  className="p-2 rounded-xl border border-[var(--card-border)] hover:bg-[var(--foreground)]/5 transition-colors cursor-pointer text-[var(--accent)]"
                  title="AI Caption generator"
                >
                  <Sparkles size={16} />
                </button>
              </div>

              {/* Submit Post */}
              <button
                type="submit"
                disabled={isCreatingPost}
                className="py-1.5 px-5 bg-gradient-premium text-white font-semibold rounded-xl text-xs shadow-lg shadow-[var(--primary)]/10 hover:brightness-110 active:scale-95 transition-all cursor-pointer"
              >
                {isCreatingPost ? 'Posting...' : 'Share Post'}
              </button>
            </div>

            {/* AI suggestion overlay box */}
            {aiGenerating && (
              <p className="text-[10px] text-[var(--foreground-secondary)] animate-pulse">AI Agent thinking...</p>
            )}
            {aiResult && (
              <div className="p-3 rounded-2xl bg-[var(--primary)]/5 border border-[var(--primary)]/20 text-xs flex justify-between items-start">
                <p className="italic text-[var(--foreground)] pr-4">"{aiResult}"</p>
                <button 
                  type="button"
                  onClick={() => {
                    setNewCaption((prev) => prev ? `${prev} ${aiResult}` : aiResult);
                    setAiResult(null);
                  }}
                  className="text-[10px] font-bold text-[var(--primary)] hover:underline shrink-0"
                >
                  Use Suggestion
                </button>
              </div>
            )}
          </form>
        )}

        {/* 3. Feed List */}
        <div className="space-y-6">
          {posts.map((post) => {
            const likesCount = likes.filter(l => l.post_id === post.id).length;
            const profile = post.profiles || {};

            return (
              <motion.article 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                key={post.id} 
                className="p-5 rounded-3xl glass-panel border border-[var(--card-border)] space-y-4 shadow-sm"
              >
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img 
                      src={profile.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${profile.username}`} 
                      alt="avatar" 
                      className="w-9 h-9 rounded-xl object-cover border border-[var(--card-border)]"
                    />
                    <div>
                      <div className="flex items-center gap-1">
                        <span 
                          onClick={() => router.push(`/profile/${profile.username}`)}
                          className="text-xs font-bold hover:underline cursor-pointer text-white"
                        >
                          {profile.full_name || 'Anonymous Creator'}
                        </span>
                        {profile.verified && <span className="w-3.5 h-3.5 bg-[var(--accent)] text-white rounded-full flex items-center justify-center text-[8px] font-bold">✓</span>}
                      </div>
                      <span className="text-[10px] text-[var(--foreground-secondary)]">@{profile.username}</span>
                    </div>
                  </div>
                  {post.metadata?.location && (
                    <div className="flex items-center gap-1 text-[10px] text-[var(--foreground-secondary)] font-mono">
                      <MapPin size={10} /> {post.metadata.location}
                    </div>
                  )}
                </div>

                {/* Caption content */}
                <p className="text-xs leading-relaxed text-[var(--foreground)] font-light pr-2">
                  {post.caption}
                </p>

                {/* Media display (Carousel or Single Image) */}
                {post.media_type !== 'poll' && post.media_urls?.length > 0 && (
                  <div className="relative aspect-video rounded-2xl overflow-hidden border border-[var(--card-border)] bg-zinc-950">
                    <img 
                      src={post.media_urls[0]} 
                      alt="post media" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                {/* Poll display block */}
                {post.media_type === 'poll' && post.metadata?.poll && (
                  <div className="p-4 rounded-2xl bg-[var(--foreground)]/5 border border-[var(--card-border)] space-y-3">
                    <h4 className="text-xs font-bold text-white">{post.metadata.poll.question}</h4>
                    <div className="space-y-2">
                      {post.metadata.poll.options.map((opt: any, index: number) => {
                        const totalVotes = post.metadata.poll.options.reduce((acc: number, curr: any) => acc + curr.votes, 0) || 1;
                        const pct = Math.round((opt.votes / totalVotes) * 100);

                        return (
                          <div 
                            key={index} 
                            onClick={() => handlePollVote(post.id, index)}
                            className="relative py-2.5 px-4 rounded-xl border border-[var(--card-border)] cursor-pointer overflow-hidden transition-all hover:bg-[var(--foreground)]/5"
                          >
                            {/* Vote Percentage background fill bar */}
                            <div 
                              className="absolute left-0 top-0 bottom-0 bg-[var(--primary)]/10 transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                            <div className="relative z-10 flex justify-between text-xs font-medium">
                              <span>{opt.text}</span>
                              <span className="text-[10px] text-[var(--foreground-secondary)]">{pct}% ({opt.votes})</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Engagement Bar Actions */}
                <div className="flex items-center justify-between pt-2 border-t border-[var(--card-border)]">
                  <div className="flex gap-4">
                    {/* Like Action with long press popup simulation */}
                    <div className="relative">
                      <button 
                        onClick={() => handleLikePost(post.id)}
                        onMouseEnter={() => setActiveReactionPostId(post.id)}
                        className="flex items-center gap-1.5 text-xs text-[var(--foreground-secondary)] hover:text-red-400 cursor-pointer"
                      >
                        <Heart size={16} />
                        <span>{likesCount}</span>
                      </button>

                      {/* Floating reaction picker panel */}
                      <AnimatePresence>
                        {activeReactionPostId === post.id && (
                          <motion.div 
                            initial={{ opacity: 0, y: 10, scale: 0.8 }}
                            animate={{ opacity: 1, y: -45, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.8 }}
                            onMouseLeave={() => setActiveReactionPostId(null)}
                            className="absolute left-0 p-1.5 rounded-full glass-panel-glow border border-[var(--card-border)] flex gap-2.5 z-50 shadow-2xl"
                          >
                            {['love', 'laugh', 'wow', 'sad', 'angry'].map((rx) => (
                              <button 
                                key={rx}
                                onClick={() => handleLikePost(post.id, rx)}
                                className="text-sm hover:scale-125 transition-transform duration-100 cursor-pointer"
                              >
                                {rx === 'love' && '❤️'}
                                {rx === 'laugh' && '😂'}
                                {rx === 'wow' && '😮'}
                                {rx === 'sad' && '😢'}
                                {rx === 'angry' && '😡'}
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Comments drawer trigger */}
                    <button 
                      onClick={() => openCommentsDrawer(post.id)}
                      className="flex items-center gap-1.5 text-xs text-[var(--foreground-secondary)] hover:text-[var(--primary)] cursor-pointer"
                    >
                      <MessageCircle size={16} />
                      <span>Comments</span>
                    </button>
                  </div>

                  <button className="text-xs text-[var(--foreground-secondary)] hover:text-white cursor-pointer">
                    <Bookmark size={16} />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* RIGHT COLUMN: suggested creators panel */}
      <div className="hidden lg:block w-80 p-6 space-y-6">
        <div className="p-5 rounded-3xl glass-panel border border-[var(--card-border)] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground-secondary)]">Suggested Creators</h3>
            <Sparkles size={14} className="text-[var(--primary)]" />
          </div>

          <div className="space-y-3">
            {[
              { name: 'Alex Rivera', handle: 'alex_codes', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80' },
              { name: 'Lisa Chen', handle: 'lisa_design', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80' }
            ].map((usr, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img src={usr.avatar} alt="avatar" className="w-8 h-8 rounded-lg object-cover" />
                  <div>
                    <p className="text-xs font-bold text-white leading-tight">{usr.name}</p>
                    <p className="text-[10px] text-[var(--foreground-secondary)] font-mono">@{usr.handle}</p>
                  </div>
                </div>
                <button 
                  onClick={() => router.push(`/profile/${usr.handle}`)}
                  className="text-[10px] font-bold text-[var(--primary)] hover:underline cursor-pointer"
                >
                  View
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. OVERLAYS & VIEWER PANEL MODALS */}

      {/* Immersive Stories Viewer Modal */}
      <AnimatePresence>
        {activeStoryGroup && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 backdrop-blur-md"
          >
            <div className="relative w-full max-w-sm aspect-[9/16] rounded-3xl overflow-hidden shadow-2xl flex flex-col justify-between border border-zinc-800">
              
              {/* Progress bars indicator */}
              <div className="absolute top-3 left-4 right-4 flex gap-1 z-30">
                {activeStoryGroup.map((story, i) => (
                  <div key={story.id} className="flex-1 h-[2px] bg-white/30 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-[var(--primary)]"
                      initial={{ width: 0 }}
                      animate={{ width: i === activeStoryIndex ? '100%' : i < activeStoryIndex ? '100%' : '0%' }}
                      transition={{ duration: 6, ease: 'linear' }}
                      onAnimationComplete={() => {
                        if (i === activeStoryIndex) nextStory();
                      }}
                    />
                  </div>
                ))}
              </div>

              {/* Close trigger */}
              <button 
                onClick={() => setActiveStoryGroup(null)}
                className="absolute top-6 right-4 text-white z-30 p-1 bg-black/55 rounded-full hover:bg-black"
              >
                <X size={16} />
              </button>

              {/* Navigation click triggers */}
              <div className="absolute inset-y-0 left-0 w-16 cursor-pointer z-20 flex items-center pl-2" onClick={prevStory}>
                <ChevronLeft className="text-white/60 hover:text-white" size={24} />
              </div>
              <div className="absolute inset-y-0 right-0 w-16 cursor-pointer z-20 flex items-center justify-end pr-2" onClick={nextStory}>
                <ChevronRight className="text-white/60 hover:text-white" size={24} />
              </div>

              {/* Story content */}
              <div className="absolute inset-0 bg-zinc-950">
                <img 
                  src={activeStoryGroup[activeStoryIndex].media_url} 
                  alt="story element" 
                  className="w-full h-full object-cover"
                />
                
                {/* Story dynamic overlay text overlay */}
                {activeStoryGroup[activeStoryIndex].text_content && (
                  <div className="absolute bottom-16 left-4 right-4 p-4 rounded-2xl bg-black/60 text-white text-center text-sm font-semibold border border-white/10 backdrop-blur-md">
                    {activeStoryGroup[activeStoryIndex].text_content}
                  </div>
                )}

                {/* Quizzes and Slider renders */}
                {activeStoryGroup[activeStoryIndex].interactive_metadata?.quiz && (
                  <div className="absolute top-1/3 left-6 right-6 p-4 rounded-3xl bg-black/75 border border-white/10 backdrop-blur-md space-y-3 text-white z-30">
                    <h5 className="text-xs font-bold text-center">💡 Story Tech Quiz</h5>
                    <p className="text-sm font-semibold text-center">{activeStoryGroup[activeStoryIndex].interactive_metadata.quiz.question}</p>
                    <div className="space-y-1.5">
                      {activeStoryGroup[activeStoryIndex].interactive_metadata.quiz.options.map((opt: string, iIndex: number) => (
                        <button
                          key={iIndex}
                          onClick={() => alert(iIndex === activeStoryGroup[activeStoryIndex].interactive_metadata.quiz.correct_index ? 'Correct! 🏆' : 'Oops, try again!')}
                          className="w-full text-left py-2 px-4 rounded-xl border border-white/10 hover:bg-white/10 text-xs transition-colors"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Comments Drawer overlay */}
      <AnimatePresence>
        {selectedPostIdForComments && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-end"
          >
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="w-full max-w-md h-full bg-[var(--card)] border-l border-[var(--card-border)] p-6 flex flex-col justify-between shadow-2xl relative z-10"
            >
              <div className="flex items-center justify-between border-b border-[var(--card-border)] pb-4 mb-4">
                <h3 className="text-sm font-bold text-white">Post Engagement Comments</h3>
                <button 
                  onClick={() => setSelectedPostIdForComments(null)}
                  className="p-1 rounded-lg hover:bg-[var(--foreground)]/5"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Comments list */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-1">
                {activePostComments.length > 0 ? (
                  activePostComments.map((comment) => {
                    const commenter = comment.profiles || {};

                    return (
                      <div key={comment.id} className="flex gap-3">
                        <img 
                          src={commenter.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${commenter.username}`} 
                          alt="commenter" 
                          className="w-7 h-7 rounded-lg object-cover border border-[var(--card-border)]"
                        />
                        <div className="flex-1 p-3 rounded-2xl bg-[var(--foreground)]/5 border border-[var(--card-border)]">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-[10px] font-bold text-white">@{commenter.username || 'user'}</span>
                            <span className="text-[8px] text-[var(--foreground-secondary)] font-mono">{new Date(comment.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <p className="text-xs text-[var(--foreground)]">{comment.content}</p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-center text-xs text-[var(--foreground-secondary)] py-12">No comments yet. Write the first one!</p>
                )}
              </div>

              {/* Add Comment Input Form */}
              <form onSubmit={handleAddComment} className="pt-4 border-t border-[var(--card-border)] flex gap-2">
                <input 
                  type="text" 
                  placeholder="Share your thoughts..."
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  className="flex-1 py-2 px-4 rounded-xl text-xs glass-input"
                  required
                />
                <button 
                  type="submit"
                  className="py-2 px-4 bg-[var(--primary)] text-white text-xs font-semibold rounded-xl hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                >
                  Send
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
