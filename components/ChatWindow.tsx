
import React, { useState, useRef, useEffect } from 'react';
import { Chat, Message } from '../types';
import { summarizeChat, getSmartReplies } from '../services/geminiService';

interface ChatWindowProps {
  chat: Chat;
  onBack: () => void;
  onSendMessage: (text: string) => void;
  onCall: (type: 'audio' | 'video') => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ chat, onBack, onSendMessage, onCall }) => {
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [smartReplies, setSmartReplies] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const otherUser = chat.participants.find(p => p.id !== 'me')!;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
    // Auto-generate smart replies when new message arrives
    const lastMsg = chat.messages[chat.messages.length - 1];
    if (lastMsg && lastMsg.senderId !== 'me') {
       fetchSmartReplies();
    }
  }, [chat.messages]);

  const fetchSmartReplies = async () => {
    const replies = await getSmartReplies(chat.messages);
    setSmartReplies(replies);
  };

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSendMessage(inputText);
    setInputText('');
    setSmartReplies([]);
  };

  const handleSummarize = async () => {
    setIsSummarizing(true);
    const result = await summarizeChat(chat.messages);
    setSummary(result);
    setIsSummarizing(false);
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#f0f2f5] dark:bg-slate-900 relative">
      {/* Header */}
      <header className="px-4 py-3 flex items-center justify-between bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b dark:border-slate-800 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="md:hidden p-2 -ml-2 text-slate-500 hover:text-slate-800 dark:hover:text-white">
            <i className="fa-solid fa-arrow-left text-lg"></i>
          </button>
          <div className="relative">
            <img src={otherUser.avatar} className="w-10 h-10 rounded-full" alt={otherUser.name} />
            {otherUser.status === 'online' && (
              <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white dark:border-slate-900 rounded-full"></div>
            )}
          </div>
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white leading-none">{otherUser.name}</h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {isTyping ? 'typing...' : otherUser.status}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400">
          <button onClick={() => onCall('video')} className="hover:text-blue-500 transition-colors"><i className="fa-solid fa-video"></i></button>
          <button onClick={() => onCall('audio')} className="hover:text-blue-500 transition-colors"><i className="fa-solid fa-phone"></i></button>
          <button onClick={handleSummarize} title="AI Summary" className="hover:text-purple-500 transition-colors">
            {isSummarizing ? <i className="fa-solid fa-circle-notch fa-spin"></i> : <i className="fa-solid fa-wand-magic-sparkles"></i>}
          </button>
          <button className="hover:text-slate-800 dark:hover:text-white"><i className="fa-solid fa-ellipsis-vertical"></i></button>
        </div>
      </header>

      {/* Summary Banner */}
      {summary && (
        <div className="m-4 p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800 rounded-2xl relative shadow-sm animate-in fade-in slide-in-from-top duration-300">
          <button onClick={() => setSummary(null)} className="absolute top-2 right-2 text-purple-400 hover:text-purple-600">
            <i className="fa-solid fa-xmark"></i>
          </button>
          <div className="flex items-center gap-2 mb-2">
            <i className="fa-solid fa-sparkles text-purple-500 text-sm"></i>
            <span className="text-xs font-bold uppercase tracking-wider text-purple-500">Gemini AI Summary</span>
          </div>
          <p className="text-sm text-purple-900 dark:text-purple-100 whitespace-pre-line leading-relaxed">
            {summary}
          </p>
        </div>
      )}

      {/* Message List */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {chat.messages.map((msg, idx) => {
          const isMe = msg.senderId === 'me';
          const showTail = idx === 0 || chat.messages[idx - 1].senderId !== msg.senderId;
          
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] lg:max-w-[60%] relative group ${isMe ? 'items-end' : 'items-start'}`}>
                <div className={`px-4 py-2 rounded-2xl shadow-sm text-sm relative 
                  ${isMe 
                    ? 'bg-blue-600 text-white rounded-tr-none' 
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-none'
                  }`}
                >
                  <p className="leading-relaxed">{msg.text}</p>
                  <div className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${isMe ? 'text-blue-100' : 'text-slate-400'}`}>
                    <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    {isMe && (
                      <i className={`fa-solid fa-check-double ${msg.status === 'read' ? 'text-cyan-300' : ''}`}></i>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {isTyping && (
           <div className="flex justify-start">
             <div className="bg-white dark:bg-slate-800 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-1">
               <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
               <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
               <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
             </div>
           </div>
        )}
      </div>

      {/* Smart Replies */}
      {smartReplies.length > 0 && (
        <div className="px-4 py-2 flex gap-2 overflow-x-auto bg-transparent no-scrollbar">
          {smartReplies.map((reply, i) => (
            <button 
              key={i} 
              onClick={() => { onSendMessage(reply); setSmartReplies([]); }}
              className="whitespace-nowrap px-4 py-2 bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-900/30 border border-slate-200 dark:border-slate-700 rounded-full text-xs text-blue-600 dark:text-blue-400 font-medium transition-all shadow-sm"
            >
              {reply}
            </button>
          ))}
        </div>
      )}

      {/* Input Area */}
      <div className="p-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-t dark:border-slate-800">
        <div className="flex items-end gap-3 max-w-5xl mx-auto">
          <div className="flex gap-2 mb-2">
            <button className="text-slate-400 hover:text-blue-500 transition-colors"><i className="fa-solid fa-face-smile text-xl"></i></button>
            <button className="text-slate-400 hover:text-blue-500 transition-colors"><i className="fa-solid fa-paperclip text-xl"></i></button>
          </div>
          <div className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-2xl px-4 py-2 flex items-center min-h-[44px]">
            <textarea 
              rows={1}
              placeholder="Type a message..."
              className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-1 resize-none text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
          </div>
          <button 
            onClick={handleSend}
            disabled={!inputText.trim()}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-all ${inputText.trim() ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/30' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'}`}
          >
            {inputText.trim() ? <i className="fa-solid fa-paper-plane text-lg ml-0.5"></i> : <i className="fa-solid fa-microphone text-lg"></i>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
