import React, { useState } from 'react';
import { Download, Share, PlusSquare } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { Modal } from './Primitives';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        aria-label="Ku dar CyberHub Home Screen-ka"
        className="min-h-[40px] px-2.5 sm:px-3.5 flex items-center gap-1.5 rounded-xl bg-[#EFF4FD] border border-[#0B5FFF]/25 text-[#0B5FFF] hover:bg-[#E2EBFA] text-xs font-bold transition-colors"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span className="hidden md:inline">Ku dar Home Screen</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="Ku dar CyberHub Home Screen-ka"
          className="min-h-[40px] px-2.5 sm:px-3 flex items-center gap-1.5 rounded-xl bg-[#EFF4FD] border border-[#0B5FFF]/25 text-[#0B5FFF] hover:bg-[#E2EBFA] text-xs font-bold transition-colors"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">Home Screen</span>
        </button>

        <Modal
          open={showIOSGuide}
          onClose={() => setShowIOSGuide(false)}
          title="Ku dar CyberHub Home Screen-ka"
          maxWidth="max-w-sm"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <img
                src="/apple-touch-icon.png"
                alt="CyberHub Icon"
                className="w-12 h-12 rounded-xl border border-[#E2E8F0] bg-white shrink-0"
              />
              <div>
                <div className="text-sm font-extrabold text-[#0F172A]">CyberHub</div>
                <div className="text-xs text-[#5A6B89]">Web App · Home Screen Shortcut</div>
              </div>
            </div>

            <ol className="space-y-2.5 text-xs sm:text-sm text-[#0F172A]">
              <li className="flex items-start gap-2.5">
                <Share className="w-4 h-4 text-[#0B5FFF] shrink-0 mt-0.5" />
                <span>
                  1. Taabo badhanka <strong>Share</strong> ee ku yaalla baarka hoose ama sare ee Safari.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <PlusSquare className="w-4 h-4 text-[#0B5FFF] shrink-0 mt-0.5" />
                <span>
                  2. Hoos u soco oo dooro <strong>Add to Home Screen</strong>, kadibna taabo <strong>Add</strong>.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-2.5 rounded-xl cyber-gradient-btn text-white text-xs font-bold"
            >
              Waayahay
            </button>
          </div>
        </Modal>
      </>
    );
  }

  return null;
};
