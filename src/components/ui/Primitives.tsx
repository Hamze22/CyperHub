import React, { useState } from 'react';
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

export const CyberLogo: React.FC<{ compact?: boolean; inverted?: boolean; size?: 'sm' | 'md' | 'lg' }> = ({
  compact = false,
  inverted = false,
  size = 'md',
}) => {
  const iconBox =
    size === 'lg' ? 'w-14 h-14 rounded-2xl' : size === 'sm' ? 'w-8 h-8 rounded-lg' : 'w-10 h-10 rounded-xl';
  const shieldSize = size === 'lg' ? 'w-8 h-8' : size === 'sm' ? 'w-4 h-4' : 'w-6 h-6';
  const lockSize = size === 'lg' ? 'w-3.5 h-3.5' : size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5';
  const titleSize = size === 'lg' ? 'text-2xl' : 'text-base';

  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <div
        className={`${iconBox} relative flex items-center justify-center shadow-md ${
          inverted
            ? 'bg-gradient-to-br from-[#38BDF8] to-[#0B5FFF] shadow-black/25'
            : 'bg-gradient-to-br from-[#061E63] via-[#0B5FFF] to-[#1D9BFF] shadow-[#0B5FFF]/25'
        }`}
      >
        <Shield className={`${shieldSize} text-white fill-white/15`} />
        <Lock className={`${lockSize} text-white absolute mt-0.5`} />
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className={`${titleSize} font-extrabold tracking-tight whitespace-nowrap ${inverted ? 'text-white' : 'text-[#0F172A]'}`}>
            Cyber<span className={inverted ? 'text-[#38BDF8]' : 'text-[#0B5FFF]'}>Hub</span>
          </div>
          <div className={`text-[11px] font-medium whitespace-nowrap ${inverted ? 'text-white/80' : 'text-[#5A6B89]'}`}>
            Learn · Practice · Get Hired
          </div>
        </div>
      )}
    </div>
  );
};
