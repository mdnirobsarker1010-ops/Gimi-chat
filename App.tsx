
import React, { useState, useEffect, useMemo } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import Auth from './components/Auth';
import Profile from './components/Profile';
import CallingUI from './components/CallingUI';
import { Chat, User, Message } from './types';
import { CURRENT_USER, MOCK_CHATS } from './constants';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark' || 
      (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });
  const [chats, setChats] = useState<Chat[]>(MOCK_CHATS);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [activeCall, setActiveCall] = useState<{ type: 'audio' | 'video', user: User } | null>(null);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const activeChat = useMemo(() => 
    chats.find(c => c.id === activeChatId), 
    [chats, activeChatId]
  );

  const sendMessage = (text: string) => {
    if (!activeChatId) return;
    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: 'me',
      text,
      timestamp: Date.now(),
      status: 'sent',
      type: 'text'
    };
    
    setChats(prev => prev.map(chat => {
      if (chat.id === activeChatId) {
        return {
          ...chat,
          messages: [...chat.messages, newMessage],
          lastMessage: newMessage
        };
      }
      return chat;
    }));
  };

  const startCall = (user: User, type: 'audio' | 'video') => {
    setActiveCall({ type, user });
  };

  if (!isAuthenticated) {
    return <Auth onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <HashRouter>
      <div className="flex h-screen w-full overflow-hidden bg-white dark:bg-slate-900 transition-colors duration-300">
        {/* Sidebar */}
        <div className={`${activeChatId ? 'hidden md:flex' : 'flex'} w-full md:w-80 lg:w-96 flex-shrink-0 border-r dark:border-slate-800`}>
          <Sidebar 
            chats={chats} 
            activeChatId={activeChatId} 
            onSelectChat={setActiveChatId}
            onOpenProfile={() => setIsProfileOpen(true)}
            toggleDarkMode={() => setIsDarkMode(!isDarkMode)}
            isDarkMode={isDarkMode}
          />
        </div>

        {/* Chat Content */}
        <div className={`${!activeChatId ? 'hidden md:flex' : 'flex'} flex-1 flex-col overflow-hidden relative`}>
          {activeChat ? (
            <ChatWindow 
              chat={activeChat} 
              onBack={() => setActiveChatId(null)} 
              onSendMessage={sendMessage}
              onCall={(type) => startCall(activeChat.participants.find(p => p.id !== 'me')!, type)}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 p-8 text-center bg-slate-50 dark:bg-slate-900/50">
              <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-4">
                <i className="fa-solid fa-comments text-3xl text-blue-500"></i>
              </div>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-2">Select a chat to start messaging</h2>
              <p className="max-w-xs">Chat with friends, family, or use the Gemini AI features to summarize your conversations.</p>
            </div>
          )}
        </div>

        {/* Modals */}
        {isProfileOpen && (
          <Profile user={CURRENT_USER} onClose={() => setIsProfileOpen(false)} />
        )}

        {activeCall && (
          <CallingUI 
            type={activeCall.type} 
            user={activeCall.user} 
            onEnd={() => setActiveCall(null)} 
          />
        )}
      </div>
    </HashRouter>
  );
};

export default App;
