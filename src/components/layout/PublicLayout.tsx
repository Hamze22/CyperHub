import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X, Globe, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CyberLogo } from '../ui/Primitives';
import { PWAInstallButton } from '../ui/PWAInstallButton';
import { AppPage } from '../../types';

export const PublicHeader: React.FC = () => {
  const { navigate, isAuthenticated, language, setLanguage } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks: { label: string; page: AppPage; scrollId?: string }[] = [
    { label: 'Home', page: 'landing' },
    { label: 'Community', page: 'community' },
    { label: 'Academy', page: 'academy' },
    { label: 'Cyber Labs', page: 'labs' },
    { label: 'Tools', page: 'tools' },
    { label: 'Pricing', page: 'pricing' },
    { label: 'About', page: 'about' },
  ];

  const handleLink = (link: { page: AppPage }) => {
    setMobileMenuOpen(false);
    navigate(link.page);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0]">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <button onClick={() => navigate('landing')} className="focus:outline-none">
          <CyberLogo />
        </button>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((item) => (
            <button
              key={item.label}
              onClick={() => handleLink(item)}
              className="px-3 py-2 rounded-xl text-sm font-semibold text-[#5A6B89] hover:text-[#0B5FFF] hover:bg-[#EFF4FD] transition-colors whitespace-nowrap shrink-0"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <PWAInstallButton />
          <button
            onClick={() => setLanguage(language === 'en' ? 'so' : 'en')}
            className="flex items-center gap-1.5 px-3 h-10 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] text-xs font-bold text-[#0F172A] hover:border-[#0B5FFF]/40 transition-colors"
          >
            <Globe className="w-3.5 h-3.5 text-[#0B5FFF]" />
            {language.toUpperCase()}
          </button>

          {isAuthenticated ? (
            <button
              onClick={() => navigate('dashboard')}
              className="px-4 h-10 rounded-xl cyber-gradient-btn text-white text-sm font-bold flex items-center gap-1.5 whitespace-nowrap"
            >
              Open Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <>
              <button
                onClick={() => navigate('auth-login')}
                className="px-4 h-10 rounded-xl bg-white border border-[#CBD5E1] text-sm font-semibold text-[#0F172A] hover:bg-[#EFF4FD] transition-colors"
              >
                Login
              </button>
              <button
                onClick={() => navigate('auth-signup')}
                className="px-4 h-10 rounded-xl cyber-gradient-btn text-white text-sm font-bold whitespace-nowrap"
              >
                Get Started
              </button>
            </>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label="Toggle public navigation"
          className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#0F172A] hover:bg-[#EFF4FD]"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      </header>

      {/* Mobile slide-over drawer from the left side of the screen */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="public-left-drawer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 lg:hidden"
          >
            <div
              className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="fixed inset-y-0 left-0 z-10 w-64 bg-white border-r border-[#E2E8F0] shadow-2xl flex flex-col"
            >
              <div className="px-5 py-4 flex items-center justify-between border-b border-[#E2E8F0]">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('landing');
                  }}
                  className="text-left focus:outline-none"
                >
                  <CyberLogo />
                </button>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close public navigation"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#5A6B89] hover:text-[#0F172A] hover:bg-[#EFF4FD]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
                {navLinks.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => handleLink(item)}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#0F172A] hover:bg-[#EFF4FD] hover:text-[#0B5FFF] min-h-[44px]"
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="p-4 border-t border-[#E2E8F0] flex flex-col gap-2">
                {isAuthenticated ? (
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate('dashboard');
                    }}
                    className="w-full py-3 rounded-xl cyber-gradient-btn text-white text-sm font-bold"
                  >
                    Open Dashboard
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        navigate('auth-login');
                      }}
                      className="w-full py-3 rounded-xl bg-white border border-[#CBD5E1] text-sm font-semibold text-[#0F172A]"
                    >
                      Login
                    </button>
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        navigate('auth-signup');
                      }}
                      className="w-full py-3 rounded-xl cyber-gradient-btn text-white text-sm font-bold"
                    >
                      Get Started
                    </button>
                  </>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export const PublicFooter: React.FC = () => {
  const { navigate } = useApp();

  return (
    <footer className="bg-white border-t border-[#E2E8F0] mt-12">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <CyberLogo />
            <p className="text-xs text-[#5A6B89] leading-relaxed">
              Global cybersecurity community & interactive learning platform. Practice safely inside simulated labs and build verified security skills.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] mb-3">Platform</h4>
            <ul className="space-y-2 text-xs text-[#5A6B89]">
              <li><button onClick={() => navigate('academy')} className="hover:text-[#0B5FFF]">CyberHub Academy</button></li>
              <li><button onClick={() => navigate('labs')} className="hover:text-[#0B5FFF]">Cyber Labs</button></li>
              <li><button onClick={() => navigate('tools')} className="hover:text-[#0B5FFF]">Pentest Tools</button></li>
              <li><button onClick={() => navigate('pricing')} className="hover:text-[#0B5FFF]">Pricing ($10/Year)</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] mb-3">Resources</h4>
            <ul className="space-y-2 text-xs text-[#5A6B89]">
              <li><button onClick={() => navigate('docs')} className="hover:text-[#0B5FFF]">Documentation</button></li>
              <li><button onClick={() => navigate('help')} className="hover:text-[#0B5FFF]">Help Center</button></li>
              <li><button onClick={() => navigate('about')} className="hover:text-[#0B5FFF]">About CyberHub</button></li>
              <li><button onClick={() => navigate('contact')} className="hover:text-[#0B5FFF]">Contact Us</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F172A] mb-3">Legal & Policies</h4>
            <ul className="space-y-2 text-xs text-[#5A6B89]">
              <li><button onClick={() => navigate('help')} className="hover:text-[#0B5FFF]">Privacy Policy</button></li>
              <li><button onClick={() => navigate('help')} className="hover:text-[#0B5FFF]">Terms of Service</button></li>
              <li><button onClick={() => navigate('help')} className="hover:text-[#0B5FFF]">Community Guidelines</button></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5A6B89]">
          <span>© 2026 CyberHub. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <a href="#github" onClick={(e) => { e.preventDefault(); navigate('docs'); }} className="hover:text-[#0B5FFF]">GitHub</a>
            <a href="#discord" onClick={(e) => { e.preventDefault(); navigate('community'); }} className="hover:text-[#0B5FFF]">Community</a>
            <a href="#x" onClick={(e) => { e.preventDefault(); navigate('contact'); }} className="hover:text-[#0B5FFF]">X / Twitter</a>
            <a href="#linkedin" onClick={(e) => { e.preventDefault(); navigate('about'); }} className="hover:text-[#0B5FFF]">LinkedIn</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
