'use client';

import React, { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useStore } from '@/store/useStore';
import { supabase } from '@/lib/supabase';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        staleTime: 5 * 60 * 1000,
      },
    },
  }));

  const checkUserSession = useStore((state) => state.checkUserSession);
  const setCurrentUser = useStore((state) => state.setCurrentUser);

  useEffect(() => {
    // Check initial session
    checkUserSession();

    // Listen to changes in auth state
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event: string, session: any) => {
        if (session?.user) {
          const { getOrCreateProfile } = await import('@/lib/profileHelper');
          const profile = await getOrCreateProfile(session.user.id, session.user.email);
          setCurrentUser(profile);
        } else {
          setCurrentUser(null);
        }
      }
    );

    return () => {
      subscription?.unsubscribe();
    };
  }, [checkUserSession, setCurrentUser]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
