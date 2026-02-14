
import React, { useState, useEffect } from 'react';
import { User } from '../types';

interface CallingUIProps {
  type: 'audio' | 'video';
  user: User;
  onEnd: () => void;
}

const CallingUI: React.FC<CallingUIProps> = ({ type, user, onEnd }) => {
  const [seconds, setSeconds] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(type === 'audio');

  useEffect(() => {
    const timer = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-between py-12 px-6">
      {/* Background for video */}
      {type === 'video' && !isVideoOff ? (
        <div className="absolute inset-0 overflow-hidden">
          <img src={user.avatar} className="w-full h-full object-cover blur-md opacity-30 scale-110" alt="Background" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/60"></div>
        </div>
      ) : null}

      <div className="relative z-10 flex flex-col items-center text-center mt-10">
        <div className="mb-6 relative">
          <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white/20 shadow-2xl animate-pulse">
            <img src={user.avatar} className="w-full h-full object-cover" alt={user.name} />
          </div>
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow-lg">
            On Call
          </div>
        </div>
        <h2 className="text-3xl font-bold text-white mb-2">{user.name}</h2>
        <div className="text-blue-400 font-mono text-lg">{formatTime(seconds)}</div>
      </div>

      {type === 'video' && !isVideoOff && (
        <div className="absolute bottom-32 right-6 w-32 h-48 bg-slate-800 rounded-2xl border-2 border-white/20 shadow-2xl overflow-hidden z-20 group">
          <img src="https://picsum.photos/seed/alex/200" className="w-full h-full object-cover" alt="Me" />
          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors"></div>
        </div>
      )}

      <div className="relative z-10 flex items-center gap-6 mb-10">
        <button 
          onClick={() => setIsMuted(!isMuted)}
          className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${isMuted ? 'bg-white text-slate-900' : 'bg-white/10 text-white hover:bg-white/20'}`}
        >
          <i className={`fa-solid ${isMuted ? 'fa-microphone-slash' : 'fa-microphone'} text-xl`}></i>
        </button>
        
        <button 
          onClick={onEnd}
          className="w-20 h-20 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center transition-all active:scale-90 shadow-2xl shadow-red-500/40"
        >
          <i className="fa-solid fa-phone-slash text-2xl"></i>
        </button>

        {type === 'video' ? (
          <button 
            onClick={() => setIsVideoOff(!isVideoOff)}
            className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${isVideoOff ? 'bg-white text-slate-900' : 'bg-white/10 text-white hover:bg-white/20'}`}
          >
            <i className={`fa-solid ${isVideoOff ? 'fa-video-slash' : 'fa-video'} text-xl`}></i>
          </button>
        ) : (
          <button className="w-16 h-16 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-all">
            <i className="fa-solid fa-volume-high text-xl"></i>
          </button>
        )}
      </div>
    </div>
  );
};

export default CallingUI;
