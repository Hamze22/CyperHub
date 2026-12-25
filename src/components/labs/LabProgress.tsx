import React from 'react';
import { Flame, Zap, Target, Calendar, ShieldCheck, Database } from 'lucide-react';
import { LabUserProgress } from '../../types';
import { getSkillRankFromXP } from '../../utils/labStorage';

interface LabProgressProps {
  progress: LabUserProgress;
  totalLabsCount: number;
  isFirebaseSynced?: boolean;
}

export const LabProgress: React.FC<LabProgressProps> = ({
  progress,
  totalLabsCount,
  isFirebaseSynced = false,
}) => {
  const rankInfo = getSkillRankFromXP(progress.xp);
  const today = new Date().toISOString().slice(0, 10);
  const dailyDone = progress.dailyChallengeCompletedDate === today;

  return (
    <section className="rounded-3xl cyber-hero-blue p-5 sm:p-7 text-white space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#7DD3FC]">
            <span>Isolated Virtual Hacking Labs</span>
            <span aria-hidden="true">·</span>
            <span>Browser-Based Sandbox</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Database className="w-3.5 h-3.5" />
              {isFirebaseSynced ? 'Firebase Synced' : 'Firebase + LocalStorage'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
            CyberHub Practical Hacking & Defense Labs
          </h1>
          <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
            Practice ethical hacking safely across interactive Android, Windows, WiFi, Kali Linux, Web Apps, Networks, Digital Forensics, Phishing, and Cloud environments.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
          <div className="rounded-2xl bg-white/10 border border-white/15 px-3.5 py-3">
            <div className="text-[11px] text-[#BAE6FD] flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-[#38BDF8]" />
              Total XP
            </div>
            <div className="text-xl font-extrabold text-white tabular-nums mt-0.5">
              {progress.xp.toLocaleString()}
            </div>
          </div>

          <div className="rounded-2xl bg-white/10 border border-white/15 px-3.5 py-3">
            <div className="text-[11px] text-[#BAE6FD] flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#34D399]" />
              Skill Rank
            </div>
            <div className="text-lg font-extrabold text-[#34D399] mt-0.5">{rankInfo.rank}</div>
          </div>

          <div className="rounded-2xl bg-white/10 border border-white/15 px-3.5 py-3">
            <div className="text-[11px] text-[#BAE6FD] flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-[#FBBF24]" />
              Streak
            </div>
            <div className="text-xl font-extrabold text-white tabular-nums mt-0.5">
              {progress.streakDays}d
            </div>
          </div>

          <div className="rounded-2xl bg-white/10 border border-white/15 px-3.5 py-3">
            <div className="text-[11px] text-[#BAE6FD] flex items-center gap-1">
              <Target className="w-3.5 h-3.5 text-[#38BDF8]" />
              Labs Done
            </div>
            <div className="text-xl font-extrabold text-white tabular-nums mt-0.5">
              {progress.completedLabIds.length}/{totalLabsCount}
            </div>
          </div>
        </div>
      </div>

      {/* Rank Ladder + Daily/Weekly Missions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-2 border-t border-white/15 items-center">
        <div className="lg:col-span-6 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-white/90 tabular-nums">
            <span>
              Rank Path: <strong>{rankInfo.rank}</strong>
              {rankInfo.nextRank ? ` -> ${rankInfo.nextRank} (${rankInfo.nextThreshold} XP)` : ' (Max Tier)'}
            </span>
            <span className="font-bold text-[#7DD3FC]">{rankInfo.progressPct}%</span>
          </div>
          <div className="h-2 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#38BDF8] to-[#34D399] transition-all duration-300"
              style={{ width: `${Math.max(5, rankInfo.progressPct)}%` }}
            />
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-wrap gap-3 lg:justify-end text-xs">
          <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-2 flex items-center gap-2">
            <Target className="w-4 h-4 text-[#38BDF8]" />
            <span>
              Daily Challenge:{' '}
              <strong className={dailyDone ? 'text-[#34D399]' : 'text-[#FBBF24]'}>
                {dailyDone ? 'Completed (+50 XP)' : 'Complete 1 Mission Today'}
              </strong>
            </span>
          </div>

          <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-2 flex items-center gap-2 tabular-nums">
            <Calendar className="w-4 h-4 text-[#7DD3FC]" />
            <span>
              Weekly Mission:{' '}
              <strong className="text-white">{Math.min(3, progress.weeklyCompletedCount)}/3 Labs</strong>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
