
import React, { useState } from 'react';
import { Chat, User } from '../types';

interface SidebarProps {
  chats: Chat[];
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onOpenProfile: () => void;
  toggleDarkMode: () => void;
  isDarkMode: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  chats, 
  activeChatId, 
  onSelectChat, 
  onOpenProfile, 
  toggleDarkMode, 
  isDarkMode 
}) => {
  const [search, setSearch] = useState('');

  const filteredChats = chats.filter(chat => {
    const otherParticipant = chat.participants.find(p => p.id !== 'me');
    return otherParticipant?.name.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="flex flex-col h-full w-full bg-white dark:bg-slate-900">
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={onOpenProfile}>
          <div className="relative">
            <img src="https://picsum.photos/seed/alex/200" className="w-10 h-10 rounded-full object-cover border-2 border-transparent hover:border-blue-500 transition-all" alt="Profile" />
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-slate-900 rounded-full"></div>
          </div>
          <h1 className="font-bold text-slate-800 dark:text-white hidden lg:block">Chats</h1>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={toggleDarkMode}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
          >
            <i className={`fa-solid ${isDarkMode ? 'fa-sun' : 'fa-moon'}`}></i>
          </button>
          <button className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500">
            <i className="fa-solid fa-ellipsis-vertical"></i>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="px-4 pb-4">
        <div className="relative">
          <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
          <input 
            type="text" 
            placeholder="Search messages or people" 
            className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-sm border-none focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto">
        {filteredChats.map(chat => {
          const otherParticipant = chat.participants.find(p => p.id !== 'me')!;
          const lastMsg = chat.messages[chat.messages.length - 1];
          const time = lastMsg ? new Date(lastMsg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';

          return (
            <div 
              key={chat.id}
              onClick={() => onSelectChat(chat.id)}
              className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-all hover:bg-slate-50 dark:hover:bg-slate-800/50 ${activeChatId === chat.id ? 'bg-blue-50/50 dark:bg-blue-900/20 border-r-4 border-blue-500' : ''}`}
            >
              <div className="relative flex-shrink-0">
                <img src={otherParticipant.avatar} className="w-12 h-12 rounded-full object-cover" alt={otherParticipant.name} />
                {otherParticipant.status === 'online' && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-slate-900 rounded-full"></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-baseline mb-0.5">
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100 truncate">{otherParticipant.name}</h3>
                  <span className="text-xs text-slate-400">{time}</span>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-sm text-slate-500 dark:text-slate-400 truncate pr-2">
                    {lastMsg?.senderId === 'me' ? 'You: ' : ''}{lastMsg?.text}
                  </p>
                  {chat.unreadCount > 0 && (
                    <span className="flex-shrink-0 bg-blue-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                      {chat.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Sidebar;
