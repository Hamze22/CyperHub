import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface LogoSplashProps {
  onComplete?: () => void;
}

/**
 * First-page startup animation (~2.5s):
 * 1) Accurately draws every stroke of the CyberHub crest (graduation cap, tassel, shield,
 *    circuit traces, padlock, orbital swoosh) and the "CyberHub" wordmark.
 * 2) Smoothly fills the drawn shapes in CyberHub's navy/royal-blue gradients.
 * 3) Displays ONLY the crest + "CyberHub" (no subtitle lines underneath).
 */
export const LogoSplash: React.FC<LogoSplashProps> = ({ onComplete }) => {
  const [visible, setVisible] = useState(true);
  const [filled, setFilled] = useState(false);
  const [unmounted, setUnmounted] = useState(false);

  useEffect(() => {
    const fillTimer = setTimeout(() => setFilled(true), 1200);
    const exitTimer = setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, 2500);
    const hardUnmountTimer = setTimeout(() => {
      setVisible(false);
      setUnmounted(true);
      onComplete?.();
    }, 3000);

    return () => {
      clearTimeout(fillTimer);
      clearTimeout(exitTimer);
      clearTimeout(hardUnmountTimer);
    };
  }, [onComplete]);

  const handleSkip = () => {
    setVisible(false);
    setUnmounted(true);
    onComplete?.();
  };

  if (unmounted) return null;

  return (
    <AnimatePresence onExitComplete={() => setUnmounted(true)}>
      {visible && (
        <motion.div
          key="cyberhub-logo-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.35, ease: 'easeInOut' } }}
          onClick={handleSkip}
          className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center p-6 select-none cursor-pointer"
        >
          <div className="w-full max-w-[165px] sm:max-w-[195px] flex flex-col items-center justify-center">
            <svg viewBox="0 0 360 285" className="w-full h-auto" aria-label="CyberHub">
              <defs>
                <linearGradient id="splashCapGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#04194A" />
                  <stop offset="100%" stopColor="#0B3B9E" />
                </linearGradient>
                <linearGradient id="splashShieldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#07318A" />
                  <stop offset="100%" stopColor="#02143B" />
                </linearGradient>
                <linearGradient id="splashCyanBlue" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#00C2FF" />
                  <stop offset="100%" stopColor="#0B5FFF" />
                </linearGradient>
              </defs>

              {/* Graduation Cap Crown Band */}
              <motion.path
                d="M 142 47 L 142 66 C 142 73 218 73 218 66 L 218 47 Z"
                fill="#041E5C"
                stroke="#041E5C"
                strokeWidth="2.5"
                strokeLinejoin="round"
                initial={{ pathLength: 0, fillOpacity: 0 }}
                animate={{ pathLength: 1, fillOpacity: filled ? 1 : 0 }}
                transition={{
                  pathLength: { duration: 0.55, delay: 0.12, ease: 'easeInOut' },
                  fillOpacity: { duration: 0.4, ease: 'easeOut' },
                }}
              />

              {/* Graduation Cap Mortarboard */}
              <motion.path
                d="M 180 12 L 246 37 L 180 61 L 114 37 Z"
                fill="url(#splashCapGrad)"
                stroke="#04194A"
                strokeWidth="2.8"
                strokeLinejoin="round"
                initial={{ pathLength: 0, fillOpacity: 0 }}
                animate={{ pathLength: 1, fillOpacity: filled ? 1 : 0 }}
                transition={{
                  pathLength: { duration: 0.65, ease: 'easeInOut' },
                  fillOpacity: { duration: 0.4, ease: 'easeOut' },
                }}
              />

              {/* Cap Cyan Rim Arc */}
              <motion.path
                d="M 142 52 C 156 59 204 59 218 52"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2.4"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.45, delay: 0.2, ease: 'easeInOut' }}
              />

              {/* Tassel Cord & Head */}
              <motion.path
                d="M 237 40 L 237 82"
                fill="none"
                stroke="#0B5FFF"
                strokeWidth="3"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.4, delay: 0.3, ease: 'easeInOut' }}
              />
              <motion.path
                d="M 232 81 L 242 81 L 245 99 L 229 99 Z"
                fill="#0B5FFF"
                stroke="#0B5FFF"
                strokeWidth="2"
                strokeLinejoin="round"
                initial={{ pathLength: 0, fillOpacity: 0 }}
                animate={{ pathLength: 1, fillOpacity: filled ? 1 : 0 }}
                transition={{
                  pathLength: { duration: 0.35, delay: 0.45, ease: 'easeInOut' },
                  fillOpacity: { duration: 0.35, ease: 'easeOut' },
                }}
              />

              {/* Outer & Inner Cyber Shield */}
              <motion.path
                d="M 180 56 L 242 80 L 239 126 C 237 161 213 187 180 202 C 147 187 123 161 121 126 L 118 80 Z"
                fill="url(#splashShieldGrad)"
                stroke="url(#splashCyanBlue)"
                strokeWidth="4.2"
                strokeLinejoin="round"
                initial={{ pathLength: 0, fillOpacity: 0 }}
                animate={{ pathLength: 1, fillOpacity: filled ? 1 : 0 }}
                transition={{
                  pathLength: { duration: 0.9, delay: 0.08, ease: 'easeInOut' },
                  fillOpacity: { duration: 0.45, ease: 'easeOut' },
                }}
              />
              <motion.path
                d="M 180 65 L 232 85 L 229 124 C 227 154 207 177 180 190 C 153 177 133 154 131 124 L 128 85 Z"
                fill="none"
                stroke="#00C2FF"
                strokeWidth="2.2"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.8, delay: 0.18, ease: 'easeInOut' }}
              />

              {/* Circuit Traces Left & Right */}
              <motion.path
                d="M 154 114 L 142 114 L 136 105 M 154 128 L 136 128 M 154 142 L 142 142 L 136 152"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.55, delay: 0.45, ease: 'easeInOut' }}
              />
              <motion.path
                d="M 206 114 L 218 114 L 224 105 M 206 128 L 224 128 M 206 142 L 218 142 L 224 152"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.55, delay: 0.45, ease: 'easeInOut' }}
              />
              <motion.g
                fill="#38BDF8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.75 }}
              >
                <circle cx="136" cy="105" r="2.3" />
                <circle cx="136" cy="128" r="2.3" />
                <circle cx="136" cy="152" r="2.3" />
                <circle cx="224" cy="105" r="2.3" />
                <circle cx="224" cy="128" r="2.3" />
                <circle cx="224" cy="152" r="2.3" />
              </motion.g>

              {/* Central Padlock Shackle & Body */}
              <motion.path
                d="M 165 118 V 105 C 165 94 195 94 195 105 V 118"
                fill="none"
                stroke={filled ? '#FFFFFF' : '#0B5FFF'}
                strokeWidth="5.2"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.55, delay: 0.35, ease: 'easeInOut' }}
              />
              <motion.rect
                x="156"
                y="117"
                width="48"
                height="39"
                rx="9"
                fill="#FFFFFF"
                stroke={filled ? '#FFFFFF' : '#0B5FFF'}
                strokeWidth="2.8"
                initial={{ pathLength: 0, fillOpacity: 0 }}
                animate={{ pathLength: 1, fillOpacity: filled ? 1 : 0 }}
                transition={{
                  pathLength: { duration: 0.6, delay: 0.4, ease: 'easeInOut' },
                  fillOpacity: { duration: 0.4, ease: 'easeOut' },
                }}
              />

              {/* Keyhole Inside Padlock */}
              <motion.path
                d="M 180 128.5 A 4.5 4.5 0 1 0 177.2 136.6 L 176 147 L 184 147 L 182.8 136.6 A 4.5 4.5 0 0 0 180 128.5 Z"
                fill="#04194A"
                stroke="#04194A"
                strokeWidth="1.6"
                strokeLinejoin="round"
                initial={{ pathLength: 0, fillOpacity: 0 }}
                animate={{ pathLength: 1, fillOpacity: filled ? 1 : 0 }}
                transition={{
                  pathLength: { duration: 0.45, delay: 0.65, ease: 'easeInOut' },
                  fillOpacity: { duration: 0.35, ease: 'easeOut' },
                }}
              />

              {/* Dynamic Orbital Swoosh Orbit */}
              <motion.path
                d="M 110 144 C 76 176 126 202 198 182 C 266 163 296 120 264 100 C 278 118 250 154 192 170 C 128 187 90 168 110 144 Z"
                fill="url(#splashCyanBlue)"
                stroke="url(#splashCyanBlue)"
                strokeWidth="2.6"
                strokeLinejoin="round"
                initial={{ pathLength: 0, fillOpacity: 0 }}
                animate={{ pathLength: 1, fillOpacity: filled ? 1 : 0 }}
                transition={{
                  pathLength: { duration: 0.85, delay: 0.3, ease: 'easeInOut' },
                  fillOpacity: { duration: 0.45, ease: 'easeOut' },
                }}
              />

              {/* Wordmark Only: "CyberHub" (No bottom subtitle text) */}
              <motion.text
                x="180"
                y="258"
                textAnchor="middle"
                fontSize="48"
                fontWeight="800"
                letterSpacing="-1"
                fontFamily="Plus Jakarta Sans, sans-serif"
                strokeWidth="1.6"
                initial={{ strokeDasharray: 360, strokeDashoffset: 360, fillOpacity: 0 }}
                animate={{ strokeDashoffset: 0, fillOpacity: filled ? 1 : 0 }}
                transition={{
                  strokeDashoffset: { duration: 0.9, delay: 0.25, ease: 'easeInOut' },
                  fillOpacity: { duration: 0.45, ease: 'easeOut' },
                }}
              >
                <tspan fill="#04194A" stroke="#04194A">
                  Cyber
                </tspan>
                <tspan fill="#0B5FFF" stroke="#0B5FFF">
                  Hub
                </tspan>
              </motion.text>
            </svg>

            {/* Sleek loading line underneath logo */}
            <div className="mt-4 w-36 sm:w-44 h-1.5 rounded-full bg-[#E2E8F0] overflow-hidden">
              <motion.div
                className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#04194A] via-[#0B5FFF] to-[#00C2FF]"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 2.35, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
