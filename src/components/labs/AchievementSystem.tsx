import React from 'react';
import { Award, Trophy, Lock, CheckCircle2 } from 'lucide-react';
import { ACHIEVEMENT_BADGES } from '../../utils/labStorage';
import { CTF_LEADERBOARD_SAMPLE } from '../../data/labs';
import { LabUserProgress } from '../../types';

import { LeaderboardEntryRemote } from '../../services/firebaseSync';

interface AchievementSystemProps {
  progress: LabUserProgress;
  studentName: string;
  remoteLeaderboard?: LeaderboardEntryRemote[];
  currentUid?: string;
}

export const AchievementSystem: React.FC<AchievementSystemProps> = ({
  progress,
  studentName,
  remoteLeaderboard = [],
  currentUid,
}) => {
  const peerRows = [
    ...remoteLeaderboard
      .filter((row) => row.uid !== currentUid)
      .map((row) => ({
        name: row.name,
        country: row.country || 'SO',
        xp: row.xp,
        solved: row.solved,
        isMe: false,
      })),
    ...CTF_LEADERBOARD_SAMPLE.filter((row) => !row.name.includes('(You)')).map((row) => ({
      name: row.name,
      country: row.country,
      xp: row.points,
      solved: row.solved,
      isMe: false,
    })),
  ].filter(
    (row, idx, arr) =>
      arr.findIndex((other) => other.name.toLowerCase() === row.name.toLowerCase()) === idx
  );

  const dynamicBoard = [
    ...peerRows,
    {
      name: `${studentName} (You)`,
      country: 'SO',
      xp: progress.xp,
      solved: progress.completedLabIds.length,
      isMe: true,
    },
  ]
    .sort((a, b) => b.xp - a.xp)
    .slice(0, 8)
    .map((entry, idx) => ({ ...entry, rank: idx + 1 }));

  return (
    <div className="space-y-5">
      {/* Live Global Leaderboard */}
      <div className="cyber-card p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#D97706]" />
            Global Lab Leaderboard
          </h2>
          <span className="text-[11px] font-semibold text-[#5A6B89] tabular-nums">Live XP</span>
        </div>

        <div className="space-y-2">
          {dynamicBoard.map((row) => (
            <div
              key={row.name}
              className={`p-3 rounded-xl flex items-center justify-between text-xs border ${
                row.isMe
                  ? 'bg-[#EFF4FD] border-[#0B5FFF]/35'
                  : 'bg-[#F8FAFC] border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-6 h-6 rounded-lg font-bold flex items-center justify-center tabular-nums shrink-0 ${
                    row.isMe ? 'bg-[#0B5FFF] text-white' : 'bg-white text-[#0B5FFF] border border-[#E2E8F0]'
                  }`}
                >
                  {row.rank}
                </span>
                <div className="min-w-0">
                  <div className="font-bold text-[#0F172A] truncate">{row.name}</div>
                  <div className="text-[11px] text-[#5A6B89] tabular-nums">
                    {row.solved} labs · {row.country}
                  </div>
                </div>
              </div>
              <div className="font-mono font-bold text-[#0E9F6E] tabular-nums">{row.xp} XP</div>
            </div>
          ))}
        </div>
      </div>

      {/* Achievement Badges */}
      <div className="cyber-card p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
            <Award className="w-4 h-4 text-[#0B5FFF]" />
            Achievement Badges
          </h2>
          <span className="text-[11px] font-semibold text-[#5A6B89] tabular-nums">
            {progress.earnedBadgeIds.length}/{ACHIEVEMENT_BADGES.length}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
          {ACHIEVEMENT_BADGES.map((badge) => {
            const unlocked = progress.earnedBadgeIds.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`p-3 rounded-xl border flex items-start gap-3 transition-colors ${
                  unlocked
                    ? 'bg-[#ECFDF5] border-[#0E9F6E]/30'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] opacity-75'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    unlocked ? 'bg-[#0E9F6E] text-white' : 'bg-[#E2E8F0] text-[#5A6B89]'
                  }`}
                >
                  {unlocked ? <CheckCircle2 className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0F172A]">{badge.title}</div>
                  <div className="text-[11px] text-[#5A6B89] leading-snug">{badge.description}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
