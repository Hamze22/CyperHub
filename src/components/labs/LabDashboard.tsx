import React, { useMemo, useState } from 'react';
import { FlaskConical, Clock, Search, Shield, Wrench } from 'lucide-react';
import {
  CyberLab,
  LabUserProgress,
  SkillRankLevel,
  VirtualLabDefinition,
} from '../../types';
import { LabProgress } from './LabProgress';
import { LabCard } from './LabCard';
import { AchievementSystem } from './AchievementSystem';
import { PENTEST_TOOLS } from '../../data/tools';

import { LeaderboardEntryRemote } from '../../services/firebaseSync';

interface LabDashboardProps {
  virtualLabs: VirtualLabDefinition[];
  classicLabs: CyberLab[];
  classicCompletedIds: string[];
  progress: LabUserProgress;
  studentName: string;
  isFirebaseSynced?: boolean;
  remoteLeaderboard?: LeaderboardEntryRemote[];
  currentUid?: string;
  onOpenTools?: () => void;
  onLaunchVirtualLab: (lab: VirtualLabDefinition) => void;
  onLaunchClassicLab: (lab: CyberLab) => void;
}

export const LabDashboard: React.FC<LabDashboardProps> = ({
  virtualLabs,
  classicLabs,
  classicCompletedIds,
  progress,
  studentName,
  isFirebaseSynced = false,
  remoteLeaderboard = [],
  currentUid,
  onOpenTools,
  onLaunchVirtualLab,
  onLaunchClassicLab,
}) => {
  const [sectionMode, setSectionMode] = useState<'virtual' | 'classic'>('virtual');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | SkillRankLevel>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const publishedLabs = useMemo(
    () => virtualLabs.filter((l) => l.published !== false),
    [virtualLabs]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(publishedLabs.map((l) => l.category)));
    return ['All', ...unique];
  }, [publishedLabs]);

  const filteredVirtualLabs = useMemo(() => {
    return publishedLabs.filter((lab) => {
      if (categoryFilter !== 'All' && lab.category !== categoryFilter) return false;
      if (difficultyFilter !== 'All' && lab.difficulty !== difficultyFilter) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const match =
          lab.title.toLowerCase().includes(q) ||
          lab.subtitle.toLowerCase().includes(q) ||
          lab.category.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [publishedLabs, categoryFilter, difficultyFilter, searchTerm]);

  return (
    <div className="space-y-6">
      <LabProgress
        progress={progress}
        totalLabsCount={publishedLabs.length}
        isFirebaseSynced={isFirebaseSynced}
      />

      {/* Switcher between Interactive Virtual Simulators, Classic CTF Challenges & Dedicated Pen Test Tools Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSectionMode('virtual')}
            className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${
              sectionMode === 'virtual'
                ? 'cyber-gradient-btn text-white'
                : 'bg-white border border-[#E2E8F0] text-[#5A6B89] hover:text-[#0F172A]'
            }`}
          >
            <Shield className="w-4 h-4" />
            Interactive Virtual Hacking Labs ({publishedLabs.length})
          </button>
          <button
            type="button"
            onClick={() => setSectionMode('classic')}
            className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${
              sectionMode === 'classic'
                ? 'cyber-gradient-btn text-white'
                : 'bg-white border border-[#E2E8F0] text-[#5A6B89] hover:text-[#0F172A]'
            }`}
          >
            <FlaskConical className="w-4 h-4" />
            Classic CTF &amp; Terminal Challenges ({classicLabs.length})
          </button>
          {onOpenTools && (
            <button
              type="button"
              onClick={onOpenTools}
              className="px-4 py-2 rounded-xl bg-[#EFF4FD] border border-[#0B5FFF]/30 text-[#0B5FFF] hover:bg-[#E2EBFA] text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Wrench className="w-4 h-4" />
              Pen Test Tools ({PENTEST_TOOLS.length})
            </button>
          )}
        </div>

        {sectionMode === 'virtual' && (
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#5A6B89] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search virtual labs..."
              className="w-full h-9 pl-9 pr-3 rounded-xl bg-white border border-[#E2E8F0] text-xs text-[#0F172A] focus:outline-none focus:border-[#0B5FFF]"
            />
          </div>
        )}
      </div>

      {sectionMode === 'virtual' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 ${
                    categoryFilter === cat
                      ? 'bg-[#0B5FFF] text-white'
                      : 'bg-white border border-[#E2E8F0] text-[#5A6B89] hover:text-[#0F172A]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 shrink-0">
              {(['All', 'Beginner', 'Intermediate', 'Advanced', 'Expert'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDifficultyFilter(lvl)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                    difficultyFilter === lvl
                      ? 'bg-[#EFF4FD] text-[#0B5FFF] border border-[#0B5FFF]/40'
                      : 'bg-white border border-[#E2E8F0] text-[#5A6B89]'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredVirtualLabs.length === 0 ? (
                <div className="md:col-span-2 cyber-card p-8 text-center text-xs text-[#5A6B89]">
                  No published labs match your current filter.
                </div>
              ) : (
                filteredVirtualLabs.map((lab) => {
                  const completedCount = (progress.completedMissionIds[lab.id] || []).length;
                  const isCompleted = progress.completedLabIds.includes(lab.id);
                  return (
                    <LabCard
                      key={lab.id}
                      lab={lab}
                      completedMissionCount={completedCount}
                      isCompleted={isCompleted}
                      onLaunch={onLaunchVirtualLab}
                    />
                  );
                })
              )}
            </div>

            <aside className="lg:col-span-4">
              <AchievementSystem
                progress={progress}
                studentName={studentName}
                remoteLeaderboard={remoteLeaderboard}
                currentUid={currentUid}
              />
            </aside>
          </div>
        </div>
      )}

      {sectionMode === 'classic' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            {classicLabs.map((lab) => {
              const completed = classicCompletedIds.includes(lab.id);
              return (
                <div key={lab.id} className="cyber-card p-5 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#0B5FFF] font-semibold">{lab.category}</span>
                      <span className="text-[#D97706] font-semibold tabular-nums">
                        {lab.points} pts
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#0F172A]">{lab.title}</h3>
                    <p className="text-xs text-[#5A6B89] line-clamp-2">{lab.description}</p>
                    <div className="text-[11px] text-[#5A6B89] flex items-center gap-3 pt-1">
                      <span>{lab.difficulty}</span>
                      <span className="flex items-center gap-1 tabular-nums">
                        <Clock className="w-3 h-3" /> {lab.duration}
                      </span>
                      {completed && <span className="text-[#0E9F6E] font-semibold">Completed</span>}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onLaunchClassicLab(lab)}
                    className="w-full py-2.5 rounded-xl cyber-gradient-btn text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <FlaskConical className="w-3.5 h-3.5" />
                    {completed ? 'Review Challenge' : 'Start Challenge'}
                  </button>
                </div>
              );
            })}
          </div>

          <aside className="lg:col-span-4">
            <AchievementSystem
              progress={progress}
              studentName={studentName}
              remoteLeaderboard={remoteLeaderboard}
              currentUid={currentUid}
            />
          </aside>
        </div>
      )}
    </div>
  );
};
