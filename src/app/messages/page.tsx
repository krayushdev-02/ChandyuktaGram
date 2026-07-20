'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Phone, Video, Send, Mic, Paperclip, MoreVertical, Archive, 
  Pin, Volume2, Smile, ArrowLeft, Trash2, CheckCheck, Sparkles, Languages, HelpCircle
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useStore } from '@/store/useStore';

export default function MessagesPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { currentUser, setActiveCall, setCallStatus } = useStore();

  const [chats, setChats] = useState<any[]>([]);
  const [selectedChat, setSelectedChat] = useState<any | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTypingSim, setIsTypingSim] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'archived'>('all');
  
  // Attachments Simulation
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [attachmentType, setAttachmentType] = useState<'image' | 'document' | 'voice'>('image');
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);

  // Message reply states
  const [replyMessage, setReplyMessage] = useState<any | null>(null);

  // AI Smart suggestions
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [showTranslationMenu, setShowTranslationMenu] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchChats();
  }, []);

  useEffect(() => {
    // Monitor query string for specific chat
    const chatId = searchParams.get('chatId');
    if (chatId && chats.length > 0) {
      const active = chats.find(c => c.id === chatId);
      if (active) handleSelectChat(active);
    }
  }, [searchParams, chats]);

  useEffect(() => {
    if (selectedChat) {
      fetchMessages(selectedChat.id);
      generateSmartReplies();
    }
    // Set up postgres channel listener for new messages
    const channel = supabase.channel(`messages:${selectedChat?.id || 'global'}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload: any) => {
        if (payload.new.chat_id === selectedChat?.id) {
          setMessages(prev => [...prev, payload.new]);
          scrollToBottom();
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedChat]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const fetchChats = async () => {
    const { data: memberOf } = await supabase
      .from('chat_members')
      .select('*')
      .eq('profile_id', currentUser?.id || 'usr-1');

    if (memberOf && memberOf.length > 0) {
      const chatIds = memberOf.map((m: any) => m.chat_id);
      const { data: chatList } = await supabase
        .from('chats')
        .select('*')
        .in('id', chatIds);

      // Map profiles for direct chats
      const finalChats = await Promise.all((chatList || []).map(async (c: any) => {
        const memberInfo = memberOf.find((m: any) => m.chat_id === c.id);
        
        if (!c.is_group) {
          // Get other member details
          const { data: otherMember } = await supabase
            .from('chat_members')
            .select('*')
            .eq('chat_id', c.id)
            .neq('profile_id', currentUser?.id || 'usr-1')
            .single();

          if (otherMember) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', otherMember.profile_id)
              .single();
            return { ...c, profile, memberInfo };
          }
        }
        return { ...c, name: c.name || 'Group Chat', memberInfo };
      }));

      setChats(finalChats);
      // Auto select first chat if query parameters is empty
      if (!searchParams.get('chatId') && finalChats.length > 0) {
        handleSelectChat(finalChats[0]);
      }
    }
  };

  const fetchMessages = async (chatId: string) => {
    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('chat_id', chatId)
      .order('created_at', { ascending: true });
    setMessages(data || []);
    scrollToBottom();
  };

  const handleSelectChat = (chat: any) => {
    setSelectedChat(chat);
    setReplyMessage(null);
    setInputText('');
  };

  // AI Smart Replies Simulator
  const generateSmartReplies = () => {
    const suggestions = [
      "Let's schedule a call! 📞",
      "That layout is perfect. I love it! ✨",
      "Send me the files, I will test them now."
    ];
    setAiSuggestions(suggestions);
  };

  // Sending Messages
  const handleSendMessage = async (textToSend?: string) => {
    const content = textToSend || inputText;
    if (!content && !attachmentUrl) return;
    if (!currentUser || !selectedChat) return;

    const payload: any = {
      chat_id: selectedChat.id,
      sender_id: currentUser.id,
      content: content || null,
      message_type: attachmentUrl ? attachmentType : 'text',
      media_url: attachmentUrl || null,
      reply_to_id: replyMessage?.id || null
    };

    const { error } = await supabase.from('messages').insert(payload);
    if (!error) {
      setInputText('');
      setAttachmentUrl('');
      setReplyMessage(null);
      fetchMessages(selectedChat.id);
      
      // Simulate recipient typing a reply
      simulateRecipientTyping();
    }
  };

  const simulateRecipientTyping = () => {
    setIsTypingSim(true);
    setTimeout(async () => {
      setIsTypingSim(false);
      // Insert reply message
      await supabase.from('messages').insert({
        chat_id: selectedChat.id,
        sender_id: selectedChat.profile?.id || 'usr-2',
        content: `Got it! Running the tests on Next.js 15 right now. 💻🚀`,
        message_type: 'text'
      });
      fetchMessages(selectedChat.id);
    }, 3500);
  };

  // Simulated WebRTC Calls Triggers
  const startCall = (isVideo = false) => {
    if (!selectedChat) return;
    const callId = `call-${Date.now()}`;
    
    // Set active call states
    setActiveCall({
      id: callId,
      chatId: selectedChat.id,
      hostId: currentUser?.id || 'usr-1',
      hostName: selectedChat.profile?.full_name || selectedChat.name,
      status: 'initiated',
      isVideo
    });
    setCallStatus('ringing_out');

    router.push(`/calls/${callId}?video=${isVideo}`);
  };

  // Translate Message Simulated
  const handleTranslateMessage = (msgId: string, language: string) => {
    setMessages(prev => prev.map(m => {
      if (m.id === msgId) {
        const trans = language === 'ja' 
          ? '了解しました！Next.js15でテストを実行しています。🇯🇵💻'
          : 'Compris! Exécution des tests sur Next.js 15 en ce moment. 🇫🇷💻';
        return { ...m, content: `${m.content} (Translated: ${trans})` };
      }
      return m;
    }));
    setShowTranslationMenu(null);
  };

  const handleDeleteMessage = async (msgId: string) => {
    await supabase.from('messages').delete().eq('id', msgId);
    setMessages(prev => prev.filter(m => m.id !== msgId));
  };

  const addReactionToMessage = async (msgId: string, emoji: string) => {
    setMessages(prev => prev.map(m => {
      if (m.id === msgId) {
        return { ...m, reactions: { ...m.reactions, [currentUser?.id || 'usr-1']: emoji } };
      }
      return m;
    }));
  };

  const handlePinChat = async (chat: any) => {
    const isPinned = !chat.memberInfo.pinned;
    await supabase
      .from('chat_members')
      .update({ pinned: isPinned })
      .eq('chat_id', chat.id)
      .eq('profile_id', currentUser?.id);
    fetchChats();
  };

  return (
    <div className="flex-1 flex overflow-hidden bg-[#0A0A0A] h-screen">
      
      {/* 1. Left Chat Panel list */}
      <div className={`w-full md:w-80 border-r border-[var(--card-border)] bg-[var(--card)]/30 flex flex-col ${
        selectedChat ? 'hidden md:flex' : 'flex'
      }`}>
        <div className="p-4 border-b border-[var(--card-border)]">
          <h2 className="text-lg font-bold text-white font-mono mb-3">Chats Messenger</h2>
          <div className="relative">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--foreground-secondary)]" />
            <input 
              type="text" 
              placeholder="Search chat or user..."
              className="w-full pl-9 pr-4 py-2 rounded-xl text-xs glass-input"
            />
          </div>
        </div>

        {/* Channels scrollbar */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {chats.map((chat) => {
            const isSelected = selectedChat?.id === chat.id;
            const profile = chat.profile || {};
            const lastMsg = messages.filter(m => m.chat_id === chat.id).slice(-1)[0];

            return (
              <div 
                key={chat.id}
                onClick={() => handleSelectChat(chat)}
                className={`p-3 rounded-2xl flex items-center justify-between gap-3 cursor-pointer transition-all hover:bg-[var(--foreground)]/5 ${
                  isSelected ? 'bg-[var(--primary)]/10 border border-[var(--primary)]/20' : 'border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative shrink-0">
                    <img 
                      src={profile.avatar_url || 'https://api.dicebear.com/7.x/bottts/svg?seed=GroupChat'} 
                      alt="avatar" 
                      className="w-10 h-10 rounded-xl object-cover"
                    />
                    {!chat.is_group && (
                      <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-[var(--card)]" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <p className="text-xs font-bold text-white truncate leading-tight">
                        {chat.is_group ? chat.name : profile.full_name}
                      </p>
                      {chat.memberInfo?.pinned && <Pin size={10} className="text-[var(--primary)] rotate-45" />}
                    </div>
                    <p className="text-[10px] text-[var(--foreground-secondary)] truncate mt-1">
                      {lastMsg ? lastMsg.content : 'No messages yet.'}
                    </p>
                  </div>
                </div>

                {/* Right metadata and options */}
                <div className="flex flex-col items-end gap-1.5">
                  <span className="text-[8px] text-[var(--foreground-secondary)] font-mono">12:30 PM</span>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePinChat(chat);
                    }}
                    className="p-1 rounded-lg text-zinc-500 hover:text-[var(--primary)]"
                  >
                    <Pin size={10} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Right Workspace Chat Area */}
      <div className={`flex-1 flex flex-col justify-between ${
        !selectedChat ? 'hidden md:flex items-center justify-center text-[var(--foreground-secondary)] text-sm font-mono' : 'flex'
      }`}>
        {selectedChat ? (
          <>
            {/* Active Header bar */}
            <div className="p-4 border-b border-[var(--card-border)] bg-[var(--card)]/40 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setSelectedChat(null)}
                  className="md:hidden p-1 rounded-lg hover:bg-[var(--foreground)]/5"
                >
                  <ArrowLeft size={16} />
                </button>
                <img 
                  src={selectedChat.profile?.avatar_url || 'https://api.dicebear.com/7.x/bottts/svg?seed=Group'} 
                  alt="avatar" 
                  className="w-9 h-9 rounded-xl object-cover"
                />
                <div>
                  <p className="text-xs font-bold text-white leading-tight">
                    {selectedChat.is_group ? selectedChat.name : selectedChat.profile?.full_name}
                  </p>
                  <p className="text-[9px] text-green-400 mt-0.5 animate-pulse">Online • Active in chat</p>
                </div>
              </div>

              {/* Call signaling triggers */}
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => startCall(false)}
                  className="p-2.5 rounded-xl border border-[var(--card-border)] text-[var(--foreground-secondary)] hover:text-white cursor-pointer active:scale-95 transition-all"
                  title="Audio Call"
                >
                  <Phone size={14} />
                </button>
                <button 
                  onClick={() => startCall(true)}
                  className="p-2.5 rounded-xl border border-[var(--card-border)] text-[var(--foreground-secondary)] hover:text-white cursor-pointer active:scale-95 transition-all"
                  title="Video Call"
                >
                  <Video size={14} />
                </button>
                <button className="p-2.5 rounded-xl border border-[var(--card-border)] text-[var(--foreground-secondary)] hover:text-white cursor-pointer active:scale-95 transition-all">
                  <MoreVertical size={14} />
                </button>
              </div>
            </div>

            {/* Messages area list */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => {
                const isOwn = msg.sender_id === currentUser?.id;
                const reactionsList = Object.entries(msg.reactions || {});

                return (
                  <div 
                    key={msg.id}
                    className={`flex gap-3 group relative ${
                      isOwn ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {!isOwn && (
                      <img 
                        src={selectedChat.profile?.avatar_url} 
                        alt="avatar" 
                        className="w-6 h-6 rounded-lg object-cover self-end mb-1 shrink-0"
                      />
                    )}

                    <div className="max-w-[70%] space-y-1">
                      {/* Reply Reference display */}
                      {msg.reply_to_id && (
                        <div className="p-2 rounded-t-xl bg-white/5 border-l-2 border-[var(--primary)] text-[10px] text-[var(--foreground-secondary)] pr-3 select-none">
                          Replying to message...
                        </div>
                      )}

                      <div className={`p-3.5 rounded-2xl relative ${
                        isOwn 
                          ? 'bg-[var(--primary)] text-white rounded-tr-none' 
                          : 'bg-[var(--foreground)]/5 border border-[var(--card-border)] text-[var(--foreground)] rounded-tl-none'
                      }`}>
                        
                        {/* Attachments rendering */}
                        {msg.message_type === 'image' && msg.media_url && (
                          <div className="rounded-lg overflow-hidden border border-black/10 mb-2 max-w-xs">
                            <img src={msg.media_url} alt="attachment" className="w-full object-cover max-h-48" />
                          </div>
                        )}
                        {msg.message_type === 'voice' && (
                          <div className="flex items-center gap-2 bg-black/20 p-2 rounded-xl text-xs mb-2">
                            <Mic size={14} className="text-red-400" />
                            <span>Voice Note (0:12)</span>
                            <Volume2 size={12} className="ml-auto" />
                          </div>
                        )}

                        <p className="text-xs leading-relaxed font-light">{msg.content}</p>

                        {/* Interactive floating reaction reactions picker bubble list */}
                        {reactionsList.length > 0 && (
                          <div className="absolute -bottom-2 right-2 bg-zinc-900 border border-white/5 rounded-full px-1.5 py-0.5 text-[8px] flex gap-0.5">
                            {reactionsList.map(([uid, rEmoji]: any) => (
                              <span key={uid}>{rEmoji}</span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Msg bottom attributes */}
                      <div className={`flex items-center gap-1.5 text-[8px] text-[var(--foreground-secondary)] ${
                        isOwn ? 'justify-end' : 'justify-start'
                      }`}>
                        <span className="font-mono">{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        {isOwn && <CheckCheck size={10} className="text-[var(--accent)]" />}
                      </div>
                    </div>

                    {/* Message hover actions toolbar (Reply, React, Translate, Delete) */}
                    <div className={`absolute top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 z-30 ${
                      isOwn ? 'right-[75%] flex-row-reverse' : 'left-[75%]'
                    }`}>
                      <button 
                        onClick={() => setReplyMessage(msg)}
                        className="p-1 rounded-md bg-zinc-900 border border-white/5 text-zinc-400 hover:text-white text-[9px] font-semibold"
                      >
                        Reply
                      </button>
                      <button 
                        onClick={() => addReactionToMessage(msg.id, '🔥')}
                        className="p-1 rounded-md bg-zinc-900 border border-white/5 text-[10px]"
                      >
                        🔥
                      </button>
                      <button 
                        onClick={() => setShowTranslationMenu(showTranslationMenu === msg.id ? null : msg.id)}
                        className="p-1 rounded-md bg-zinc-900 border border-white/5 text-zinc-400 hover:text-white"
                        title="Translate"
                      >
                        <Languages size={10} />
                      </button>
                      {isOwn && (
                        <button 
                          onClick={() => handleDeleteMessage(msg.id)}
                          className="p-1 rounded-md bg-zinc-900 border border-white/5 text-[var(--danger)] hover:bg-[var(--danger)]/10"
                        >
                          <Trash2 size={10} />
                        </button>
                      )}

                      {/* Translating select dropdown */}
                      {showTranslationMenu === msg.id && (
                        <div className="absolute top-8 left-0 p-1.5 rounded-xl bg-zinc-900 border border-white/5 flex flex-col gap-1 z-50 text-[10px] w-24">
                          <button onClick={() => handleTranslateMessage(msg.id, 'ja')} className="p-1 rounded hover:bg-white/5 text-left">Japanese 🇯🇵</button>
                          <button onClick={() => handleTranslateMessage(msg.id, 'fr')} className="p-1 rounded hover:bg-white/5 text-left">French 🇫🇷</button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Simulated typing indicator */}
              {isTypingSim && (
                <div className="flex gap-3 items-center">
                  <img src={selectedChat.profile?.avatar_url} alt="typing" className="w-6 h-6 rounded-lg object-cover" />
                  <div className="p-3 rounded-2xl bg-[var(--foreground)]/5 border border-[var(--card-border)] text-xs text-[var(--foreground-secondary)] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-[var(--foreground-secondary)] rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                    <span className="w-1.5 h-1.5 bg-[var(--foreground-secondary)] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    <span className="w-1.5 h-1.5 bg-[var(--foreground-secondary)] rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Footer Area */}
            <div className="p-4 border-t border-[var(--card-border)] bg-[var(--card)]/40 space-y-3">
              
              {/* 1. AI Smart suggestions pills row */}
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--primary)] shrink-0 self-center flex items-center gap-1">
                  <Sparkles size={10} /> Smart suggestions:
                </span>
                {aiSuggestions.map((sug, i) => (
                  <button 
                    key={i}
                    onClick={() => handleSendMessage(sug)}
                    className="py-1 px-3 rounded-full bg-[var(--primary)]/5 border border-[var(--primary)]/20 text-[10px] text-zinc-300 hover:bg-[var(--primary)]/15 active:scale-95 transition-all whitespace-nowrap cursor-pointer"
                  >
                    {sug}
                  </button>
                ))}
              </div>

              {/* Reply active warning header */}
              {replyMessage && (
                <div className="p-2 rounded-xl bg-[var(--primary)]/5 border border-[var(--primary)]/20 text-xs flex justify-between items-center pr-3">
                  <span>Replying to: <span className="italic">"{replyMessage.content}"</span></span>
                  <button onClick={() => setReplyMessage(null)} className="text-[10px] hover:underline">Cancel</button>
                </div>
              )}

              {/* 2. Attachment helper menu */}
              {showAttachmentMenu && (
                <div className="p-3 rounded-2xl bg-zinc-900 border border-white/5 grid grid-cols-2 gap-2 text-xs w-64">
                  <input 
                    type="text" 
                    placeholder="Attachment Image URL" 
                    value={attachmentUrl}
                    onChange={(e) => {
                      setAttachmentUrl(e.target.value);
                      setAttachmentType('image');
                    }}
                    className="col-span-2 p-1.5 rounded bg-black border border-white/10 text-white text-[10px]"
                  />
                  <button 
                    onClick={() => {
                      setAttachmentUrl('voice_note_note.mp3');
                      setAttachmentType('voice');
                      setShowAttachmentMenu(false);
                    }}
                    className="p-1.5 rounded hover:bg-white/5 border border-white/10"
                  >
                    🎙️ Voice Note
                  </button>
                  <button 
                    onClick={() => setShowAttachmentMenu(false)}
                    className="p-1.5 rounded hover:bg-white/5 border border-white/10"
                  >
                    📁 Document
                  </button>
                </div>
              )}

              {/* Form composer input */}
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setShowAttachmentMenu(!showAttachmentMenu)}
                  className="p-2 rounded-xl hover:bg-[var(--foreground)]/5 text-[var(--foreground-secondary)] cursor-pointer"
                >
                  <Paperclip size={16} />
                </button>

                <textarea
                  placeholder="Type a premium message..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  className="flex-1 bg-transparent border-0 text-xs focus:ring-0 resize-none h-9 py-2 placeholder:text-[var(--foreground-secondary)]"
                />

                <button className="p-2 rounded-xl hover:bg-[var(--foreground)]/5 text-[var(--foreground-secondary)] cursor-pointer">
                  <Smile size={16} />
                </button>

                <button 
                  onClick={() => handleSendMessage()}
                  className="p-2 rounded-xl bg-[var(--primary)] text-white hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                >
                  <Send size={14} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center gap-4 text-center h-full">
            <div className="w-12 h-12 rounded-full bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)]">
              <Sparkles size={20} />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">Welcome to Chandyukta Messenger</h3>
              <p className="text-xs text-[var(--foreground-secondary)] max-w-xs mt-1">Select a direct message channel or group to start chatting with your creative team.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
