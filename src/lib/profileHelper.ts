import { supabase } from './supabase';

export async function getOrCreateProfile(
  userId: string, 
  email?: string, 
  username?: string, 
  fullName?: string
) {
  try {
    // 1. Try to fetch profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (profile) {
      return profile;
    }

    // 2. If profile is missing, create a new fallback profile row
    let metaUsername = username;
    let metaFullName = fullName;

    // Fetch user from auth to get user_metadata if not provided
    if (!metaUsername || !metaFullName) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        metaUsername = user.user_metadata?.username || user.raw_user_meta_data?.username || metaUsername;
        metaFullName = user.user_metadata?.full_name || user.raw_user_meta_data?.full_name || user.user_metadata?.fullName || metaFullName;
      }
    }

    const fallbackUsername = metaUsername || email?.split('@')[0] || `user_${Math.random().toString(36).substr(2, 9)}`;
    const fallbackFullName = metaFullName || fallbackUsername;
    const fallbackProfile = {
      id: userId,
      username: fallbackUsername,
      full_name: fallbackFullName,
      bio: 'Welcome to ChandyuktaGram! Edit your bio to get started.',
      avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${fallbackUsername}`,
      cover_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800',
      verified: false,
      tier: 'free',
      skills: [],
      interests: []
    };

    const { data: inserted } = await supabase
      .from('profiles')
      .insert(fallbackProfile)
      .select()
      .single();

    return inserted || fallbackProfile;
  } catch (err) {
    console.error('Error in getOrCreateProfile:', err);
    // Return a dummy object so client doesn't crash or get stuck
    return {
      id: userId,
      username: username || email?.split('@')[0] || 'user',
      full_name: fullName || 'Creator User',
      avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=fallback`,
      tier: 'free'
    };
  }
}
