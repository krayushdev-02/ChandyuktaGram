'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as zod from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, User, AlertCircle, ArrowRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useStore } from '@/store/useStore';
import { getOrCreateProfile } from '@/lib/profileHelper';

const signupSchema = zod.object({
  email: zod.string().email({ message: "Invalid email address" }),
  password: zod.string().min(6, { message: "Password must be at least 6 characters" }),
  username: zod.string()
    .min(3, { message: "Username must be at least 3 characters" })
    .regex(/^[a-zA-Z0-9_]+$/, { message: "Username can only contain letters, numbers, and underscores" }),
  fullName: zod.string().min(2, { message: "Full Name must be at least 2 characters" }),
});

type SignupFormValues = zod.infer<typeof signupSchema>;

export default function SignupPage() {
  const router = useRouter();
  const { currentUser, setCurrentUser } = useStore();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // If user is already logged in, redirect to feed
    if (currentUser) {
      router.push('/feed');
    }
  }, [currentUser, router]);

  const { register, handleSubmit, formState: { errors } } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { email: '', password: '', username: '', fullName: '' }
  });

  const onSubmit = async (values: SignupFormValues) => {
    setLoading(true);
    setErrorMsg(null);
    setInfoMsg(null);

    const cleanUsername = values.username.trim().replace(/^@/, '');

    try {
      // 1. Sign up the user in Supabase Auth
      const { data, error } = await supabase.auth.signUp({
        email: values.email.trim(),
        password: values.password,
        options: {
          data: {
            username: cleanUsername,
            full_name: values.fullName.trim(),
          }
        }
      });
      if (error) throw error;

      if (!data.user) {
        throw new Error("Failed to retrieve user data after signup.");
      }

      // 2. Check if session was returned (email confirmation disabled)
      if (data.session) {
        // Create the profile entry in public.profiles immediately
        const profile = await getOrCreateProfile(
          data.user.id,
          values.email.trim(),
          cleanUsername,
          values.fullName.trim()
        );
        setCurrentUser(profile);
        router.push('/feed');
      } else {
        // If email confirmation is enabled, guide the user
        setInfoMsg("Verification email sent! Please check your inbox to confirm your email. (Tip: You can log in immediately after confirming, or disable email confirmation in the Supabase console)");
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during registration.');
    } finally {
      setLoading(false);
    }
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
        <div className="flex flex-col items-center mb-6">
          <motion.div 
            className="w-12 h-12 rounded-2xl bg-gradient-premium flex items-center justify-center shadow-xl mb-4"
            whileHover={{ scale: 1.1, rotate: 5 }}
          >
            <span className="font-bold text-white text-2xl font-mono">C</span>
          </motion.div>
          <h2 className="text-2xl font-bold tracking-tight text-white font-mono">ChandyuktaGram</h2>
          <p className="text-xs text-[var(--foreground-secondary)] mt-1.5 text-center">
            Create a premium creator account to get started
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

        {/* Signup Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Full Name */}
          <div>
            <label className="text-xs font-semibold text-[var(--foreground-secondary)] block mb-1.5">Full Name</label>
            <div className="relative">
              <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--foreground-secondary)]" />
              <input 
                type="text" 
                placeholder="Jane Doe"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm glass-input"
                {...register('fullName')}
                required
              />
            </div>
            {errors.fullName && (
              <span className="text-[10px] text-[var(--danger)] mt-1 block">{errors.fullName.message}</span>
            )}
          </div>

          {/* Username */}
          <div>
            <label className="text-xs font-semibold text-[var(--foreground-secondary)] block mb-1.5">Username</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--foreground-secondary)] font-mono">@</span>
              <input 
                type="text" 
                placeholder="jane_doe"
                className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm glass-input"
                {...register('username')}
                required
              />
            </div>
            {errors.username && (
              <span className="text-[10px] text-[var(--danger)] mt-1 block">{errors.username.message}</span>
            )}
          </div>

          {/* Email */}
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

          {/* Password */}
          <div>
            <label className="text-xs font-semibold text-[var(--foreground-secondary)] block mb-1.5">Password</label>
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
                <span>Create Account</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-6 text-center text-xs">
          <p className="text-[var(--foreground-secondary)]">
            Already have an account?{' '}
            <Link 
              href="/"
              className="text-[var(--primary)] font-bold hover:underline cursor-pointer"
            >
              Sign In
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
