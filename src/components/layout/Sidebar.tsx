import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Home,
  Users,
  GraduationCap,
  Terminal,
  FlaskConical,
  Wrench,
  HelpCircle,
  Award,
  Gift,
  Crown,
  User,
  Settings,
  LifeBuoy,
  ShieldCheck,
  HardDriveDownload,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppPage } from '../../types';
import { CyberLogo } from '../ui/Primitives';
import { t } from '../../data/i18n';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { currentPage, navigate, language, user } = useApp();

  const mainNav: { id: AppPage; label: string; icon: React.FC<{ className?: string }>; match?: AppPage[] }[] = [
    { id: 'dashboard', label: t(language, 'navHome'), icon: Home },
    { id: 'community', label: t(language, 'navCommunity'), icon: Users },
    { id: 'academy', label: t(language, 'navAcademy'), icon: GraduationCap, match: ['course-detail', 'lesson-reader'] },
    { id: 'terminal', label: t(language, 'navTerminal'), icon: Terminal },
    { id: 'os-downloads', label: t(language, 'navOsDownloads'), icon: HardDriveDownload },
    { id: 'labs', label: t(language, 'navLabs'), icon: FlaskConical, match: ['lab-detail'] },
    { id: 'tools', label: t(language, 'navTools'), icon: Wrench, match: ['tool-detail'] },
    { id: 'quizzes', label: t(language, 'navQuizzes'), icon: HelpCircle },
    { id: 'certificates', label: t(language, 'navCertificates'), icon: Award },
    { id: 'referral', label: t(language, 'navReferral'), icon: Gift },
    { id: 'pricing', label: t(language, 'navPremium'), icon: Crown },
  ];

  const accountNav: { id: AppPage; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'profile', label: t(language, 'navProfile'), icon: User },
    { id: 'settings', label: t(language, 'navSettings'), icon: Settings },
    { id: 'help', label: t(language, 'navHelp'), icon: LifeBuoy },
    ...(user.isAdmin ? [{ id: 'admin' as AppPage, label: t(language, 'navAdmin'), icon: ShieldCheck }] : []),
  ];

  const handleNav = (id: AppPage) => {
    navigate(id);
    onCloseMobile();
  };

  const renderContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-[#E2E8F0] w-64 select-none">
      {/* Brand header */}
      <div className="px-5 py-4 flex items-center justify-between border-b border-[#E2E8F0]">
        <button
          onClick={() => handleNav('dashboard')}
          className="text-left focus:outline-none"
        >
          <CyberLogo />
        </button>
        <button
          onClick={onCloseMobile}
          aria-label="Close navigation drawer"
          className="lg:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#5A6B89] hover:text-[#0F172A] hover:bg-[#EFF4FD]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation scroll area */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <nav aria-label="Main navigation" className="space-y-1">
          {mainNav.map((item) => {
            const Icon = item.icon;
            const active = currentPage === item.id || item.match?.includes(currentPage);
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all min-h-[44px] ${
                  active
                    ? 'bg-[#0B5FFF] text-white shadow-md shadow-[#0B5FFF]/25'
                    : 'text-[#5A6B89] hover:text-[#0F172A] hover:bg-[#EFF4FD]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-[#5A6B89]'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="pt-3 border-t border-[#E2E8F0]">
          <div className="px-3.5 mb-2 text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">
            Account
          </div>
          <nav aria-label="Account navigation" className="space-y-1">
            {accountNav.map((item) => {
              const Icon = item.icon;
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all min-h-[44px] ${
                    active
                      ? 'bg-[#EFF4FD] text-[#0B5FFF] border border-[#0B5FFF]/20'
                      : 'text-[#5A6B89] hover:text-[#0F172A] hover:bg-[#EFF4FD]'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#0B5FFF]' : 'text-[#5A6B89]'}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Upgrade Card + Copyright */}
      <div className="p-3.5 border-t border-[#E2E8F0] space-y-3">
        <div className="rounded-2xl p-4 cyber-hero-blue text-center text-white">
          <div className="w-9 h-9 rounded-xl bg-white/15 text-[#FBBF24] flex items-center justify-center mx-auto mb-2">
            <Crown className="w-5 h-5" />
          </div>
          <div className="text-sm font-bold text-white">
            {user.membership === 'Premium' ? 'Premium Active' : t(language, 'upgradeToPremium')}
          </div>
          <p className="text-xs text-white/80 mt-0.5">
            {user.membership === 'Premium' ? 'Full Academy, Labs & Tools unlocked' : 'Unlock full access!'}
          </p>
          <div className="text-base font-extrabold text-[#38BDF8] mt-2 tabular-nums">$10 / Year</div>
          <button
            onClick={() => handleNav('pricing')}
            className="mt-3 w-full py-2 px-3 rounded-xl bg-white text-[#0B5FFF] hover:bg-[#EFF4FD] text-xs font-bold min-h-[38px] transition-colors"
          >
            {user.membership === 'Premium' ? 'Manage Plan' : 'Upgrade'}
          </button>
        </div>
        <div className="text-[11px] text-[#94A3B8] text-center">
          © 2026 CyberHub
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-30 w-64">
        {renderContent()}
      </aside>

      {/* Tablet / Mobile slide-over drawer from left */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-sidebar-drawer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 lg:hidden"
          >
            <div
              className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-sm"
              onClick={onCloseMobile}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="fixed inset-y-0 left-0 z-10 w-64 shadow-2xl"
            >
              {renderContent()}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
