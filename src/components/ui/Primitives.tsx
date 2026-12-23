import React, { useState, useId } from 'react';
import { Shield, Lock, X } from 'lucide-react';

export const ProgressRing: React.FC<{
  percentage: number;
  size?: number;
  strokeWidth?: number;
  inverted?: boolean;
}> = ({ percentage, size = 112, strokeWidth = 10, inverted = false }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, percentage)) / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={inverted ? 'cyberProgressGradInv' : 'cyberProgressGrad'} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={inverted ? '#38BDF8' : '#0B5FFF'} />
            <stop offset="100%" stopColor={inverted ? '#34D399' : '#0E9F6E'} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={inverted ? 'rgba(255, 255, 255, 0.22)' : '#E2E8F0'}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={`url(#${inverted ? 'cyberProgressGradInv' : 'cyberProgressGrad'})`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500"
        />
      </svg>
      <span className={`absolute text-xl font-bold tabular-nums ${inverted ? 'text-white' : 'text-[#0F172A]'}`}>
        {percentage}%
      </span>
    </div>
  );
};

export const SafeImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}> = ({ src, alt, className = '', fallbackLabel }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#06184C] via-[#0B3AA8] to-[#0D6EFD] text-white ${className}`}
      >
        <div className="relative flex items-center justify-center mb-1.5">
          <Shield className="w-8 h-8 text-white/95" />
          <Lock className="w-3.5 h-3.5 text-[#06184C] absolute" />
        </div>
        {fallbackLabel && <span className="text-xs font-medium px-2 text-center truncate max-w-full text-white/90">{fallbackLabel}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}> = ({ open, onClose, title, children, maxWidth = 'max-w-xl' }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0F172A]/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`w-full ${maxWidth} bg-white border border-[#E2E8F0] rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col`}
      >
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
          <h3 className="text-base font-bold text-[#0F172A] truncate">{title}</h3>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#5A6B89] hover:text-[#0F172A] hover:bg-[#EFF4FD] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto text-[#0F172A]">{children}</div>
      </div>
    </div>
  );
};

export const CYBERHUB_LOGO_SRC =
  '/assets/aistudio/41447A8C-B948-49E7-8B66-AD1BCD362398_c6662286.png';

export const CyberLogo: React.FC<{
  compact?: boolean;
  inverted?: boolean;
  size?: 'sm' | 'md' | 'lg';
}> = ({ compact = false, inverted = false, size = 'md' }) => {
  if (size === 'lg') {
    return (
      <div className="inline-flex flex-col items-center justify-center shrink-0">
        <img
          src={CYBERHUB_LOGO_SRC}
          alt="CyberHub"
          className="h-24 sm:h-28 w-auto object-contain mix-blend-multiply"
        />
      </div>
    );
  }

  const uid = useId();
  const iconSize = size === 'sm' ? 'w-9 h-9' : 'w-11 h-11';
  const titleSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2 shrink-0 bg-transparent">
      {/* Razor-sharp, completely backgroundless CyberHub crest matching official logo */}
      <svg
        viewBox="0 0 120 105"
        aria-label="CyberHub Logo"
        className={`${iconSize} shrink-0`}
      >
        <defs>
          <linearGradient id={`${uid}-cap`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#04194A" />
            <stop offset="100%" stopColor="#0B3B9E" />
          </linearGradient>
          <linearGradient id={`${uid}-shield`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#062873" />
            <stop offset="100%" stopColor="#02143B" />
          </linearGradient>
          <linearGradient id={`${uid}-rim`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#0B5FFF" />
          </linearGradient>
        </defs>

        {/* Graduation Cap */}
        <path
          d="M 60 4 L 93 16 L 60 28 L 27 16 Z"
          fill={inverted ? '#E0F2FE' : `url(#${uid}-cap)`}
        />
        <path
          d="M 41 22 L 41 31 C 41 34.5 79 34.5 79 31 L 79 22 Z"
          fill={inverted ? '#BAE6FD' : '#052263'}
        />
        <path
          d="M 41 24 C 48 27.5 72 27.5 79 24"
          fill="none"
          stroke="#7DD3FC"
          strokeWidth="1.6"
        />
        {/* Tassel */}
        <path d="M 88 18 L 88 41" stroke="#0B5FFF" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M 85 40 L 91 40 L 93 49 L 83 49 Z" fill="#0B5FFF" />

        {/* Shield Outer & Inner Fill */}
        <path
          d="M 60 25 L 91 37 L 89 60 C 88 78 76 91 60 99 C 44 91 32 78 31 60 L 29 37 Z"
          fill={`url(#${uid}-shield)`}
          stroke={`url(#${uid}-rim)`}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />

        {/* Subtle Circuit Traces inside Shield */}
        <g stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.85">
          <path d="M 46 53 L 39 53 L 36 48" />
          <path d="M 46 60 L 37 60" />
          <path d="M 46 67 L 40 67 L 37 72" />
          <path d="M 74 53 L 81 53 L 84 48" />
          <path d="M 74 60 L 83 60" />
          <path d="M 74 67 L 80 67 L 83 72" />
        </g>

        {/* Central White Padlock */}
        <path
          d="M 52.5 55 V 48.5 C 52.5 43.5 67.5 43.5 67.5 48.5 V 55"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <rect x="48.5" y="54.5" width="23" height="19" rx="4" fill="#FFFFFF" />
        <circle cx="60" cy="62" r="2.2" fill="#04194A" />
        <path d="M 58.6 63 L 61.4 63 L 62 68.5 L 58 68.5 Z" fill="#04194A" />

        {/* Dynamic Blue Swoosh Orbit */}
        <path
          d="M 24 68 C 10 82 34 95 66 86 C 95 78 112 58 98 48"
          fill="none"
          stroke={`url(#${uid}-rim)`}
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>

      {!compact && (
        <span
          className={`${titleSize} font-extrabold tracking-tight whitespace-nowrap leading-none ${
            inverted ? 'text-white' : 'text-[#041E5C]'
          }`}
        >
          Cyber<span className={inverted ? 'text-[#38BDF8]' : 'text-[#0B5FFF]'}>Hub</span>
        </span>
      )}
    </div>
  );
};
