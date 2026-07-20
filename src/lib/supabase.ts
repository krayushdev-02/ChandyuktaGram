import { createClient } from '@supabase/supabase-js';

// Read Env Variables
const rawSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

// Clean up Supabase URL path suffixes if copied incorrectly (e.g. trailing slashes, /rest/v1)
const cleanSupabaseUrl = rawSupabaseUrl
  .trim()
  .replace(/\/+$/, '')
  .replace(/\/rest\/v1$/, '')
  .replace(/\/auth\/v1$/, '')
  .replace(/\/+$/, '');

const supabaseUrl = cleanSupabaseUrl;

// Check if real credentials are provided (ignoring placeholders)
const isRealSupabaseConfigured = !!(
  supabaseUrl && 
  supabaseAnonKey && 
  !supabaseUrl.includes('your-supabase-url') && 
  !supabaseAnonKey.includes('your-supabase')
);

// 1. Initial Mock Database Seed Data
const MOCK_PROFILES = [
  {
    id: 'usr-1',
    username: 'chand_yukta',
    full_name: 'Chandani Yukta',
    bio: 'Senior Product Designer & AI Evangelist. Building the future of social networking with Glassmorphism UI/UX. 📱✨',
    website: 'chandyuktagram.vercel.app',
    gender: 'Female',
    dob: '2001-09-18',
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    cover_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800',
    verified: true,
    skills: ['Framer Motion', 'Next.js', 'Tailwind CSS', 'UI/UX Design', 'TypeScript'],
    interests: ['AI Art', 'Real-Time Apps', 'Minimalism', 'P2P Video Calling'],
    location: 'San Francisco, CA',
    language: 'en',
    tier: 'creator',
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'usr-2',
    username: 'alex_codes',
    full_name: 'Alex Rivera',
    bio: 'Lead Full-Stack Engineer. NextJS & Supabase developer. Open-source contributor. Let\'s pair program! 🚀👨‍💻',
    website: 'alexrivera.dev',
    gender: 'Male',
    dob: '1998-05-12',
    avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    cover_url: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?w=800',
    verified: true,
    skills: ['React', 'Supabase', 'PostgreSQL', 'WebRTC', 'Next.js'],
    interests: ['Coding', 'Gadgets', 'Tech Podcasts', 'Gaming'],
    location: 'Austin, TX',
    language: 'en',
    tier: 'pro',
    created_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'usr-3',
    username: 'lisa_design',
    full_name: 'Lisa Chen',
    bio: 'Visual artist, illustrator & typography enthusiast. Sharing weekly visual aesthetics. 🎨✍️',
    website: 'lisachen.art',
    gender: 'Female',
    dob: '2000-11-23',
    avatar_url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
    cover_url: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800',
    verified: false,
    skills: ['Typography', 'Illustrations', 'Figma', 'UI Branding'],
    interests: ['Graphic Novel', 'Museums', 'Synthesizer Music', 'Cyberpunk Aesthetics'],
    location: 'Tokyo, Japan',
    language: 'ja',
    tier: 'free',
    created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const MOCK_POSTS = [
  {
    id: 'post-1',
    profile_id: 'usr-1',
    caption: 'Super excited to launch the first preview of **ChandyuktaGram**! Built with Next.js 15, Tailwind v4, and dynamic Glassmorphism. What do you think of this layout? #UIUX #DesignSystem #WebDev',
    media_urls: [
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600',
      'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?w=600'
    ],
    media_type: 'carousel',
    metadata: {
      location: 'San Francisco, CA',
      hashtags: ['UIUX', 'DesignSystem', 'WebDev'],
      mentions: ['alex_codes'],
      poll: {
        question: 'Rate the Glassmorphism theme aesthetic:',
        options: [
          { text: 'Stunning 🚀', votes: 124 },
          { text: 'Nice & Clean ✨', votes: 43 },
          { text: 'Could be faster ⚡', votes: 12 }
        ]
      }
    },
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'post-2',
    profile_id: 'usr-2',
    caption: 'Setting up WebRTC audio/video call signaling with Supabase Realtime channels. P2P streams are working flawlessly with ultra-low latency! 📞✨ Here is a quick preview of my workspace setup.',
    media_urls: ['https://images.unsplash.com/photo-1547082299-de196ea013d6?w=600'],
    media_type: 'image',
    metadata: {
      location: 'Austin, TX',
      hashtags: ['WebRTC', 'Realtime', 'Supabase'],
      mentions: [],
    },
    created_at: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'post-3',
    profile_id: 'usr-3',
    caption: 'Just created some cyberpunk-inspired gradient backgrounds for mobile screens. Free download link in my bio! Let me know which one is your favorite.',
    media_urls: ['https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=600'],
    media_type: 'image',
    metadata: {
      location: 'Tokyo, Japan',
      hashtags: ['Cyberpunk', 'Gradients', 'Aesthetics'],
      mentions: [],
    },
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  }
];

const MOCK_POST_LIKES = [
  { post_id: 'post-1', profile_id: 'usr-2', reaction_type: 'love' },
  { post_id: 'post-1', profile_id: 'usr-3', reaction_type: 'like' },
  { post_id: 'post-2', profile_id: 'usr-1', reaction_type: 'wow' }
];

const MOCK_COMMENTS = [
  { id: 'c-1', post_id: 'post-1', profile_id: 'usr-2', content: 'This looks incredibly premium! The transitions are buttery smooth.', parent_id: null, created_at: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString() },
  { id: 'c-2', post_id: 'post-1', profile_id: 'usr-1', content: 'Thanks Alex! Couldn\'t have done it without your realtime socket implementation.', parent_id: 'c-1', created_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString() },
  { id: 'c-3', post_id: 'post-1', profile_id: 'usr-3', content: 'Love the color palette! The glass gradients fit perfectly.', parent_id: null, created_at: new Date(Date.now() - 45 * 60 * 1000).toISOString() }
];

const MOCK_REELS = [
  {
    id: 'reel-1',
    profile_id: 'usr-1',
    caption: 'Building premium card hover animations with Framer Motion and Tailwind CSS v4! Double tap to remix this template. #reels #framer #css',
    video_url: 'https://assets.mixkit.co/videos/preview/mixkit-software-developer-working-on-his-computer-38392-large.mp4',
    music_title: 'Original Sound - Chandani Yukta',
    likes_count: 520,
    created_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'reel-2',
    profile_id: 'usr-2',
    caption: 'My mechanical keyboard collection. Sound test of custom linear switches! ⌨️🎧 #keyboard #asmr #coding',
    video_url: 'https://assets.mixkit.co/videos/preview/mixkit-typing-on-a-glowing-keyboard-in-the-dark-44812-large.mp4',
    music_title: 'ASMR Keyboard Sounds - Alex Rivera',
    likes_count: 1204,
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const MOCK_STORIES = [
  {
    id: 'story-1',
    profile_id: 'usr-1',
    media_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400',
    media_type: 'image',
    text_content: 'Coding all night... ☕👩‍💻',
    expires_at: new Date(Date.now() + 20 * 60 * 60 * 1000).toISOString(),
    interactive_metadata: {
      slider: { question: 'Coffee Level', emoji: '☕', value: 85 },
      countdown: { title: 'Launch', target: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString() }
    },
    created_at: new Date().toISOString()
  },
  {
    id: 'story-2',
    profile_id: 'usr-2',
    media_url: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=400',
    media_type: 'image',
    text_content: 'Quick tech quiz! Do you prefer Tailwind v3 or v4?',
    expires_at: new Date(Date.now() + 22 * 60 * 60 * 1000).toISOString(),
    interactive_metadata: {
      quiz: {
        question: 'Which Tailwind version introduces CSS config?',
        options: ['v2', 'v3', 'v4', 'v5'],
        correct_index: 2
      }
    },
    created_at: new Date().toISOString()
  }
];

const MOCK_CHATS = [
  { id: 'chat-1', is_group: false, name: null, created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'chat-2', is_group: true, name: 'Chandyukta Dev Team 🚀', created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() }
];

const MOCK_CHAT_MEMBERS = [
  { chat_id: 'chat-1', profile_id: 'usr-1', role: 'member', pinned: true, archived: false, muted: false, last_read_at: new Date().toISOString() },
  { chat_id: 'chat-1', profile_id: 'usr-2', role: 'member', pinned: false, archived: false, muted: false, last_read_at: new Date().toISOString() },
  { chat_id: 'chat-2', profile_id: 'usr-1', role: 'admin', pinned: false, archived: false, muted: false, last_read_at: new Date().toISOString() },
  { chat_id: 'chat-2', profile_id: 'usr-2', role: 'member', pinned: false, archived: false, muted: false, last_read_at: new Date().toISOString() },
  { chat_id: 'chat-2', profile_id: 'usr-3', role: 'member', pinned: false, archived: false, muted: false, last_read_at: new Date().toISOString() }
];

const MOCK_MESSAGES = [
  { id: 'msg-1', chat_id: 'chat-1', sender_id: 'usr-2', content: 'Hey Chandani! Have you tested the new dynamic card gradients?', message_type: 'text', media_url: null, reactions: {}, reply_to_id: null, created_at: new Date(Date.now() - 25 * 60 * 1000).toISOString() },
  { id: 'msg-2', chat_id: 'chat-1', sender_id: 'usr-1', content: 'Yes! They look awesome in AMOLED mode. Let me show you a screen mockup.', message_type: 'text', media_url: null, reactions: { 'usr-2': '🔥' }, reply_to_id: 'msg-1', created_at: new Date(Date.now() - 20 * 60 * 1000).toISOString() },
  { id: 'msg-3', chat_id: 'chat-1', sender_id: 'usr-1', content: 'Design assets', message_type: 'image', media_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500', reactions: {}, reply_to_id: null, created_at: new Date(Date.now() - 19 * 60 * 1000).toISOString() },
  { id: 'msg-4', chat_id: 'chat-1', sender_id: 'usr-2', content: 'Wow, the reflection blur is pristine. We should launch this weekend!', message_type: 'text', media_url: null, reactions: {}, reply_to_id: 'msg-3', created_at: new Date(Date.now() - 10 * 60 * 1000).toISOString() },
  { id: 'msg-5', chat_id: 'chat-2', sender_id: 'usr-3', content: 'Hey guys! Added some typography layouts. Let me know when you can jump on a call.', message_type: 'text', media_url: null, reactions: {}, reply_to_id: null, created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() }
];

// 2. High-Fidelity Mock Supabase DB Engine
class MockDatabase {
  constructor() {
    if (typeof window !== 'undefined') {
      if (!localStorage.getItem('cyg_initialized')) {
        localStorage.setItem('cyg_profiles', JSON.stringify(MOCK_PROFILES));
        localStorage.setItem('cyg_posts', JSON.stringify(MOCK_POSTS));
        localStorage.setItem('cyg_post_likes', JSON.stringify(MOCK_POST_LIKES));
        localStorage.setItem('cyg_comments', JSON.stringify(MOCK_COMMENTS));
        localStorage.setItem('cyg_reels', JSON.stringify(MOCK_REELS));
        localStorage.setItem('cyg_stories', JSON.stringify(MOCK_STORIES));
        localStorage.setItem('cyg_chats', JSON.stringify(MOCK_CHATS));
        localStorage.setItem('cyg_chat_members', JSON.stringify(MOCK_CHAT_MEMBERS));
        localStorage.setItem('cyg_messages', JSON.stringify(MOCK_MESSAGES));
        localStorage.setItem('cyg_follows', JSON.stringify([]));
        localStorage.setItem('cyg_notifications', JSON.stringify([]));
        localStorage.setItem('cyg_verification_requests', JSON.stringify([]));
        localStorage.setItem('cyg_reports', JSON.stringify([]));
        localStorage.setItem('cyg_session_user', JSON.stringify(MOCK_PROFILES[0])); // Default login as Chandani Yukta
        localStorage.setItem('cyg_initialized', 'true');
      }
    }
  }

  getTable(name: string): any[] {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(`cyg_${name}`);
    return data ? JSON.parse(data) : [];
  }

  saveTable(name: string, data: any[]) {
    if (typeof window === 'undefined') return;
    localStorage.setItem(`cyg_${name}`, JSON.stringify(data));
    // Trigger storage event to update other states/tabs
    window.dispatchEvent(new Event('storage'));
  }

  getUser() {
    if (typeof window === 'undefined') return null;
    const data = localStorage.getItem('cyg_session_user');
    return data ? JSON.parse(data) : null;
  }

  setUser(user: any) {
    if (typeof window === 'undefined') return;
    if (user) {
      localStorage.setItem('cyg_session_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('cyg_session_user');
    }
    window.dispatchEvent(new Event('storage'));
  }
}

const mockDB = new MockDatabase();

// 3. Query Builder Proxy Class simulating Supabase PostgrestBuilder
class MockQueryBuilder {
  private table: string;
  private filters: any[] = [];
  private limitCount: number | null = null;
  private orderByCol: string | null = null;
  private orderAscending = true;
  private isSingle = false;

  constructor(table: string) {
    this.table = table;
  }

  select(columns = '*') {
    // Standard mock select handles all columns
    return this;
  }

  eq(column: string, value: any) {
    this.filters.push({ type: 'eq', column, value });
    return this;
  }

  neq(column: string, value: any) {
    this.filters.push({ type: 'neq', column, value });
    return this;
  }

  in(column: string, values: any[]) {
    this.filters.push({ type: 'in', column, values });
    return this;
  }

  order(column: string, { ascending = true } = {}) {
    this.orderByCol = column;
    this.orderAscending = ascending;
    return this;
  }

  limit(count: number) {
    this.limitCount = count;
    return this;
  }

  single() {
    this.isSingle = true;
    return this;
  }

  async execute() {
    let list = mockDB.getTable(this.table);

    // Apply filters
    for (const f of this.filters) {
      if (f.type === 'eq') {
        list = list.filter(item => item[f.column] === f.value);
      } else if (f.type === 'neq') {
        list = list.filter(item => item[f.column] !== f.value);
      } else if (f.type === 'in') {
        list = list.filter(item => f.values.includes(item[f.column]));
      }
    }

    // Apply sorting
    if (this.orderByCol) {
      list = [...list].sort((a, b) => {
        const valA = a[this.orderByCol!];
        const valB = b[this.orderByCol!];
        if (valA < valB) return this.orderAscending ? -1 : 1;
        if (valA > valB) return this.orderAscending ? 1 : -1;
        return 0;
      });
    }

    // Apply limit
    if (this.limitCount !== null) {
      list = list.slice(0, this.limitCount);
    }

    // Join profiles if looking at posts, comments, messages, etc.
    if (['posts', 'post_comments', 'messages', 'reels', 'stories', 'chat_members', 'notifications'].includes(this.table)) {
      const profiles = mockDB.getTable('profiles');
      list = list.map(item => {
        // Resolve profile object
        const profileId = item.profile_id || item.sender_id || item.follower_id;
        if (profileId) {
          const profile = profiles.find(p => p.id === profileId);
          return { ...item, profiles: profile || null };
        }
        return item;
      });
    }

    const data = this.isSingle ? (list[0] || null) : list;
    return { data, error: null };
  }

  // Thenable signature to allow direct await on the builder chain
  then(onfulfilled: any) {
    return this.execute().then(onfulfilled);
  }

  async insert(rowOrRows: any) {
    const list = mockDB.getTable(this.table);
    const rows = Array.isArray(rowOrRows) ? rowOrRows : [rowOrRows];
    
    const newRows = rows.map(row => {
      const id = row.id || `mock-${this.table}-${Math.random().toString(36).substr(2, 9)}`;
      const created_at = row.created_at || new Date().toISOString();
      return { id, ...row, created_at };
    });

    this.saveTableAndTriggerNotifications(list.concat(newRows));

    return { data: Array.isArray(rowOrRows) ? newRows : newRows[0], error: null };
  }

  async update(updates: any) {
    let list = mockDB.getTable(this.table);
    
    list = list.map(item => {
      let matches = true;
      for (const f of this.filters) {
        if (f.type === 'eq' && item[f.column] !== f.value) matches = false;
      }
      if (matches) {
        return { ...item, ...updates, updated_at: new Date().toISOString() };
      }
      return item;
    });

    mockDB.saveTable(this.table, list);
    return { data: updates, error: null };
  }

  async delete() {
    let list = mockDB.getTable(this.table);
    
    list = list.filter(item => {
      let matches = true;
      for (const f of this.filters) {
        if (f.type === 'eq' && item[f.column] !== f.value) matches = false;
      }
      return !matches; // Keep non-matching items
    });

    mockDB.saveTable(this.table, list);
    return { data: true, error: null };
  }

  // Simulated notification engine
  private saveTableAndTriggerNotifications(updatedList: any[]) {
    mockDB.saveTable(this.table, updatedList);

    // If a new comment, post like, or follow is inserted, auto-trigger a notification
    if (this.table === 'post_comments') {
      const lastComment = updatedList[updatedList.length - 1];
      if (lastComment && lastComment.profile_id !== 'usr-1') {
        const posts = mockDB.getTable('posts');
        const post = posts.find(p => p.id === lastComment.post_id);
        if (post) {
          const notifications = mockDB.getTable('notifications');
          notifications.push({
            id: `ntf-${Math.random().toString(36).substr(2, 9)}`,
            recipient_id: post.profile_id,
            sender_id: lastComment.profile_id,
            type: 'comment',
            reference_id: post.id,
            is_read: false,
            created_at: new Date().toISOString()
          });
          mockDB.saveTable('notifications', notifications);
        }
      }
    }
  }
}

// 4. Simulated Realtime Channel Subscription
class MockChannel {
  private channelName: string;
  private callbacks: { [event: string]: Function[] } = {};

  constructor(name: string) {
    this.channelName = name;
  }

  on(type: string, filter: any, callback: Function) {
    const eventKey = `${type}:${filter.event || '*'}`;
    if (!this.callbacks[eventKey]) this.callbacks[eventKey] = [];
    this.callbacks[eventKey].push(callback);
    return this;
  }

  subscribe(statusCallback?: Function) {
    if (statusCallback) statusCallback('SUBSCRIBED');
    
    // Simulate incoming group chat messages or calls after a small delay
    if (this.channelName.includes('chat') || this.channelName.includes('messages')) {
      setTimeout(() => {
        this.simulateIncomingMessage();
      }, 8000);
    }
    return this;
  }

  unsubscribe() {
    this.callbacks = {};
  }

  private simulateIncomingMessage() {
    const activeUser = mockDB.getUser();
    if (!activeUser) return;

    // Simulate response from Alex
    const messages = mockDB.getTable('messages');
    const incomingMsg = {
      id: `msg-${Date.now()}`,
      chat_id: 'chat-1',
      sender_id: 'usr-2',
      content: 'This AI auto-reply feature looks stellar. I am trying it right now! 🤖✨',
      message_type: 'text',
      reactions: {},
      created_at: new Date().toISOString()
    };
    
    messages.push(incomingMsg);
    mockDB.saveTable('messages', messages);

    // Call dynamic triggers
    const callbacks = this.callbacks['postgres_changes:*'] || this.callbacks['postgres_changes:INSERT'] || [];
    callbacks.forEach(cb => cb({ new: incomingMsg }));
  }
}

// 5. Main Supabase Mock Client Export
export const mockSupabase = {
  auth: {
    signUp: async ({ email, password, options }: any) => {
      const profiles = mockDB.getTable('profiles');
      const username = options?.data?.username || email.split('@')[0];
      const newProfile = {
        id: `usr-${Date.now()}`,
        username,
        full_name: options?.data?.full_name || username,
        bio: 'Welcome to ChandyuktaGram! Edit your bio to get started.',
        verified: false,
        skills: [],
        interests: [],
        avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${username}`,
        tier: 'free',
        created_at: new Date().toISOString()
      };
      
      profiles.push(newProfile);
      mockDB.saveTable('profiles', profiles);
      mockDB.setUser(newProfile);

      return { data: { user: { id: newProfile.id, email }, session: { access_token: 'mock-jwt-token' } }, error: null };
    },
    
    signInWithPassword: async ({ email, password }: any) => {
      const profiles = mockDB.getTable('profiles');
      // Simple lookup or use first profile as fallback
      const user = profiles.find(p => p.username === email.split('@')[0] || p.id === 'usr-1') || profiles[0];
      mockDB.setUser(user);
      return { data: { user: { id: user.id, email }, session: { access_token: 'mock-jwt-token' } }, error: null };
    },

    signInWithOtp: async ({ email }: any) => {
      return { data: { message: 'OTP Sent' }, error: null };
    },

    signOut: async () => {
      mockDB.setUser(null);
      return { error: null };
    },

    getUser: async () => {
      const u = mockDB.getUser();
      return { data: { user: u ? { id: u.id, email: `${u.username}@example.com` } : null }, error: null };
    },

    getSession: async () => {
      const u = mockDB.getUser();
      return { data: { session: u ? { access_token: 'mock-jwt-token', user: { id: u.id } } : null }, error: null };
    },

    onAuthStateChange: (callback: any) => {
      if (typeof window === 'undefined') return { data: { subscription: { unsubscribe: () => {} } } };
      
      const handleStorageChange = () => {
        const u = mockDB.getUser();
        callback(u ? 'SIGNED_IN' : 'SIGNED_OUT', u ? { user: { id: u.id }, access_token: 'mock-jwt' } : null);
      };
      
      window.addEventListener('storage', handleStorageChange);
      return {
        data: {
          subscription: {
            unsubscribe: () => {
              window.removeEventListener('storage', handleStorageChange);
            }
          }
        }
      };
    }
  },

  from: (table: string) => {
    return new MockQueryBuilder(table);
  },

  storage: {
    from: (bucket: string) => ({
      upload: async (path: string, file: any) => {
        // Return dummy image as fallback
        const url = URL.createObjectURL(file);
        return { data: { path, fullPath: url }, error: null };
      },
      getPublicUrl: (path: string) => {
        // If it looks like blob/object url, return it directly
        if (path.startsWith('blob:') || path.startsWith('http')) {
          return { data: { publicUrl: path } };
        }
        return { data: { publicUrl: `https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600` } };
      }
    })
  },

  channel: (name: string) => {
    return new MockChannel(name);
  },

  removeChannel: (channel: any) => {
    if (channel) channel.unsubscribe();
  }
};

// Real Supabase Client instantiation
const realSupabase = isRealSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

// Export final client based on environment configuration
export const supabase = realSupabase || (mockSupabase as any);
export const isMocked = !realSupabase;
