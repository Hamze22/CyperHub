import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  Sparkles,
  Menu,
  ChevronDown,
  User,
  Settings,
  Globe,
  ShieldCheck,
  LogOut,
  CheckCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SafeImage, CyberLogo } from '../ui/Primitives';
import { t } from '../../data/i18n';

interface TopBarProps {
  onOpenSidebar: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenSidebar }) => {
  const {
    user,
    language,
    setLanguage,
    currentPage,
    navigate,
    notifications,
    unreadNotificationsCount,
    markAllNotificationsRead,
    markNotificationRead,
    searchQuery,
    setSearchQuery,
    runGlobalSearch,
    setAiDrawerOpen,
    logoutDemo,
  } = useApp();

  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runGlobalSearch(localSearch);
  };

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] px-3 sm:px-5 flex items-center justify-between gap-3">
      {/* Left: Mobile menu button + mobile brand + desktop search */}
      <div className="flex items-center gap-2.5 flex-1 min-w-0">
        <button
          onClick={onOpenSidebar}
          aria-label="Open menu"
          className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#0F172A] hover:bg-[#EFF4FD] transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          onClick={() => navigate('dashboard')}
          className="lg:hidden shrink-0"
          aria-label="Go to CyberHub Home"
        >
          <CyberLogo size="sm" />
        </button>

        <form onSubmit={handleSearchSubmit} className="hidden sm:flex items-center flex-1 max-w-md relative">
          <Search className="w-4 h-4 text-[#5A6B89] absolute left-3.5 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder={t(language, 'searchPlaceholder')}
            className="w-full h-10 pl-10 pr-16 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0B5FFF] focus:bg-white transition-colors"
          />
          <span className="absolute right-3 text-[11px] font-mono text-[#5A6B89] bg-white px-1.5 py-0.5 rounded border border-[#E2E8F0]">
            Ctrl+K
          </span>
        </form>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Mobile search icon */}
        <button
          onClick={() => navigate('search')}
          aria-label="Search"
          className="sm:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5A6B89] hover:text-[#0F172A] hover:bg-[#EFF4FD]"
        >
          <Search className="w-5 h-5" />
        </button>

        {/* Language Toggle */}
        <button
          onClick={() => setLanguage(language === 'en' ? 'so' : 'en')}
          title="Switch English / Somali"
          className="hidden md:flex items-center gap-1.5 px-2.5 h-10 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] hover:border-[#0B5FFF]/40 transition-colors"
        >
          <Globe className="w-3.5 h-3.5 text-[#0B5FFF]" />
          <span>{language.toUpperCase()}</span>
        </button>

        {/* AI Assistant Drawer Shortcut (hidden on Terminal page to keep Terminal standalone) */}
        {currentPage !== 'terminal' && (
          <button
            onClick={() => setAiDrawerOpen(true)}
            aria-label="Open CyberHub AI Assistant"
            className="min-h-[40px] px-2.5 sm:px-3.5 flex items-center gap-1.5 rounded-xl bg-[#EFF4FD] border border-[#0B5FFF]/25 text-[#0B5FFF] hover:bg-[#E2EBFA] text-xs font-bold transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            <span className="hidden md:inline">AI Tutor</span>
          </button>
        )}

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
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

        {/* User Avatar Dropdown */}
        <div ref={profileRef} className="relative">
          <button
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 pl-1 pr-1.5 sm:pr-2.5 py-1 rounded-full sm:rounded-xl bg-white border border-[#E2E8F0] hover:border-[#0B5FFF]/35 transition-colors min-h-[40px]"
          >
            <SafeImage
              src={user.avatar}
              alt={user.fullName}
              className="w-8 h-8 rounded-full object-cover shrink-0 ring-2 ring-[#EFF4FD]"
            />
            <div className="hidden md:block text-left leading-tight">
              <div className="text-xs font-bold text-[#0F172A] max-w-[110px] truncate">
                {user.fullName}
              </div>
              <div className="text-[10px] text-[#0B5FFF] font-semibold">
                {user.membership} Member
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#5A6B89] hidden sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-[#E2E8F0] rounded-2xl shadow-xl overflow-hidden z-40 py-1.5">
              <div className="px-3.5 py-2 border-b border-[#E2E8F0]">
                <div className="text-xs font-bold text-[#0F172A] truncate">{user.fullName}</div>
                <div className="text-[11px] text-[#5A6B89] truncate">@{user.username}</div>
              </div>
              <button
                onClick={() => {
                  setProfileOpen(false);
                  navigate('profile');
                }}
                className="w-full px-3.5 py-2.5 text-left text-xs font-medium text-[#0F172A] hover:bg-[#EFF4FD] flex items-center gap-2.5"
              >
                <User className="w-4 h-4 text-[#5A6B89]" />
                {t(language, 'navProfile')}
              </button>
              <button
                onClick={() => {
                  setProfileOpen(false);
                  navigate('settings');
                }}
                className="w-full px-3.5 py-2.5 text-left text-xs font-medium text-[#0F172A] hover:bg-[#EFF4FD] flex items-center gap-2.5"
              >
                <Settings className="w-4 h-4 text-[#5A6B89]" />
                {t(language, 'navSettings')}
              </button>
              <button
                onClick={() => {
                  setProfileOpen(false);
                  navigate('landing');
                }}
                className="w-full px-3.5 py-2.5 text-left text-xs font-medium text-[#0F172A] hover:bg-[#EFF4FD] flex items-center gap-2.5"
              >
                <Globe className="w-4 h-4 text-[#0B5FFF]" />
                {t(language, 'publicSite')}
              </button>
              {user.isAdmin && (
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('admin');
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-medium text-[#0F172A] hover:bg-[#EFF4FD] flex items-center gap-2.5"
                >
                  <ShieldCheck className="w-4 h-4 text-[#0E9F6E]" />
                  {t(language, 'navAdmin')}
                </button>
              )}
              <div className="my-1 border-t border-[#E2E8F0]" />
              <button
                onClick={() => {
                  setProfileOpen(false);
                  logoutDemo();
                }}
                className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-[#D97706] hover:bg-[#FEF3C7]/40 flex items-center gap-2.5"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
