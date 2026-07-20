import { create } from 'zustand';
import { supabase } from '@/lib/supabase';

export type ThemeType = 'dark' | 'light' | 'amoled' | 'cyberpunk' | 'minimal' | 'glass' | 'gradient';

interface AppState {
  // Theme State
  theme: ThemeType;
  setTheme: (theme: ThemeType) => void;

  // Auth State
  currentUser: any | null;
  setCurrentUser: (user: any | null) => void;
  isLoadingAuth: boolean;
  setIsLoadingAuth: (loading: boolean) => void;
  checkUserSession: () => Promise<void>;

  // Chat/Realtime State
  activeChatId: string | null;
  setActiveChatId: (id: string | null) => void;
  isTyping: { [key: string]: boolean };
  setTyping: (userId: string, typing: boolean) => void;

  // Call State (WebRTC)
  activeCall: {
    id: string;
    chatId: string;
    hostId: string;
    hostName: string;
    status: 'initiated' | 'active' | 'ended';
    isVideo: boolean;
  } | null;
  callStatus: 'idle' | 'ringing_out' | 'ringing_in' | 'connected' | 'ended';
  setActiveCall: (call: any | null) => void;
  setCallStatus: (status: 'idle' | 'ringing_out' | 'ringing_in' | 'connected' | 'ended') => void;
  
  // UI Sidebar Toggle
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  // Theme defaults to 'dark'
  theme: 'dark',
  setTheme: (theme) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('cyg_theme', theme);
      document.documentElement.setAttribute('data-theme', theme);
    }
    set({ theme });
  },

  // Auth State
  currentUser: null,
  setCurrentUser: (user) => set({ currentUser: user }),
  isLoadingAuth: true,
  setIsLoadingAuth: (loading) => set({ isLoadingAuth: loading }),
  
  checkUserSession: async () => {
    set({ isLoadingAuth: true });
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { getOrCreateProfile } = await import('@/lib/profileHelper');
        const profile = await getOrCreateProfile(session.user.id, session.user.email);
        set({ currentUser: profile });
      } else {
        set({ currentUser: null });
      }
    } catch (err) {
      console.error('Error fetching session:', err);
    } finally {
      set({ isLoadingAuth: false });
    }
  },

  // Chat State
  activeChatId: null,
  setActiveChatId: (activeChatId) => set({ activeChatId }),
  isTyping: {},
  setTyping: (userId, typing) => 
    set((state) => ({ 
      isTyping: { ...state.isTyping, [userId]: typing } 
    })),

  // WebRTC Call State
  activeCall: null,
  callStatus: 'idle',
  setActiveCall: (activeCall) => set({ activeCall }),
  setCallStatus: (callStatus) => set({ callStatus }),

  // UI Navigation Sidebar State
  isSidebarCollapsed: false,
  toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed }))
}));

// Initialize theme dynamically on load
if (typeof window !== 'undefined') {
  const savedTheme = localStorage.getItem('cyg_theme') as ThemeType;
  if (savedTheme) {
    document.documentElement.setAttribute('data-theme', savedTheme);
    useStore.setState({ theme: savedTheme });
  } else {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
}
