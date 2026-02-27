
import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, UserRole } from '../types';
import { GoogleGenAI } from "@google/genai";

interface ChatProps {
  role: UserRole;
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
}

const Chat: React.FC<ChatProps> = ({ role, messages, onSendMessage }) => {
  const [inputText, setInputText] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSendMessage(inputText);
    setInputText('');
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end">
      {isOpen && (
        <div className="bg-white w-80 md:w-96 h-[500px] rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.3)] border-4 border-[#8B5E3C] flex flex-col overflow-hidden mb-4 animate-in slide-in-from-bottom-10 duration-300">
          <div className="bg-[#8B5E3C] p-4 text-white flex justify-between items-center">
            <div className="flex items-center gap-2">
              <i className="fas fa-comments"></i>
              <span className="font-black uppercase tracking-wider text-sm">Culture Guide Chat</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:rotate-90 transition-transform">
              <i className="fas fa-times"></i>
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#FDFBF2] custom-scrollbar">
            {messages.length === 0 && (
              <div className="text-center py-10 opacity-40">
                <i className="fas fa-comment-dots text-4xl mb-2"></i>
                <p className="text-xs font-bold">궁금한 것을 물어보세요!</p>
              </div>
            )}
            {messages.map((msg) => (
              <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`max-w-[80%] p-3 rounded-2xl text-sm font-bold shadow-sm ${
                  msg.sender === 'user' 
                    ? 'bg-[#8B5E3C] text-white rounded-tr-none' 
                    : msg.sender === 'admin'
                    ? 'bg-red-500 text-white rounded-tl-none'
                    : 'bg-white text-[#3D3321] border-2 border-[#D1C7A3] rounded-tl-none'
                }`}>
                  {msg.text}
                </div>
                <span className="text-[9px] text-slate-400 mt-1 px-1">
                  {msg.sender === 'admin' ? '관리자' : msg.sender === 'guide' ? '가이드' : '나'} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>

          <div className="p-4 bg-white border-t-2 border-[#D1C7A3]/30 flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder={role === 'admin' ? "답변을 입력하세요..." : "질문을 입력하세요..."}
              className="flex-1 bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-2 text-sm font-bold focus:outline-none focus:border-[#8B5E3C] transition-colors"
            />
            <button 
              onClick={handleSend}
              className="bg-[#8B5E3C] text-white w-10 h-10 rounded-xl flex items-center justify-center hover:bg-[#5C3D27] transition-colors shadow-lg"
            >
              <i className="fas fa-paper-plane"></i>
            </button>
          </div>
        </div>
      )}

      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="bg-[#8B5E3C] text-white w-16 h-16 rounded-full shadow-[0_10px_30px_rgba(139,94,60,0.4)] flex items-center justify-center text-2xl hover:scale-110 transition-transform relative group"
      >
        <i className={`fas ${isOpen ? 'fa-times' : 'fa-comment-alt'}`}></i>
        {!isOpen && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded-full border-2 border-white animate-bounce">
            AI
          </span>
        )}
      </button>
    </div>
  );
};

export default Chat;
