import React, { useState } from 'react';
import { X, Sparkles, Send, Loader2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { askCyberHubAI } from '../../utils/aiClient';

export const AIAssistantDrawer: React.FC = () => {
  const { aiDrawerOpen, setAiDrawerOpen, user, language, currentPage } = useApp();
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([
    {
      role: 'ai',
      text:
        language === 'so'
          ? `Ku soo dhawoow CyberHub AI Tutor, ${user.fullName}! I weydii wax kasta oo ku saabsan Linux, Networking, OWASP, ama amarrada Terminal-ka.`
          : `Welcome to CyberHub AI Tutor, ${user.fullName}! Ask any question about cybersecurity, Linux commands, OWASP vulnerabilities, or study roadmaps.`,
    },
  ]);

  if (!aiDrawerOpen || currentPage === 'terminal') return null;

  const sendPrompt = async (customText?: string) => {
    const query = (customText ?? prompt).trim();
    if (!query || loading) return;
    setMessages((prev) => [...prev, { role: 'user', text: query }]);
    if (!customText) setPrompt('');
    setLoading(true);
    const res = await askCyberHubAI('tutor', query, {
      experienceLevel: user.experienceLevel,
      language,
    });
    setMessages((prev) => [...prev, { role: 'ai', text: res.text }]);
    setLoading(false);
  };

  const quickChips = [
    'Explain Nmap -sV vs -sS',
    'How to prevent SQL Injection?',
    'Translate networking basics to Somali',
    'Give me a beginner study plan',
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-sm"
        onClick={() => setAiDrawerOpen(false)}
      />
      <aside className="relative z-10 w-full max-w-md bg-white border-l border-[#E2E8F0] flex flex-col h-full shadow-2xl">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0B5FFF] text-white flex items-center justify-center shadow-sm">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0F172A]">CyberHub AI Tutor</h3>
              <p className="text-[11px] text-[#5A6B89]">Instant study & security explanations</p>
            </div>
          </div>
          <button
            onClick={() => setAiDrawerOpen(false)}
            aria-label="Close AI drawer"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#5A6B89] hover:text-[#0F172A] hover:bg-[#EFF4FD]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 py-2.5 border-b border-[#E2E8F0] bg-[#F8FAFC]/60 flex flex-wrap gap-1.5">
          {quickChips.map((chip) => (
            <button
              key={chip}
              onClick={() => sendPrompt(chip)}
              className="text-[11px] font-medium px-2.5 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[#0F172A] hover:border-[#0B5FFF] hover:text-[#0B5FFF] transition-colors"
            >
              {chip}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F4F7FC]">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`rounded-2xl p-3.5 text-xs leading-relaxed whitespace-pre-wrap shadow-sm ${
                m.role === 'user'
                  ? 'bg-[#0B5FFF] text-white ml-8'
                  : 'bg-white border border-[#E2E8F0] text-[#0F172A] mr-4'
              }`}
            >
              {m.text}
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-[#5A6B89] px-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#0B5FFF]" />
              Thinking...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt();
          }}
          className="p-4 border-t border-[#E2E8F0] bg-white flex items-center gap-2"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask CyberHub AI Tutor..."
            className="flex-1 h-11 px-3.5 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] text-xs text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0B5FFF] focus:bg-white"
          />
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            aria-label="Send prompt"
            className="h-11 w-11 rounded-xl cyber-gradient-btn text-white flex items-center justify-center disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </aside>
    </div>
  );
};
