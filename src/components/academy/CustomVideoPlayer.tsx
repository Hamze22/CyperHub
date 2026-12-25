import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  BookOpen,
  RotateCcw,
  X,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Loader2,
} from 'lucide-react';
import { AcademyLesson } from '../../types';
import { SafeImage } from '../ui/Primitives';

/* Minimal YouTube IFrame API typings */
interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  setPlaybackRate: (rate: number) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    el: HTMLElement | string,
    opts: {
      videoId: string;
      host?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YTPlayerInstance }) => void;
        onStateChange?: (e: { data: number; target: YTPlayerInstance }) => void;
        onError?: () => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState?: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadYTApi(): Promise<YTNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('No window'));
  }
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevReady?.();
      if (window.YT && window.YT.Player) {
        resolve(window.YT);
      } else {
        reject(new Error('Media API unavailable'));
      }
    };

    const existing = document.querySelector('script[src*="youtube.com/iframe_api"]');
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => reject(new Error('Failed to load player script'));
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

function formatSec(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

const ACCENT_PALETTES: Record<
  NonNullable<AcademyLesson['coverAccent']>,
  {
    scrim: string;
    glow: string;
    accentLine: string;
  }
> = {
  royal: {
    scrim: 'from-[#040D26]/65 via-[#071B4D]/25 to-[#0B5FFF]/20',
    glow: 'shadow-[#0B5FFF]/45 bg-gradient-to-br from-[#0B5FFF] to-[#1677FF]',
    accentLine: '#38BDF8',
  },
  sky: {
    scrim: 'from-[#04142B]/65 via-[#082A4F]/25 to-[#0284C7]/20',
    glow: 'shadow-[#0284C7]/45 bg-gradient-to-br from-[#0284C7] to-[#0B5FFF]',
    accentLine: '#38BDF8',
  },
  emerald: {
    scrim: 'from-[#041D1B]/65 via-[#06332D]/25 to-[#0E9F6E]/20',
    glow: 'shadow-[#0E9F6E]/45 bg-gradient-to-br from-[#0E9F6E] to-[#0B5FFF]',
    accentLine: '#34D399',
  },
  amber: {
    scrim: 'from-[#171206]/65 via-[#1C1B33]/30 to-[#D97706]/20',
    glow: 'shadow-[#0B5FFF]/45 bg-gradient-to-br from-[#0B5FFF] to-[#2563EB]',
    accentLine: '#FBBF24',
  },
  indigo: {
    scrim: 'from-[#070B28]/65 via-[#12194A]/25 to-[#4F46E5]/20',
    glow: 'shadow-[#4F46E5]/45 bg-gradient-to-br from-[#0B5FFF] to-[#4F46E5]',
    accentLine: '#818CF8',
  },
  cyan: {
    scrim: 'from-[#031725]/65 via-[#062C43]/25 to-[#06B6D4]/20',
    glow: 'shadow-[#06B6D4]/45 bg-gradient-to-br from-[#0891B2] to-[#0B5FFF]',
    accentLine: '#22D3EE',
  },
};

interface LessonCoverPosterProps {
  lesson: AcademyLesson;
  index: number;
  size?: 'xs' | 'sm' | 'lg';
  onClick?: () => void;
}

/**
 * Clean custom front thumbnail for a lesson video:
 * - Zero YouTube branding or thumbnails
 * - Zero overlaid title text on top of the screen
 */
export const LessonCoverPoster: React.FC<LessonCoverPosterProps> = ({
  lesson,
  index,
  size = 'lg',
  onClick,
}) => {
  const epNum = lesson.episodeNumber ?? index + 1;
  const epLabel = String(epNum).padStart(2, '0');
  const palette = ACCENT_PALETTES[lesson.coverAccent || 'royal'];
  const patternOffset = (epNum * 19) % 60;

  const Wrapper = onClick ? 'button' : 'div';
  const radiusClass = size === 'lg' ? 'rounded-2xl' : size === 'sm' ? 'rounded-xl' : 'rounded-lg';
  const playCircleClass =
    size === 'lg'
      ? 'w-16 h-16 sm:w-20 sm:h-20 ring-4 ring-white/25'
      : size === 'sm'
      ? 'w-11 h-11 ring-2 ring-white/25'
      : 'w-8 h-8 ring-2 ring-white/25';
  const playIconClass =
    size === 'lg'
      ? 'w-7 h-7 sm:w-8 sm:h-8'
      : size === 'sm'
      ? 'w-4 h-4'
      : 'w-3.5 h-3.5';

  return (
    <Wrapper
      {...(onClick ? { type: 'button' as const, onClick, 'aria-label': `Daawo ${lesson.title}` } : {})}
      className={`group relative aspect-video w-full overflow-hidden bg-[#040D26] block ${radiusClass} ${
        onClick ? 'cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]' : ''
      }`}
    >
      <SafeImage
        src={lesson.imageUrl || '/src/assets/images/course_cover_cyber_intro_1798050304325.jpg'}
        alt={lesson.title}
        fallbackLabel={`Casharka ${epLabel}`}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      />

      <div className={`absolute inset-0 bg-gradient-to-t ${palette.scrim}`} />

      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
        viewBox="0 0 400 225"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern
            id={`grid-${size}-${lesson.id}`}
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(${patternOffset}, ${patternOffset / 2})`}
          >
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke={palette.accentLine}
              strokeWidth="0.6"
              strokeOpacity="0.35"
            />
          </pattern>
        </defs>
        <rect width="400" height="225" fill={`url(#grid-${size}-${lesson.id})`} />
        <circle
          cx={340 - patternOffset}
          cy={45 + (epNum % 4) * 8}
          r={size === 'lg' ? 54 : 34}
          stroke={palette.accentLine}
          strokeWidth="0.9"
          strokeOpacity="0.35"
          fill="none"
        />
      </svg>

      <div className="absolute inset-0 flex items-center justify-center">
        <span
          className={`rounded-full ${palette.glow} ${playCircleClass} text-white flex items-center justify-center shadow-xl transition-transform duration-300 group-hover:scale-110`}
        >
          <Play className={`${playIconClass} fill-white ml-0.5`} />
        </span>
      </div>
    </Wrapper>
  );
};

interface CustomVideoPlayerProps {
  lesson: AcademyLesson;
  allLessons: AcademyLesson[];
  onSelectLesson: (lesson: AcademyLesson) => void;
  isCompleted: boolean;
  onToggleComplete: () => void;
  onOpenSlides?: () => void;
  onClosePlayer?: () => void;
  headerLabel?: string;
  closeLabel?: string;
  hideCompleteButton?: boolean;
}

export const CustomVideoPlayer: React.FC<CustomVideoPlayerProps> = ({
  lesson,
  allLessons,
  onSelectLesson,
  isCompleted,
  onToggleComplete,
  onOpenSlides,
  onClosePlayer,
  headerLabel,
  closeLabel,
  hideCompleteButton = false,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const playerHostRef = useRef<HTMLDivElement>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);

  const [hasStarted, setHasStarted] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPausedOverlay, setIsPausedOverlay] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.25 | 1.5>(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);

  const currentIdx = Math.max(
    0,
    allLessons.findIndex((l) => l.id === lesson.id)
  );
  const prevLesson = currentIdx > 0 ? allLessons[currentIdx - 1] : null;
  const nextLesson = currentIdx < allLessons.length - 1 ? allLessons[currentIdx + 1] : null;
  const epNum = lesson.episodeNumber ?? currentIdx + 1;

  // Reset player cleanly whenever switching lessons
  const destroyPlayer = useCallback(() => {
    if (ytPlayerRef.current) {
      try {
        ytPlayerRef.current.destroy();
      } catch {
        // ignore cleanup errors
      }
      ytPlayerRef.current = null;
    }
    if (playerHostRef.current) {
      playerHostRef.current.innerHTML = '';
    }
  }, []);

  useEffect(() => {
    destroyPlayer();
    setHasStarted(false);
    setIsBuffering(false);
    setIsPlaying(false);
    setIsPausedOverlay(false);
    setIsEnded(false);
    setCurrentTime(0);
    setDuration(0);
    setPlaybackRate(1);
    return () => destroyPlayer();
  }, [lesson.id, destroyPlayer]);

  // Sync native fullscreen exits & Escape key for expanded theater mode
  useEffect(() => {
    const onFs = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen((prev) => (prev ? false : prev));
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFs);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', onFs);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  // Lock body scroll while expanded fullscreen is active
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isFullscreen]);

  // Poll time & duration while video is active
  useEffect(() => {
    if (!hasStarted || !isPlaying) return;
    const id = window.setInterval(() => {
      const p = ytPlayerRef.current;
      if (!p) return;
      try {
        const cur = p.getCurrentTime();
        const dur = p.getDuration();
        if (Number.isFinite(cur)) setCurrentTime(cur);
        if (Number.isFinite(dur) && dur > 0) setDuration(dur);
      } catch {
        // ignore transient read issues
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [hasStarted, isPlaying]);

  const startPlayback = useCallback(async () => {
    if (!lesson.videoId || !playerHostRef.current) return;

    setHasStarted(true);
    setIsBuffering(true);
    setIsPausedOverlay(false);
    setIsEnded(false);
    setShowControls(true);

    try {
      const YT = await loadYTApi();
      if (!playerHostRef.current) return;

      destroyPlayer();
      const mountNode = document.createElement('div');
      mountNode.style.width = '100%';
      mountNode.style.height = '100%';
      playerHostRef.current.appendChild(mountNode);

      ytPlayerRef.current = new YT.Player(mountNode, {
        videoId: lesson.videoId,
        host: 'https://www.youtube-nocookie.com',
        playerVars: {
          autoplay: 1,
          controls: 0, // Removes YouTube bottom bar, red scrubber, and YouTube watermark button
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          iv_load_policy: 3,
          rel: 0,
          playsinline: 1,
        },
        events: {
          onReady: (e) => {
            try {
              const dur = e.target.getDuration();
              if (dur > 0) setDuration(dur);
              e.target.playVideo();
            } catch {
              // ignore
            }
          },
          onStateChange: (e) => {
            const state = e.data;
            if (state === 1) {
              // Delay hiding loader briefly so initial fade-out of player chrome is completely covered
              window.setTimeout(() => {
                setIsBuffering(false);
                setIsPlaying(true);
                setIsPausedOverlay(false);
                setIsEnded(false);
              }, 350);
            } else if (state === 2) {
              setIsPlaying(false);
              setIsPausedOverlay(true);
            } else if (state === 0) {
              setIsPlaying(false);
              setIsEnded(true);
            } else if (state === 3) {
              setIsBuffering(true);
            }
          },
          onError: () => {
            setIsBuffering(false);
            setIsPlaying(false);
            setIsPausedOverlay(true);
          },
        },
      });
    } catch {
      setIsBuffering(false);
      setHasStarted(false);
    }
  }, [lesson.videoId, destroyPlayer]);

  const togglePlayPause = () => {
    const p = ytPlayerRef.current;
    if (!p) {
      startPlayback();
      return;
    }
    if (isEnded) {
      p.seekTo(0, true);
      p.playVideo();
      setIsEnded(false);
      setIsPausedOverlay(false);
      return;
    }
    if (isPlaying) {
      p.pauseVideo();
      setIsPlaying(false);
      setIsPausedOverlay(true);
    } else {
      p.playVideo();
      setIsPausedOverlay(false);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setCurrentTime(val);
    ytPlayerRef.current?.seekTo(val, true);
  };

  const toggleMute = () => {
    const p = ytPlayerRef.current;
    if (!p) return;
    if (isMuted) {
      p.unMute();
      setIsMuted(false);
    } else {
      p.mute();
      setIsMuted(true);
    }
  };

  const cycleSpeed = () => {
    const next: 1 | 1.25 | 1.5 = playbackRate === 1 ? 1.25 : playbackRate === 1.25 ? 1.5 : 1;
    setPlaybackRate(next);
    ytPlayerRef.current?.setPlaybackRate(next);
  };

  const toggleFullscreen = async () => {
    const nextState = !isFullscreen;
    setIsFullscreen(nextState);
    setShowControls(true);

    if (!stageRef.current) return;
    try {
      if (nextState && !document.fullscreenElement && stageRef.current.requestFullscreen) {
        await stageRef.current.requestFullscreen();
      } else if (!nextState && document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Full-viewport fixed theater mode remains active even when iframe blocks native Fullscreen API
    }
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <section className="cyber-card overflow-hidden p-4 sm:p-6 space-y-4">
      {/* Title & Metadata Placed Cleanly Above the Player */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#0B5FFF] uppercase tracking-wider">
            <span>
              {headerLabel || `Casharka ${String(epNum).padStart(2, '0')} ka mid ah ${allLessons.length}`}
            </span>
            <span className="text-[#94A3B8]">·</span>
            <span className="text-[#5A6B89] normal-case font-semibold">{lesson.duration}</span>
            {lesson.levelTag && (
              <>
                <span className="text-[#94A3B8]">·</span>
                <span className="text-[#0E9F6E] normal-case font-semibold">{lesson.levelTag}</span>
              </>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] leading-snug">
            {lesson.title}
          </h2>
          {lesson.subtitle && (
            <p className="text-xs sm:text-sm text-[#5A6B89]">{lesson.subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenSlides && (
            <button
              type="button"
              onClick={onOpenSlides}
              className="px-3.5 py-2 rounded-xl bg-[#EFF4FD] border border-[#0B5FFF]/25 text-xs font-bold text-[#0B5FFF] hover:bg-[#E2EBFA] flex items-center gap-1.5 min-h-[40px]"
            >
              <BookOpen className="w-4 h-4" />
              Slides & Lab-ka Casharkan
            </button>
          )}

          {hasStarted && (
            <button
              type="button"
              onClick={() => {
                destroyPlayer();
                setHasStarted(false);
                setIsPlaying(false);
                setIsPausedOverlay(false);
                setIsEnded(false);
              }}
              className="px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-[#5A6B89] hover:text-[#0F172A] flex items-center gap-1.5 min-h-[40px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Sawirka Hore
            </button>
          )}

          {onClosePlayer && (
            <button
              type="button"
              onClick={onClosePlayer}
              aria-label="Xidh muuqaalka oo ku noqo liiska"
              className="px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-[#5A6B89] hover:text-[#0F172A] flex items-center gap-1.5 min-h-[40px]"
            >
              <X className="w-4 h-4" />
              {closeLabel || 'Liiska'}
            </button>
          )}
        </div>
      </div>

      {/* Custom Branded CyberHub Video Theater (Supports Fullscreen / Expanded Viewport) */}
      <div
        ref={stageRef}
        onMouseEnter={() => setShowControls(true)}
        onMouseMove={() => setShowControls(true)}
        className={
          isFullscreen
            ? 'fixed inset-0 z-[90] w-screen h-screen bg-[#040D26] flex items-center justify-center select-none overflow-hidden'
            : 'relative aspect-video w-full rounded-2xl overflow-hidden bg-[#040D26] border border-[#E2E8F0] shadow-lg select-none'
        }
      >
        {/* Top Bar Inside Expanded Fullscreen Mode */}
        {isFullscreen && (
          <div className="absolute top-0 inset-x-0 z-40 px-4 sm:px-6 py-3 bg-gradient-to-b from-[#040D26]/90 to-transparent flex items-center justify-between gap-3">
            <div className="text-xs sm:text-sm font-bold text-white truncate">
              {lesson.title}
            </div>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 min-h-[36px]"
            >
              <Minimize2 className="w-4 h-4" />
              Yaree
            </button>
          </div>
        )}

        {/* 16:9 Stage Wrapper keeps aspect ratio perfect in both normal and expanded fullscreen modes */}
        <div
          className={
            isFullscreen
              ? 'relative w-[min(100vw,calc(100vh*16/9))] h-[min(100vh,calc(100vw*9/16))] overflow-hidden'
              : 'relative w-full h-full overflow-hidden'
          }
        >
          {/* Iframe Container (slightly oversized & pointer-events disabled so YouTube hover/click branding cannot show) */}
          <div
            ref={playerHostRef}
            className={`absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-300 ${
              hasStarted ? 'opacity-100 scale-[1.03]' : 'opacity-0'
            }`}
          />
        </div>

        {/* Before Start: Custom Non-YouTube Poster */}
        {!hasStarted && (
          <div className="absolute inset-0 z-20">
            <LessonCoverPoster
              lesson={lesson}
              index={currentIdx}
              size="lg"
              onClick={startPlayback}
            />
          </div>
        )}

        {/* Transparent Interactive Shield While Playing (Blocks hover cards & toggles play/pause on click) */}
        {hasStarted && !isPausedOverlay && !isEnded && (
          <button
            type="button"
            onClick={togglePlayPause}
            aria-label={isPlaying ? 'Jooji muuqaalka' : 'Sii wad muuqaalka'}
            className="absolute inset-0 z-10 w-full h-full bg-transparent cursor-pointer focus:outline-none"
          />
        )}

        {/* Initial Buffering Overlay (Conceals initial player load cleanly) */}
        {hasStarted && isBuffering && (
          <div className="absolute inset-0 z-20 bg-[#040D26] flex flex-col items-center justify-center gap-3 text-white">
            <Loader2 className="w-10 h-10 text-[#38BDF8] animate-spin" />
            <span className="text-xs font-semibold text-white/85 tracking-wide">
              Waa la diyaarinayaa casharka...
            </span>
          </div>
        )}

        {/* Custom CyberHub Pause Overlay (Covers YouTube "More videos" pause cards completely) */}
        {hasStarted && isPausedOverlay && !isBuffering && !isEnded && (
          <div
            onClick={togglePlayPause}
            className="absolute inset-0 z-20 cursor-pointer flex items-center justify-center bg-[#040D26]/80 backdrop-blur-[2px]"
          >
            <div className="flex flex-col items-center gap-3">
              <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-[#0B5FFF] to-[#1677FF] text-white flex items-center justify-center shadow-2xl ring-4 ring-white/25 hover:scale-105 transition-transform">
                <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-white ml-0.5" />
              </span>
              <span className="text-xs font-bold text-white/90 tracking-wide">
                Guji si aad u sii waddo casharka
              </span>
            </div>
          </div>
        )}

        {/* Custom CyberHub End Screen (Covers YouTube end recommendations completely) */}
        {hasStarted && isEnded && (
          <div className="absolute inset-0 z-20 bg-[#040D26]/95 flex flex-col items-center justify-center p-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#0E9F6E]/20 border border-[#0E9F6E]/40 text-[#34D399] flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="space-y-1 max-w-md">
              <div className="text-xs font-bold text-[#38BDF8] uppercase tracking-wider">
                Casharku Waa Dhammaaday
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-white">{lesson.title}</h3>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={togglePlayPause}
                className="px-4 py-2.5 rounded-xl bg-white/15 border border-white/20 text-white text-xs font-bold hover:bg-white/25 flex items-center gap-1.5 min-h-[42px]"
              >
                <RotateCcw className="w-4 h-4" />
                Ku Celi
              </button>
              {nextLesson && (
                <button
                  type="button"
                  onClick={() => onSelectLesson(nextLesson)}
                  className="px-5 py-2.5 rounded-xl cyber-gradient-btn text-white text-xs font-bold flex items-center gap-1.5 min-h-[42px]"
                >
                  Muuqaalka Xiga
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Custom CyberHub Control Bar (Replaces YouTube controls completely) */}
        {hasStarted && (
          <div
            className={`absolute inset-x-0 bottom-0 z-30 px-3 sm:px-4 pt-8 pb-2.5 bg-gradient-to-t from-[#040D26]/95 via-[#040D26]/75 to-transparent transition-opacity duration-200 ${
              showControls || isPausedOverlay ? 'opacity-100' : 'opacity-0 hover:opacity-100'
            }`}
          >
            {/* Interactive Progress Bar */}
            <div className="relative flex items-center mb-2">
              <div className="w-full h-1.5 rounded-full bg-white/20 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#38BDF8] to-[#0B5FFF]"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(1, duration)}
                step={0.5}
                value={currentTime}
                onChange={handleSeek}
                aria-label="Seek video progress"
                className="absolute inset-0 w-full opacity-0 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between gap-2 text-white">
              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={togglePlayPause}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  className="w-8 h-8 rounded-lg bg-[#0B5FFF] hover:bg-[#1677FF] flex items-center justify-center transition-colors"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 fill-white" />
                  ) : (
                    <Play className="w-4 h-4 fill-white ml-0.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'Unmute' : 'Mute'}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>

                <span className="text-[11px] sm:text-xs font-mono text-white/90 tabular-nums">
                  {formatSec(currentTime)} / {duration > 0 ? formatSec(duration) : lesson.duration}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={cycleSpeed}
                  className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-mono font-bold text-[#38BDF8] transition-colors min-h-[34px]"
                >
                  {playbackRate}x
                </button>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? 'Yaree shaashadda' : 'Ballaadhi shaashadda'}
                  className="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold flex items-center gap-1.5 transition-colors min-h-[34px]"
                >
                  {isFullscreen ? (
                    <>
                      <Minimize2 className="w-4 h-4" />
                      <span className="hidden sm:inline">Yaree</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-4 h-4" />
                      <span className="hidden sm:inline">Ballaadhi</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Sequential Navigation Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!prevLesson}
            onClick={() => prevLesson && onSelectLesson(prevLesson)}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-bold text-[#0F172A] hover:border-[#0B5FFF] disabled:opacity-40 flex items-center justify-center gap-1.5 min-h-[44px]"
          >
            <ChevronLeft className="w-4 h-4" />
            Muuqaalkii Hore
          </button>

          <button
            type="button"
            disabled={!nextLesson}
            onClick={() => nextLesson && onSelectLesson(nextLesson)}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl cyber-gradient-btn text-white text-xs font-bold disabled:opacity-40 flex items-center justify-center gap-1.5 min-h-[44px]"
          >
            Muuqaalka Xiga
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {!hideCompleteButton && (
          <button
            type="button"
            onClick={onToggleComplete}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 min-h-[44px] transition-colors ${
              isCompleted
                ? 'bg-[#ECFDF5] border border-[#0E9F6E]/40 text-[#0E9F6E]'
                : 'bg-[#EFF4FD] border border-[#0B5FFF]/30 text-[#0B5FFF] hover:bg-[#E2EBFA]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {isCompleted ? 'Casharkan Waad Dhammaysay ✓' : 'Calaamadee in La Dhammeeyay'}
          </button>
        )}
      </div>
    </section>
  );
};
