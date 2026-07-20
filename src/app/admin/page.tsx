'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, FileText, CheckCircle, ShieldAlert, Award, 
  Trash2, TrendingUp, DollarSign, UserMinus, ShieldCheck, ThumbsUp
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useStore } from '@/store/useStore';

export default function AdminPage() {
  const { currentUser } = useStore();
  const [verificationRequests, setVerificationRequests] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'verification' | 'moderation' | 'analytics'>('verification');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    // 1. Fetch verification requests
    const { data: vReq } = await supabase.from('verification_requests').select('*');
    setVerificationRequests(vReq || []);

    // 2. Fetch reports
    const { data: repList } = await supabase.from('reports').select('*');
    setReports(repList || []);

    // 3. Fetch profiles
    const { data: profs } = await supabase.from('profiles').select('*');
    setProfiles(profs || []);
  };

  // Approve Verification Blue Badge
  const handleApproveVerification = async (id: string, profileId: string) => {
    // Update profile verified status in DB
    await supabase.from('profiles').update({ verified: true }).eq('id', profileId);
    // Delete/Update request
    await supabase.from('verification_requests').update({ status: 'approved' }).eq('id', id);
    
    fetchAdminData();
  };

  const handleDeclineVerification = async (id: string) => {
    await supabase.from('verification_requests').update({ status: 'rejected' }).eq('id', id);
    fetchAdminData();
  };

  // Moderate/Ban User trigger
  const handleBanUser = async (profileId: string) => {
    // Delete profile as simulation of banning
    await supabase.from('profiles').delete().eq('id', profileId);
    
    // Dismiss related reports
    await supabase.from('reports').delete().eq('target_id', profileId);
    
    fetchAdminData();
  };

  const handleDismissReport = async (reportId: string) => {
    await supabase.from('reports').delete().eq('id', reportId);
    fetchAdminData();
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 md:px-8 space-y-8 pb-12">
      {/* 1. Header Area */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Admin Dashboard</h1>
        <p className="text-xs text-[var(--foreground-secondary)]">Platform metrics, user reports, and verification queue</p>
      </div>

      {/* 2. Key Metrics Stats Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Users', value: profiles.length, icon: Users, change: '+12% this week', color: 'text-[var(--primary)]' },
          { label: 'Pending Badges', value: verificationRequests.filter(r => r.status === 'pending').length, icon: Award, change: 'Requires review', color: 'text-[var(--accent)]' },
          { label: 'Active Reports', value: reports.length, icon: ShieldAlert, change: 'Action required', color: 'text-[var(--danger)]' },
          { label: 'Platform Revenue', value: '$12,482', icon: DollarSign, change: '+18% growth', color: 'text-[var(--success)]' }
        ].map((stat, i) => {
          const Icon = stat.icon;

          return (
            <div key={i} className="p-5 rounded-3xl glass-panel border border-[var(--card-border)] space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--foreground-secondary)]">{stat.label}</span>
                <Icon size={16} className={stat.color} />
              </div>
              <div>
                <p className="text-2xl font-bold text-white tracking-tight">{stat.value}</p>
                <p className="text-[9px] text-[var(--foreground-secondary)] font-mono mt-1">{stat.change}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. Panel Navigation Tabs */}
      <div className="flex border-b border-[var(--card-border)]">
        <button 
          onClick={() => setActiveTab('verification')}
          className={`flex items-center gap-2 py-3 px-6 text-sm font-semibold tracking-wide border-b-2 transition-all cursor-pointer ${
            activeTab === 'verification' ? 'border-[var(--primary)] text-[var(--primary)]' : 'border-transparent text-[var(--foreground-secondary)]'
          }`}
        >
          <Award size={15} /> Verification Requests ({verificationRequests.filter(r => r.status === 'pending').length})
        </button>
        <button 
          onClick={() => setActiveTab('moderation')}
          className={`flex items-center gap-2 py-3 px-6 text-sm font-semibold tracking-wide border-b-2 transition-all cursor-pointer ${
            activeTab === 'moderation' ? 'border-[var(--primary)] text-[var(--primary)]' : 'border-transparent text-[var(--foreground-secondary)]'
          }`}
        >
          <ShieldAlert size={15} /> Content Moderation ({reports.length})
        </button>
        <button 
          onClick={() => setActiveTab('analytics')}
          className={`flex items-center gap-2 py-3 px-6 text-sm font-semibold tracking-wide border-b-2 transition-all cursor-pointer ${
            activeTab === 'analytics' ? 'border-[var(--primary)] text-[var(--primary)]' : 'border-transparent text-[var(--foreground-secondary)]'
          }`}
        >
          <TrendingUp size={15} /> Growth Analytics
        </button>
      </div>

      {/* 4. Tab Content Area */}
      <div className="py-2">
        <AnimatePresence mode="wait">
          {activeTab === 'verification' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="space-y-4"
            >
              {verificationRequests.length > 0 ? (
                <div className="overflow-x-auto rounded-3xl border border-[var(--card-border)] glass-panel">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[var(--card-border)] bg-[var(--card)]/50 text-[var(--foreground-secondary)] font-bold">
                        <th className="p-4">User profile</th>
                        <th className="p-4">Verification Document</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--card-border)]">
                      {verificationRequests.map((req) => {
                        const prof = profiles.find(p => p.id === req.profile_id) || {};

                        return (
                          <tr key={req.id} className="hover:bg-[var(--foreground)]/5 transition-colors">
                            <td className="p-4 flex items-center gap-3">
                              <img src={prof.avatar_url} alt="avatar" className="w-8 h-8 rounded-lg object-cover" />
                              <div>
                                <p className="font-bold text-white leading-none">{prof.full_name}</p>
                                <p className="text-[10px] text-[var(--foreground-secondary)] font-mono mt-1">@{prof.username}</p>
                              </div>
                            </td>
                            <td className="p-4 font-mono text-[10px] text-[var(--foreground-secondary)]">
                              📄 {req.document_url}
                            </td>
                            <td className="p-4">
                              <span className={`px-2 py-0.5 rounded-full font-mono text-[9px] font-bold ${
                                req.status === 'pending' ? 'bg-[var(--warning)]/15 border border-[var(--warning)]/30 text-[var(--warning)]' :
                                req.status === 'approved' ? 'bg-[var(--success)]/15 border border-[var(--success)]/30 text-[var(--success)]' :
                                'bg-[var(--danger)]/15 border border-[var(--danger)]/30 text-[var(--danger)]'
                              }`}>
                                {req.status}
                              </span>
                            </td>
                            <td className="p-4 text-right space-x-2">
                              {req.status === 'pending' && (
                                <>
                                  <button 
                                    onClick={() => handleApproveVerification(req.id, req.profile_id)}
                                    className="py-1 px-3 bg-[var(--success)] text-white font-semibold rounded-lg text-[10px] hover:brightness-110 active:scale-95 transition-all cursor-pointer inline-flex items-center gap-1"
                                  >
                                    <CheckCircle size={10} /> Approve
                                  </button>
                                  <button 
                                    onClick={() => handleDeclineVerification(req.id)}
                                    className="py-1 px-3 bg-zinc-900 border border-white/10 text-zinc-400 font-semibold rounded-lg text-[10px] hover:text-white active:scale-95 transition-all cursor-pointer inline-flex items-center gap-1"
                                  >
                                    Decline
                                  </button>
                                </>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-center text-xs text-[var(--foreground-secondary)] py-12">No verification requests submitted.</p>
              )}
            </motion.div>
          )}

          {activeTab === 'moderation' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="space-y-4"
            >
              {reports.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {reports.map((rep) => (
                    <div key={rep.id} className="p-5 rounded-3xl glass-panel border border-[var(--card-border)] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] uppercase tracking-widest font-mono font-bold bg-[var(--danger)]/10 text-[var(--danger)] px-2 py-0.5 rounded-full border border-[var(--danger)]/20">
                          Flagged {rep.target_type}
                        </span>
                        <span className="text-[10px] text-[var(--foreground-secondary)] font-mono">ID: {rep.target_id.slice(0, 8)}</span>
                      </div>
                      <p className="text-xs text-white leading-relaxed">
                        Reason: <span className="font-light text-zinc-300">"{rep.reason}"</span>
                      </p>
                      
                      <div className="flex gap-3 justify-end pt-2 border-t border-[var(--card-border)]">
                        <button 
                          onClick={() => handleDismissReport(rep.id)}
                          className="py-1 px-3 rounded-lg border border-[var(--card-border)] hover:bg-[var(--foreground)]/5 text-[10px] font-bold text-[var(--foreground-secondary)] hover:text-white cursor-pointer active:scale-95 transition-all flex items-center gap-1"
                        >
                          <ShieldCheck size={10} /> Dismiss
                        </button>
                        <button 
                          onClick={() => handleBanUser(rep.target_id)}
                          className="py-1 px-3 rounded-lg bg-[var(--danger)] text-white text-[10px] font-bold hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center gap-1"
                        >
                          <UserMinus size={10} /> Ban User
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-xs text-[var(--foreground-secondary)] py-12">Moderation queue is empty. Content looks clean! 🛡️</p>
              )}
            </motion.div>
          )}

          {activeTab === 'analytics' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              {/* Daily active users charts */}
              <div className="p-5 rounded-3xl glass-panel border border-[var(--card-border)] space-y-4 lg:col-span-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">Daily Active Users</h3>
                  <span className="text-[9px] text-[var(--foreground-secondary)] font-mono">Last 7 days</span>
                </div>
                
                {/* Horizontal glowing graphs bars simulation */}
                <div className="space-y-3.5 pt-2">
                  {[
                    { day: 'Mon', count: 124, pct: 45 },
                    { day: 'Tue', count: 189, pct: 65 },
                    { day: 'Wed', count: 243, pct: 85 },
                    { day: 'Thu', count: 201, pct: 72 },
                    { day: 'Fri', count: 285, pct: 95 },
                    { day: 'Sat', count: 320, pct: 100 },
                    { day: 'Sun', count: 156, pct: 55 }
                  ].map((d, idx) => (
                    <div key={idx} className="flex items-center gap-4 text-xs">
                      <span className="w-8 text-[var(--foreground-secondary)] font-mono">{d.day}</span>
                      <div className="flex-1 h-3 bg-[var(--foreground)]/5 rounded-full overflow-hidden border border-[var(--card-border)]">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${d.pct}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut', delay: idx * 0.1 }}
                          className="h-full bg-gradient-premium rounded-full shadow-[0_0_10px_rgba(var(--primary-rgb),0.3)]"
                        />
                      </div>
                      <span className="w-12 text-right font-bold font-mono text-white">{d.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Engagement Rate Breakdown */}
              <div className="p-5 rounded-3xl glass-panel border border-[var(--card-border)] space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">Engagement Breakdown</h3>
                
                <div className="space-y-4 pt-2 text-xs">
                  {[
                    { type: 'Likes / Reactions', rate: '68%', color: 'bg-[var(--primary)]' },
                    { type: 'Real-Time Chats', rate: '74%', color: 'bg-[var(--accent)]' },
                    { type: 'Stories Responses', rate: '42%', color: 'bg-[var(--secondary)]' },
                    { type: 'Video Calls', rate: '12%', color: 'bg-yellow-400' }
                  ].map((eng, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between font-medium">
                        <span className="text-zinc-300">{eng.type}</span>
                        <span className="font-bold text-white font-mono">{eng.rate}</span>
                      </div>
                      <div className="h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                        <div className={`h-full ${eng.color} rounded-full`} style={{ width: eng.rate }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
