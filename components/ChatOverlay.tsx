
import React, { useState, useEffect, useRef } from 'react';
import { Driver, Message, UserRole } from '../types';

interface ChatOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  driver: Driver;
  messages: Message[];
  onSendMessage: (text: string) => void;
  isDarkMode?: boolean;
  userRole: UserRole;
}

const ChatOverlay: React.FC<ChatOverlayProps> = ({ isOpen, onClose, driver, messages, onSendMessage, isDarkMode, userRole }) => {
  const [inputText, setInputText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim()) {
      onSendMessage(inputText);
      setInputText('');
    }
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-[100] flex flex-col bg-white dark:bg-slate-950 animate-in slide-in-from-bottom duration-300 ${isDarkMode ? 'dark' : ''}`}>
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 p-4 flex items-center gap-4 sticky top-0 z-10 shadow-sm">
        <button onClick={onClose} className="w-10 h-10 flex items-center justify-center text-slate-500 dark:text-slate-400">
          <i className="fas fa-arrow-left text-xl"></i>
        </button>
        <div className="flex items-center gap-3">
          <img src={driver.photo} className="w-10 h-10 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shadow-sm" alt={driver.name} />
          <div>
            <h3 className="font-black text-slate-800 dark:text-slate-100 leading-tight">{driver.name}</h3>
            <p className="text-[10px] text-emerald-500 font-black uppercase tracking-widest flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
              Sincronizado
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-grow overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-slate-950">
        <div className="text-center py-4">
          <span className="text-[9px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-[0.3em] bg-slate-100 dark:bg-slate-900 px-3 py-1 rounded-full">Chat Criptografado</span>
        </div>
        
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === userRole ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-4 rounded-[24px] shadow-sm ${
              msg.sender === userRole 
                ? 'bg-blue-800 text-white rounded-br-none' 
                : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-none border border-slate-100 dark:border-slate-800 shadow-sm'
            }`}>
              <p className="text-sm font-medium leading-relaxed">{msg.text}</p>
              <p className={`text-[8px] mt-2 font-black uppercase tracking-widest opacity-60 ${msg.sender === userRole ? 'text-right' : 'text-left'}`}>
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 pb-10 sm:pb-4">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Digite sua mensagem..."
            className="flex-grow bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-5 h-14 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-blue-800 placeholder:text-slate-400 font-medium"
          />
          <button 
            type="submit"
            disabled={!inputText.trim()}
            className="w-14 h-14 bg-blue-800 text-white rounded-2xl flex items-center justify-center disabled:opacity-50 disabled:bg-slate-400 transition-all active:scale-95 shadow-lg shadow-blue-900/20"
          >
            <i className="fas fa-paper-plane"></i>
          </button>
        </form>
        <div className="flex gap-2 mt-4 overflow-x-auto pb-1 no-scrollbar">
           {['Ok, aguardo!', 'Estou descendo', 'Pode esperar 2 min?', 'Qual carro?'].map(txt => (
             <button 
              key={txt} 
              type="button"
              onClick={() => onSendMessage(txt)}
              className="flex-shrink-0 bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 active:scale-95 transition-transform"
             >
                {txt}
             </button>
           ))}
        </div>
      </div>
    </div>
  );
};

export default ChatOverlay;
