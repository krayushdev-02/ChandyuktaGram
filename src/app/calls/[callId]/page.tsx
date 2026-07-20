'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  Mic, MicOff, Video, VideoOff, ScreenShare, PhoneOff, 
  Settings, Award, Volume2, Camera, ShieldAlert, MonitorUp
} from 'lucide-react';
import { useStore } from '@/store/useStore';

export default function CallPage({ params }: { params: Promise<{ callId: string }> }) {
  const { callId } = React.use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { activeCall, setActiveCall, setCallStatus } = useStore();

  const [micActive, setMicActive] = useState(true);
  const [videoActive, setVideoActive] = useState(searchParams.get('video') === 'true');
  const [screenShared, setScreenShared] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [noiseSuppression, setNoiseSuppression] = useState(true);

  useEffect(() => {
    // Start count up timer for call duration
    const interval = setInterval(() => {
      setSeconds(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleHangUp = () => {
    setCallStatus('ended');
    setTimeout(() => {
      setActiveCall(null);
      setCallStatus('idle');
      router.push('/messages');
    }, 800);
  };

  return (
    <div className="flex-1 bg-[#050505] flex flex-col relative overflow-hidden h-screen text-white select-none">
      
      {/* 1. Remote Fullscreen Video Stream Container (Simulated Peer Webcam feed) */}
      <div className="absolute inset-0 z-0 bg-zinc-950">
        {videoActive ? (
          <img 
            src="https://images.unsplash.com/photo-1547082299-de196ea013d6?w=1000" 
            alt="peer connection feed" 
            className="w-full h-full object-cover opacity-80"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-4 bg-zinc-950">
            <div className="w-20 h-20 rounded-full bg-[var(--primary)]/10 flex items-center justify-center border border-[var(--primary)]/30">
              <Camera size={36} className="text-[var(--primary)]" />
            </div>
            <p className="text-sm font-semibold text-zinc-400 font-mono">Peer camera feed stopped</p>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/60" />
      </div>

      {/* 2. Floating Local Picture-in-Picture Webcam Stream Card */}
      <motion.div 
        drag
        dragConstraints={{ left: 10, right: 300, top: 10, bottom: 500 }}
        className="absolute top-16 right-4 w-32 h-48 rounded-2xl overflow-hidden glass-panel border border-white/20 z-20 shadow-2xl bg-black cursor-grab active:cursor-grabbing"
      >
        {videoActive ? (
          <video 
            src="https://assets.mixkit.co/videos/preview/mixkit-software-developer-working-on-his-computer-38392-large.mp4"
            className="w-full h-full object-cover"
            autoPlay 
            muted 
            loop 
            playsInline
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-zinc-900">
            <VideoOff size={16} className="text-zinc-600" />
          </div>
        )}
        <span className="absolute bottom-2 left-2 text-[8px] bg-black/60 px-1.5 py-0.5 rounded text-white font-mono">Local Stream</span>
      </motion.div>

      {/* Header Info Overlay */}
      <div className="relative z-10 p-6 flex justify-between items-center bg-gradient-to-b from-black/80 to-transparent">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold tracking-wide font-mono text-white">{activeCall?.hostName || 'Alex Rivera'}</h2>
            <span className="text-[9px] bg-green-500/25 border border-green-500/40 text-green-400 px-1.5 py-0.5 rounded-full font-mono font-bold animate-pulse">HD Streaming</span>
          </div>
          <p className="text-xs text-zinc-400 mt-1 font-mono">Secure WebRTC Session • {callId}</p>
        </div>

        {/* Quality status indicators */}
        <div className="flex items-center gap-4 text-xs font-mono">
          <div>
            <span className="text-[10px] text-zinc-400">DURATION</span>
            <p className="text-sm font-bold text-[var(--accent)] mt-0.5">{formatDuration(seconds)}</p>
          </div>
          <div className="h-6 w-[1px] bg-white/10" />
          <div>
            <span className="text-[10px] text-zinc-400">LATENCY</span>
            <p className="text-sm font-bold text-green-400 mt-0.5">14ms</p>
          </div>
        </div>
      </div>

      {/* 3. Call Toolbar Control Center */}
      <div className="relative z-10 mt-auto p-8 flex flex-col items-center gap-5 bg-gradient-to-t from-black/90 to-transparent">
        
        {/* Advanced Filters */}
        <div className="flex gap-3 text-xs">
          <button 
            onClick={() => setNoiseSuppression(!noiseSuppression)}
            className={`py-1.5 px-4 rounded-full border transition-all cursor-pointer font-semibold ${
              noiseSuppression 
                ? 'bg-[var(--accent)]/15 border-[var(--accent)]/40 text-[var(--accent)] shadow-md shadow-[var(--accent)]/10' 
                : 'bg-white/5 border-white/10 text-zinc-400 hover:text-white'
            }`}
          >
            🔊 AI Noise Suppression: {noiseSuppression ? 'ON' : 'OFF'}
          </button>
          
          {screenShared && (
            <span className="py-1.5 px-4 rounded-full bg-[var(--primary)]/15 border border-[var(--primary)]/40 text-[var(--primary)] font-semibold flex items-center gap-1.5">
              <MonitorUp size={12} /> Presenting screen...
            </span>
          )}
        </div>

        {/* Core controls row */}
        <div className="flex items-center gap-4">
          {/* Mute Mic */}
          <button 
            onClick={() => setMicActive(!micActive)}
            className={`p-3 rounded-2xl border transition-all cursor-pointer active:scale-90 ${
              micActive 
                ? 'bg-zinc-900 border-white/10 text-white hover:bg-zinc-800' 
                : 'bg-[var(--danger)]/25 border-[var(--danger)]/50 text-[var(--danger)]'
            }`}
          >
            {micActive ? <Mic size={18} /> : <MicOff size={18} />}
          </button>

          {/* Stop Video */}
          <button 
            onClick={() => setVideoActive(!videoActive)}
            className={`p-3 rounded-2xl border transition-all cursor-pointer active:scale-90 ${
              videoActive 
                ? 'bg-zinc-900 border-white/10 text-white hover:bg-zinc-800' 
                : 'bg-[var(--danger)]/25 border-[var(--danger)]/50 text-[var(--danger)]'
            }`}
          >
            {videoActive ? <Video size={18} /> : <VideoOff size={18} />}
          </button>

          {/* Screen Share */}
          <button 
            onClick={() => setScreenShared(!screenShared)}
            className={`p-3 rounded-2xl border transition-all cursor-pointer active:scale-90 ${
              screenShared 
                ? 'bg-[var(--primary)] border-[var(--primary)]/30 text-white hover:brightness-110' 
                : 'bg-zinc-900 border-white/10 text-white hover:bg-zinc-800'
            }`}
          >
            <ScreenShare size={18} />
          </button>

          {/* Hang Up Phone */}
          <button 
            onClick={handleHangUp}
            className="p-4 rounded-2xl bg-[var(--danger)] text-white hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-[var(--danger)]/20 cursor-pointer"
            title="Hang Up"
          >
            <PhoneOff size={22} />
          </button>

          {/* Settings */}
          <button className="p-3 rounded-2xl bg-zinc-900 border border-white/10 text-white hover:bg-zinc-800 transition-all cursor-pointer">
            <Settings size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
