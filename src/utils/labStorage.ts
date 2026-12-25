import { AchievementBadge, LabUserProgress, SkillRankLevel, VirtualLabDefinition } from '../types';
import defaultVirtualLabsJson from '../data/virtualLabs.json';

const PROGRESS_STORAGE_KEY = 'cyberhub_virtual_labs_progress_v1';
const ADMIN_LABS_STORAGE_KEY = 'cyberhub_virtual_labs_catalog_v1';

export const ACHIEVEMENT_BADGES: AchievementBadge[] = [
  {
    id: 'badge-mobile-guardian',
    title: 'Mobile Guardian',
    description: 'Completed the Android Mobile Security & Spyware Lab.',
    category: 'Android Mobile',
    labId: 'vlab-android',
  },
  {
    id: 'badge-windows-defender',
    title: 'Windows Triage Analyst',
    description: 'Remediated processes, Event Logs & Firewall in Windows Lab.',
    category: 'Windows Security',
    labId: 'vlab-windows',
  },
  {
    id: 'badge-wireless-auditor',
    title: 'Wireless Security Auditor',
    description: 'Spotted Rogue Evil Twin AP & hardened router to WPA3-SAE.',
    category: 'WiFi & Wireless',
    labId: 'vlab-wifi',
  },
  {
    id: 'badge-kali-operator',
    title: 'Kali Shell Operator',
    description: 'Mastered Linux CLI navigation, networking & Bash scripting.',
    category: 'Kali Linux',
    labId: 'vlab-linux',
  },
  {
    id: 'badge-owasp-breaker',
    title: 'OWASP Defender',
    description: 'Exploited & patched SQLi, XSS, and IDOR vulnerabilities.',
    category: 'Web Security',
    labId: 'vlab-web',
  },
  {
    id: 'badge-packet-hunter',
    title: 'Packet & Firewall Engineer',
    description: 'Audited DNS beacons & secured enterprise firewall topology.',
    category: 'Network Security',
    labId: 'vlab-network',
  },
  {
    id: 'badge-forensic-investigator',
    title: 'Forensic Investigator',
    description: 'Reconstructed disk artifacts, hashes & attack timelines.',
    category: 'Digital Forensics',
    labId: 'vlab-forensics',
  },
  {
    id: 'badge-phish-spotter',
    title: 'Phish Hunter',
    description: 'Scored 100% detecting spoofed headers & fake login pages.',
    category: 'Social Engineering',
    labId: 'vlab-phishing',
  },
  {
    id: 'badge-cloud-architect',
    title: 'Cloud Security Guardian',
    description: 'Enforced IAM least privilege & locked down public cloud buckets.',
    category: 'Cloud Security',
    labId: 'vlab-cloud',
  },
  {
    id: 'badge-xp-1000',
    title: 'Cyber Practitioner',
    description: 'Reached 1,000 XP across hands-on CyberHub virtual labs.',
    category: 'Milestone',
    xpRequired: 1000,
  },
];

export function getSkillRankFromXP(xp: number): {
  rank: SkillRankLevel;
  nextRank: SkillRankLevel | null;
  nextThreshold: number;
  progressPct: number;
} {
  if (xp >= 3000) {
    return { rank: 'Expert', nextRank: null, nextThreshold: 3000, progressPct: 100 };
  }
  if (xp >= 1500) {
    return {
      rank: 'Advanced',
      nextRank: 'Expert',
      nextThreshold: 3000,
      progressPct: Math.round(((xp - 1500) / 1500) * 100),
    };
  }
  if (xp >= 500) {
    return {
      rank: 'Intermediate',
      nextRank: 'Advanced',
      nextThreshold: 1500,
      progressPct: Math.round(((xp - 500) / 1000) * 100),
    };
  }
  return {
    rank: 'Beginner',
    nextRank: 'Intermediate',
    nextThreshold: 500,
    progressPct: Math.round((xp / 500) * 100),
  };
}

export function getDefaultProgress(): LabUserProgress {
  const today = new Date().toISOString().slice(0, 10);
  return {
    xp: 280,
    streakDays: 3,
    lastActiveDate: today,
    completedLabIds: [],
    completedMissionIds: {},
    passedAssessments: [],
    earnedBadgeIds: [],
    dailyChallengeCompletedDate: null,
    weeklyCompletedCount: 1,
    simulatorResetCounters: {},
  };
}

export function loadLabProgress(): LabUserProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return getDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<LabUserProgress> | null;
    if (!parsed || typeof parsed !== 'object') return getDefaultProgress();
    return {
      ...getDefaultProgress(),
      ...parsed,
      completedLabIds: Array.isArray(parsed.completedLabIds) ? parsed.completedLabIds : [],
      passedAssessments: Array.isArray(parsed.passedAssessments) ? parsed.passedAssessments : [],
      earnedBadgeIds: Array.isArray(parsed.earnedBadgeIds) ? parsed.earnedBadgeIds : [],
      completedMissionIds:
        parsed.completedMissionIds && typeof parsed.completedMissionIds === 'object'
          ? parsed.completedMissionIds
          : {},
      simulatorResetCounters:
        parsed.simulatorResetCounters && typeof parsed.simulatorResetCounters === 'object'
          ? parsed.simulatorResetCounters
          : {},
    };
  } catch {
    return getDefaultProgress();
  }
}

export function saveLabProgress(progress: LabUserProgress): void {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota errors in restricted sandboxes
  }
}

export function loadVirtualLabsCatalog(): VirtualLabDefinition[] {
  const defaults = defaultVirtualLabsJson as VirtualLabDefinition[];
  try {
    const raw = localStorage.getItem(ADMIN_LABS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as VirtualLabDefinition[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaults;
  } catch {
    return defaults;
  }
}

export function saveVirtualLabsCatalog(labs: VirtualLabDefinition[]): void {
  try {
    localStorage.setItem(ADMIN_LABS_STORAGE_KEY, JSON.stringify(labs));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetVirtualLabsCatalog(): VirtualLabDefinition[] {
  try {
    localStorage.removeItem(ADMIN_LABS_STORAGE_KEY);
  } catch {
    // Ignore
  }
  return defaultVirtualLabsJson as VirtualLabDefinition[];
}
