import React from 'react';
import { Home, GraduationCap, Users, FlaskConical, Wrench, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppPage } from '../../types';

export const MobileBottomNav: React.FC = () => {
  const { currentPage, navigate } = useApp();

  const items: { id: AppPage; label: string; icon: React.FC<{ className?: string }>; match?: AppPage[] }[] = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'academy', label: 'Courses', icon: GraduationCap, match: ['course-detail', 'lesson-reader'] },
    { id: 'labs', label: 'Labs', icon: FlaskConical, match: ['lab-detail', 'terminal'] },
    { id: 'tools', label: 'Pentest', icon: Wrench, match: ['tool-detail'] },
    { id: 'community', label: 'Community', icon: Users },
    { id: 'profile', label: 'Profile', icon: User, match: ['settings'] },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E2E8F0] shadow-[0_-4px_20px_rgba(15,23,42,0.06)] pb-safe"
    >
      <div className="grid grid-cols-6 h-16">
        {items.map((item) => {
          const Icon = item.icon;
          const active = currentPage === item.id || item.match?.includes(currentPage);
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors relative ${
                active ? 'text-[#0B5FFF]' : 'text-[#64748B]'
              }`}
            >
              {active && (
                <span className="absolute top-0 w-8 h-0.5 rounded-full bg-[#0B5FFF]" />
              )}
              <Icon className={`w-5 h-5 ${active ? 'stroke-[2.4px]' : ''}`} />
              <span className={`text-[10px] leading-none tracking-tight ${active ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
