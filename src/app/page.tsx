'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as zod from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useStore } from '@/store/useStore';
import { getOrCreateProfile } from '@/lib/profileHelper';

const authSchema = zod.object({
  email: zod.string().email({ message: "Invalid email address" }),
  password: zod.string().min(6, { message: "Password must be at least 6 characters" }),
});

type AuthFormValues = zod.infer<typeof authSchema>;

export default function AuthPage() {
  const router = useRouter();
  const { currentUser, setCurrentUser } = useStore();
  const [mode, setMode] = useState<'signin' | 'magiclink'>('signin');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // If user is already logged in, redirect to feed
    if (currentUser) {
      router.push('/feed');
    }
  }, [currentUser, router]);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: { email: '', password: '' }
  });

  const onSubmit = async (values: AuthFormValues) => {
    setLoading(true);
    setErrorMsg(null);
    setInfoMsg(null);

    try {
      if (mode === 'signin') {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: values.email,
          password: values.password,
        });
        if (error) throw error;
        
        // Resolve profile info on login, fallback to creating profile row if missing
        const profile = await getOrCreateProfile(data.user.id, values.email);

        setCurrentUser(profile);
        router.push('/feed');
      } else if (mode === 'magiclink') {
        const { error } = await supabase.auth.signInWithOtp({ email: values.email });
        if (error) throw error;
        setInfoMsg("Magic Login Link sent to your email!");
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  const handleProviderLogin = async (provider: 'google' | 'github') => {
    setLoading(true);
    // Simulating OAuth Callback
    setTimeout(async () => {
      const email = `${provider}_user@example.com`;
      const { data } = await supabase.auth.signUp({
        email,
        password: 'oauth-fallback-pass',
        options: {
          data: {
            username: `${provider}_coder`,
            full_name: `${provider === 'google' ? 'Google Developer' : 'GitHub Contributor'}`
          }
        }
      });
      
      const profile = await getOrCreateProfile(
        data.user.id, 
        email, 
        `${provider}_coder`, 
        provider === 'google' ? 'Google Developer' : 'GitHub Contributor'
      );
      
      setCurrentUser(profile);
      router.push('/feed');
      setLoading(false);
    }, 1500);
  };

  return (
    <div className="flex-1 min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-[#0A0A0A]">
      {/* Decorative Blur Spheres */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-[var(--primary)]/15 filter blur-[80px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-[var(--secondary)]/15 filter blur-[80px] pointer-events-none" />

      {/* Main Glassmorphic Auth Card */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-md p-8 rounded-3xl glass-panel-glow border border-[var(--card-border)] relative z-10 shadow-2xl flex flex-col"
      >
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8">
          <motion.div 
            className="w-12 h-12 rounded-2xl bg-gradient-premium flex items-center justify-center shadow-xl mb-4"
            whileHover={{ scale: 1.1, rotate: 5 }}
          >
            <span className="font-bold text-white text-2xl font-mono">C</span>
          </motion.div>
          <h2 className="text-2xl font-bold tracking-tight text-white font-mono">ChandyuktaGram</h2>
          <p className="text-xs text-[var(--foreground-secondary)] mt-1.5 text-center">
            {mode === 'signin' && 'Sign in to access your media feed and live chat'}
            {mode === 'magiclink' && 'Get a magic passwordless login link'}
          </p>
        </div>

        {/* Message Alerts */}
        <AnimatePresence mode="wait">
          {errorMsg && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-3 rounded-xl bg-[var(--danger)]/10 border border-[var(--danger)]/30 text-[var(--danger)] text-xs flex items-center gap-2 mb-4"
            >
              <AlertCircle size={14} className="shrink-0" />
              <span>{errorMsg}</span>
            </motion.div>
          )}

          {infoMsg && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-3 rounded-xl bg-[var(--success)]/10 border border-[var(--success)]/30 text-[var(--success)] text-xs flex items-center gap-2 mb-4"
            >
              <AlertCircle size={14} className="shrink-0" />
              <span>{infoMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Standard Forms */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Email input */}
          <div>
            <label className="text-xs font-semibold text-[var(--foreground-secondary)] block mb-1.5">Email Address</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--foreground-secondary)]" />
              <input 
                type="email" 
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm glass-input"
                {...register('email')}
                required
              />
            </div>
            {errors.email && (
              <span className="text-[10px] text-[var(--danger)] mt-1 block">{errors.email.message}</span>
            )}
          </div>

          {/* Password Input (only shown when not Magic Link) */}
          {mode !== 'magiclink' && (
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-semibold text-[var(--foreground-secondary)]">Password</label>
                <button 
                  type="button"
                  onClick={() => setMode('magiclink')}
                  className="text-[10px] text-[var(--primary)] hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--foreground-secondary)]" />
                <input 
                  type="password" 
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm glass-input"
                  {...register('password')}
                  required
                />
              </div>
              {errors.password && (
                <span className="text-[10px] text-[var(--danger)] mt-1 block">{errors.password.message}</span>
              )}
            </div>
          )}

          {/* Submit Action Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-premium text-white font-semibold text-sm hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-[var(--primary)]/20 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>
                  {mode === 'signin' && 'Sign In'}
                  {mode === 'magiclink' && 'Send Magic Link'}
                </span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center my-6">
          <div className="flex-1 h-[1px] bg-[var(--card-border)]" />
          <span className="px-3 text-[10px] font-bold text-[var(--foreground-secondary)] uppercase tracking-wider">Or continue with</span>
          <div className="flex-1 h-[1px] bg-[var(--card-border)]" />
        </div>

        {/* OAuth Social Providers */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => handleProviderLogin('google')}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-xl border border-[var(--card-border)] bg-[var(--card)]/40 hover:bg-[var(--foreground)]/5 transition-colors cursor-pointer text-xs font-semibold"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M12.24 10.285V13.4h6.887C18.2 15.614 15.645 18 12.24 18c-3.86 0-7-3.14-7-7s3.14-7 7-7c1.7 0 3.24.61 4.45 1.64l2.45-2.45C17.38 1.678 14.93 1 12.24 1c-5.523 0-10 4.477-10 10s4.477 10 10 10c5.777 0 9.62-4.06 9.62-9.78 0-.66-.06-1.29-.17-1.935H12.24z"/></svg> Google
          </button>
          <button
            onClick={() => handleProviderLogin('github')}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-xl border border-[var(--card-border)] bg-[var(--card)]/40 hover:bg-[var(--foreground)]/5 transition-colors cursor-pointer text-xs font-semibold"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg> GitHub
          </button>
        </div>

        {/* Form Toggle Mode Footer */}
        <div className="mt-auto text-center text-xs">
          {mode === 'signin' && (
            <p className="text-[var(--foreground-secondary)]">
              New to ChandyuktaGram?{' '}
              <Link 
                href="/signup"
                className="text-[var(--primary)] font-bold hover:underline cursor-pointer"
              >
                Sign Up
              </Link>
            </p>
          )}

          {mode === 'magiclink' && (
            <p className="text-[var(--foreground-secondary)]">
              Back to{' '}
              <button 
                onClick={() => setMode('signin')}
                className="text-[var(--primary)] font-bold hover:underline cursor-pointer"
              >
                Sign In with password
              </button>
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
