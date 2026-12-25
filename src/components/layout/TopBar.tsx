import React, { useState, useRef, useEffect } from 'react';
import { Bell, Menu, Globe, CheckCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CyberLogo } from '../ui/Primitives';

interface TopBarProps {
  onOpenSidebar: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenSidebar }) => {
  const {
    language,
    setLanguage,
    navigate,
    notifications,
    unreadNotificationsCount,
    markAllNotificationsRead,
    markNotificationRead,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] px-3 sm:px-5 flex items-center justify-between gap-3">
      {/* Left: Mobile brand */}
      <div className="flex items-center gap-2.5 flex-1 min-w-0">
        <button
          onClick={() => navigate('dashboard')}
          className="lg:hidden shrink-0"
          aria-label="Go to CyberHub Home"
        >
          <CyberLogo size="sm" />
        </button>
      </div>

      {/* Right actions: Language + Notifications + 3-line Menu icon (where Profile used to be) */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Language Toggle */}
        <button
          onClick={() => setLanguage(language === 'en' ? 'so' : 'en')}
          title="Switch English / Somali"
          className="hidden md:flex items-center gap-1.5 px-2.5 h-10 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] hover:border-[#0B5FFF]/40 transition-colors"
        >
          <Globe className="w-3.5 h-3.5 text-[#0B5FFF]" />
          <span>{language.toUpperCase()}</span>
        </button>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Notifications"
            className="relative min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center rounded-xl bg-white border border-[#E2E8F0] text-[#0F172A] hover:bg-[#EFF4FD] transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EF4444] text-white text-[10px] font-bold flex items-center justify-center tabular-nums shadow-sm">
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-[#E2E8F0] rounded-2xl shadow-xl overflow-hidden z-40">
              <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
                <span className="text-sm font-bold text-[#0F172A]">Notifications</span>
                <button
                  onClick={markAllNotificationsRead}
                  className="text-xs text-[#0B5FFF] font-semibold hover:underline flex items-center gap-1"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark all read
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-[#F1F5F9]">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => {
                      markNotificationRead(n.id);
                      setNotifOpen(false);
                      navigate(n.targetPage);
                    }}
                    className={`w-full text-left px-4 py-3 hover:bg-[#EFF4FD] transition-colors ${
                      n.read ? 'opacity-70' : 'bg-[#EFF4FD]/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-[#0F172A]">{n.title}</span>
                      <span className="text-[11px] text-[#5A6B89] shrink-0">{n.timestamp}</span>
                    </div>
                    <p className="text-xs text-[#5A6B89] mt-1 line-clamp-2">{n.body}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Hamburger Menu (3 lines) placed on the right where Profile used to be */}
        <button
          onClick={onOpenSidebar}
          aria-label="Open menu"
          className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white border border-[#E2E8F0] text-[#0F172A] hover:bg-[#EFF4FD] transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};
