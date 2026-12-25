import React from 'react';
import {
  Smartphone,
  Monitor,
  Wifi,
  Terminal,
  Globe,
  Network,
  FileSearch,
  MailWarning,
  Cloud,
  CheckCircle2,
  Clock,
  Play,
} from 'lucide-react';
import { VirtualLabDefinition, VirtualLabSimulatorType } from '../../types';

interface LabCardProps {
  lab: VirtualLabDefinition;
  completedMissionCount: number;
  isCompleted: boolean;
  onLaunch: (lab: VirtualLabDefinition) => void;
}

export function getSimulatorIcon(sim: VirtualLabSimulatorType) {
  switch (sim) {
    case 'android':
      return Smartphone;
    case 'windows':
      return Monitor;
    case 'wifi':
      return Wifi;
    case 'linux':
      return Terminal;
    case 'web':
      return Globe;
    case 'network':
      return Network;
    case 'forensics':
      return FileSearch;
    case 'phishing':
      return MailWarning;
    case 'cloud':
      return Cloud;
  }
}

export const LabCard: React.FC<LabCardProps> = ({
  lab,
  completedMissionCount,
  isCompleted,
  onLaunch,
}) => {
  const Icon = getSimulatorIcon(lab.simulator);
  const totalMissions = lab.missions.length;
  const pct = Math.round((completedMissionCount / Math.max(1, totalMissions)) * 100);

  return (
    <article className="cyber-card p-5 flex flex-col justify-between gap-4 hover:border-[#0B5FFF]/40 transition-colors">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#06184C] text-[#38BDF8] flex items-center justify-center shrink-0">
            <Icon className="w-5 h-5" />
          </div>
          <div className="text-xs font-semibold tabular-nums text-right">
            {isCompleted ? (
              <span className="inline-flex items-center gap-1 text-[#0E9F6E]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Completed
              </span>
            ) : (
              <span className="text-[#0B5FFF]">{lab.xpReward} XP</span>
            )}
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#5A6B89]">
            <span className="text-[#0B5FFF]">{lab.category}</span>
            <span aria-hidden="true">·</span>
            <span>{lab.difficulty}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Clock className="w-3 h-3" />
              {lab.duration}
            </span>
          </div>
          <h3 className="text-base font-bold text-[#0F172A] leading-snug">{lab.title}</h3>
          <p className="text-xs text-[#5A6B89] leading-relaxed line-clamp-2">{lab.subtitle}</p>
        </div>
      </div>

      <div className="space-y-3 pt-1">
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] font-semibold text-[#5A6B89] tabular-nums">
            <span>Missions Progress</span>
            <span className="text-[#0F172A]">
              {completedMissionCount}/{totalMissions} ({pct}%)
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#EFF4FD] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#0B5FFF] to-[#0E9F6E] transition-all duration-300"
              style={{ width: `${Math.max(4, pct)}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => onLaunch(lab)}
          className="w-full py-2.5 px-4 rounded-xl cyber-gradient-btn text-white text-xs font-bold flex items-center justify-center gap-1.5 min-h-[42px]"
        >
          <Play className="w-3.5 h-3.5" />
          {isCompleted ? 'Review Lab' : completedMissionCount > 0 ? 'Continue Lab' : 'Start Lab'}
        </button>
      </div>
    </article>
  );
};
