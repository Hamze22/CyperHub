import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Terminal,
  Lightbulb,
  Flag,
  RotateCcw,
  Laptop,
  Award,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { runSimulatedCommand } from '../../data/terminal';
import { LabMission, LabUserProgress, VirtualLabDefinition } from '../../types';
import {
  loadLabProgress,
  loadVirtualLabsCatalog,
  saveLabProgress,
} from '../../utils/labStorage';
import {
  fetchLabProgressFromFirestore,
  fetchLeaderboardFromFirestore,
  LeaderboardEntryRemote,
  saveLabProgressToFirestore,
} from '../../services/firebaseSync';
import { testConnection } from '../../firebase';
import { LabDashboard } from './LabDashboard';
import { MissionPanel } from './MissionPanel';
import { ErrorBoundary } from '../ui/ErrorBoundary';

const AndroidSimulator = lazy(() =>
  import('./simulators/AndroidSimulator').then((m) => ({ default: m.AndroidSimulator }))
);
const WindowsSimulator = lazy(() =>
  import('./simulators/WindowsSimulator').then((m) => ({ default: m.WindowsSimulator }))
);
const WifiSimulator = lazy(() =>
  import('./simulators/WifiSimulator').then((m) => ({ default: m.WifiSimulator }))
);
const LinuxTerminal = lazy(() =>
  import('./simulators/LinuxTerminal').then((m) => ({ default: m.LinuxTerminal }))
);
const WebSecurityLab = lazy(() =>
  import('./simulators/WebSecurityLab').then((m) => ({ default: m.WebSecurityLab }))
);
const NetworkSimulator = lazy(() =>
  import('./simulators/NetworkSimulator').then((m) => ({ default: m.NetworkSimulator }))
);
const ForensicsLab = lazy(() =>
  import('./simulators/ForensicsLab').then((m) => ({ default: m.ForensicsLab }))
);
const PhishingLab = lazy(() =>
  import('./simulators/PhishingLab').then((m) => ({ default: m.PhishingLab }))
);
const CloudSecurityLab = lazy(() =>
  import('./simulators/CloudSecurityLab').then((m) => ({ default: m.CloudSecurityLab }))
);

export const CyberLabsView: React.FC = () => {
  const {
    currentPage,
    labs: classicLabs,
    selectedLab,
    openLabDetail,
    completedLabIds: classicCompletedIds,
    startLab,
    submitLabAnswer,
    navigate,
    openTerminalWithEnv,
    user,
    firebaseUser,
    issueCertificate,
  } = useApp();

  const [virtualLabs, setVirtualLabs] = useState<VirtualLabDefinition[]>(loadVirtualLabsCatalog);
  const [progress, setProgress] = useState<LabUserProgress>(loadLabProgress);
  const [remoteLeaderboard, setRemoteLeaderboard] = useState<LeaderboardEntryRemote[]>([]);
  const [activeVirtualLab, setActiveVirtualLab] = useState<VirtualLabDefinition | null>(null);
  const [mobilePane, setMobilePane] = useState<'env' | 'missions'>('env');
  const [autoReadyFlags, setAutoReadyFlags] = useState<Record<string, boolean>>({});

  // Classic Lab Detail local state (preserved for existing CYBER_LABS links)
  const [answerInput, setAnswerInput] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [showHints, setShowHints] = useState(false);
  const [checkedSteps, setCheckedSteps] = useState<string[]>([]);
  const [labCmdInput, setLabCmdInput] = useState('');
  const [labConsoleLines, setLabConsoleLines] = useState<{ cmd: string; out: string }[]>([]);

  useEffect(() => {
    setVirtualLabs(loadVirtualLabsCatalog());
  }, [currentPage]);

  useEffect(() => {
    let active = true;
    const hydrateFromFirebase = async () => {
      const reachable = await testConnection();
      if (!active || !reachable) return;

      try {
        const board = await fetchLeaderboardFromFirestore();
        if (active && board.length > 0) {
          setRemoteLeaderboard(board);
        }
      } catch {
        // Ignore if leaderboard rules/collection unavailable
      }

      if (!firebaseUser) return;
      try {
        const remoteProg = await fetchLabProgressFromFirestore(firebaseUser.uid);
        if (!active) return;
        if (remoteProg) {
          setProgress((prev) => {
            const mergedCompletedMissions: Record<string, string[]> = {
              ...prev.completedMissionIds,
            };
            for (const [labId, list] of Object.entries(remoteProg.completedMissionIds || {})) {
              mergedCompletedMissions[labId] = Array.from(
                new Set([...(mergedCompletedMissions[labId] || []), ...list])
              );
            }
            const merged: LabUserProgress = {
              ...prev,
              ...remoteProg,
              xp: Math.max(prev.xp, remoteProg.xp),
              streakDays: Math.max(prev.streakDays, remoteProg.streakDays),
              weeklyCompletedCount: Math.max(
                prev.weeklyCompletedCount,
                remoteProg.weeklyCompletedCount
              ),
              completedLabIds: Array.from(
                new Set([...prev.completedLabIds, ...remoteProg.completedLabIds])
              ),
              passedAssessments: Array.from(
                new Set([...prev.passedAssessments, ...remoteProg.passedAssessments])
              ),
              earnedBadgeIds: Array.from(
                new Set([...prev.earnedBadgeIds, ...remoteProg.earnedBadgeIds])
              ),
              completedMissionIds: mergedCompletedMissions,
            };
            saveLabProgress(merged);
            return merged;
          });
        }
      } catch {
        // Fall back to localStorage cleanly
      }
    };
    void hydrateFromFirebase();
    return () => {
      active = false;
    };
  }, [firebaseUser]);

  useEffect(() => {
    setAnswerInput('');
    setFeedback(null);
    setShowHints(false);
    setCheckedSteps([]);
    setLabCmdInput('');
    setLabConsoleLines([]);
  }, [selectedLab?.id]);

  const updateProgress = useCallback(
    (updater: (prev: LabUserProgress) => LabUserProgress) => {
      setProgress((prev) => {
        const next = updater(prev);
        saveLabProgress(next);
        if (firebaseUser) {
          void testConnection().then((reachable) => {
            if (!reachable) return;
            void saveLabProgressToFirestore(
              firebaseUser.uid,
              next,
              user.fullName,
              user.country || 'SO'
            ).catch(() => {});
          });
        }
        return next;
      });
    },
    [firebaseUser, user.fullName, user.country]
  );

  const handleAutoMissionReady = useCallback((missionId: string, ready: boolean) => {
    setAutoReadyFlags((prev) =>
      prev[missionId] === ready ? prev : { ...prev, [missionId]: ready }
    );
  }, []);

  // Classic Lab Detail route handler (from DashboardHome or Classic CTF challenges)
  if (currentPage === 'lab-detail' && selectedLab) {
    const isCompleted = classicCompletedIds.includes(selectedLab.id);

    const handleRunLabCmd = (raw: string) => {
      const cmd = raw.trim();
      if (!cmd) return;
      const res = runSimulatedCommand(cmd, 'kali');
      setLabConsoleLines((prev) => [...prev, { cmd, out: res.output }]);
      setLabCmdInput('');
    };

    const handleSubmitFlag = (e: React.FormEvent) => {
      e.preventDefault();
      if (!answerInput.trim()) return;
      const ok = submitLabAnswer(selectedLab.id, answerInput);
      setFeedback(
        ok
          ? { ok: true, msg: `Verified! Lab completed (+${selectedLab.points} pts awarded).` }
          : { ok: false, msg: 'Token did not match. Run the sample command or inspect Hints below.' }
      );
    };

    return (
      <div className="space-y-6">
        <button
          onClick={() => navigate('labs')}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#5A6B89] hover:text-[#0F172A]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Cyber Labs
        </button>

        <div className="cyber-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-[#0B5FFF]">
              {selectedLab.category} · {selectedLab.difficulty} · {selectedLab.duration} · {selectedLab.points} pts
            </div>
            <h1 className="text-2xl font-bold text-[#0F172A] mt-1">{selectedLab.title}</h1>
            <p className="text-sm text-[#5A6B89] mt-2 max-w-3xl">{selectedLab.overview}</p>
            <div className="text-xs text-[#5A6B89] mt-2 font-mono">{selectedLab.environmentSpec}</div>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              onClick={() => openTerminalWithEnv('kali')}
              className="px-4 py-2.5 rounded-xl bg-[#EFF4FD] text-xs font-semibold text-[#0F172A] flex items-center gap-1.5"
            >
              <Terminal className="w-4 h-4 text-[#0E9F6E]" />
              Full Terminal
            </button>
            <div
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 ${
                isCompleted ? 'bg-[#0E9F6E]/15 text-[#0E9F6E]' : 'bg-[#0B5FFF]/20 text-[#0B5FFF]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {isCompleted ? 'Completed' : 'In Progress'}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-5">
            <div className="cyber-card p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#0F172A]">Objectives &amp; Instructions</h2>
              <ol className="list-decimal list-inside space-y-1.5 text-xs text-[#5A6B89]">
                {selectedLab.instructions.map((inst) => (
                  <li key={inst}>{inst}</li>
                ))}
              </ol>
              <div className="pt-2 text-xs text-[#5A6B89]">
                Required Tools: <span className="text-[#0B5FFF]">{selectedLab.requiredTools.join(' · ')}</span>
              </div>
            </div>

            <div className="cyber-card p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#0F172A]">Progress Checklist</h3>
              {selectedLab.checklist.map((item) => {
                const checked = checkedSteps.includes(item) || isCompleted;
                return (
                  <label key={item} className="flex items-center gap-2.5 text-xs text-[#5A6B89] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setCheckedSteps((prev) =>
                          prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
                        )
                      }
                    />
                    <span className={checked ? 'line-through text-[#0E9F6E]' : ''}>{item}</span>
                  </label>
                );
              })}
            </div>

            <div className="cyber-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
                  <Flag className="w-4 h-4 text-[#0B5FFF]" />
                  Submit Lab Flag / Answer
                </h3>
                <button
                  onClick={() => setShowHints((v) => !v)}
                  className="text-xs text-[#D97706] flex items-center gap-1 hover:underline"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  {showHints ? 'Hide Hints' : 'Show Hints'}
                </button>
              </div>

              {showHints && (
                <div className="p-3 rounded-xl bg-[#D97706]/10 border border-[#D97706]/30 text-xs text-[#D97706] space-y-1">
                  {selectedLab.hints.map((h) => (
                    <div key={h}>• {h}</div>
                  ))}
                  <div className="font-mono text-[11px] pt-1 text-[#0B5FFF]">
                    Try running: {selectedLab.sampleCommand}
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmitFlag} className="flex gap-2">
                <input
                  type="text"
                  value={answerInput}
                  onChange={(e) => setAnswerInput(e.target.value)}
                  placeholder="Enter discovered CyberHub{...} token"
                  className="flex-1 h-10 px-3.5 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] font-mono text-xs text-[#0F172A]"
                />
                <button type="submit" className="px-4 h-10 rounded-xl cyber-gradient-btn text-white text-xs font-semibold">
                  Submit Answer
                </button>
              </form>

              {feedback && (
                <div className={`text-xs font-medium ${feedback.ok ? 'text-[#0E9F6E]' : 'text-[#D97706]'}`}>
                  {feedback.msg}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 cyber-card overflow-hidden flex flex-col">
            <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
              <span className="text-xs font-semibold text-[#0F172A]">Lab Simulated Console</span>
              <button
                onClick={() => handleRunLabCmd(selectedLab.sampleCommand)}
                className="px-3 py-1 rounded-lg bg-[#EFF4FD] text-[11px] font-mono text-[#0B5FFF] hover:bg-[#E2EBFA]"
              >
                Run: {selectedLab.sampleCommand}
              </button>
            </div>
            <div className="p-4 bg-[#0A1324] font-mono text-xs flex-1 min-h-[340px] space-y-2.5 overflow-y-auto">
              <div className="text-[#94A3B8]">
                Simulated Lab Sandbox active · Target 10.10.10.15 · Type &quot;help&quot; or click Run above.
              </div>
              {labConsoleLines.map((l, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="text-[#22C55E]">
                    kali@cyberhub:~$ <span className="text-white">{l.cmd}</span>
                  </div>
                  <pre className="whitespace-pre-wrap text-[#CBD5E1]">{l.out}</pre>
                </div>
              ))}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleRunLabCmd(labCmdInput);
                }}
                className="flex items-center gap-2 pt-1"
              >
                <span className="text-[#22C55E]">kali@cyberhub:~$</span>
                <input
                  type="text"
                  value={labCmdInput}
                  onChange={(e) => setLabCmdInput(e.target.value)}
                  placeholder="enter lab command..."
                  className="w-full bg-transparent text-white placeholder-[#64748B] focus:outline-none"
                />
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Interactive Virtual Hacking Lab Workspace
  if (activeVirtualLab) {
    const labCompletedMissions = progress.completedMissionIds[activeVirtualLab.id] || [];
    const assessmentPassed = progress.passedAssessments.includes(activeVirtualLab.id);
    const isLabCompleted = progress.completedLabIds.includes(activeVirtualLab.id);
    const resetSignal = progress.simulatorResetCounters[activeVirtualLab.id] || 0;

    const handleSubmitMission = (mission: LabMission, rawAnswer: string) => {
      const normalized = rawAnswer.trim().toLowerCase();
      const validAnswers = [
        mission.expectedAnswer.trim().toLowerCase(),
        ...(mission.acceptedAliases || []).map((a) => a.trim().toLowerCase()),
      ];

      if (!validAnswers.includes(normalized)) {
        return {
          ok: false,
          msg: 'Value did not match expected artifact. Inspect the simulator or view the hint.',
        };
      }

      if (!labCompletedMissions.includes(mission.id)) {
        const today = new Date().toISOString().slice(0, 10);
        updateProgress((prev) => {
          const existing = prev.completedMissionIds[activeVirtualLab.id] || [];
          if (existing.includes(mission.id)) return prev;
          const dailyBonus = prev.dailyChallengeCompletedDate !== today ? 50 : 0;
          const nextXp = prev.xp + mission.xp + dailyBonus;
          const badges = new Set(prev.earnedBadgeIds);
          if (nextXp >= 1000) badges.add('badge-xp-1000');

          return {
            ...prev,
            xp: nextXp,
            lastActiveDate: today,
            dailyChallengeCompletedDate: today,
            earnedBadgeIds: Array.from(badges),
            completedMissionIds: {
              ...prev.completedMissionIds,
              [activeVirtualLab.id]: [...existing, mission.id],
            },
          };
        });
      }

      return { ok: true, msg: `Mission verified (+${mission.xp} XP)!` };
    };

    const handleCompleteAssessment = () => {
      updateProgress((prev) => {
        const alreadyDone = prev.completedLabIds.includes(activeVirtualLab.id);
        const nextBadges = new Set(prev.earnedBadgeIds);
        if (activeVirtualLab.badgeId) nextBadges.add(activeVirtualLab.badgeId);
        const bonusCompletionXp = alreadyDone ? 0 : 100;
        const nextXp = prev.xp + bonusCompletionXp;
        if (nextXp >= 1000) nextBadges.add('badge-xp-1000');

        return {
          ...prev,
          xp: nextXp,
          completedLabIds: alreadyDone
            ? prev.completedLabIds
            : [...prev.completedLabIds, activeVirtualLab.id],
          passedAssessments: prev.passedAssessments.includes(activeVirtualLab.id)
            ? prev.passedAssessments
            : [...prev.passedAssessments, activeVirtualLab.id],
          earnedBadgeIds: Array.from(nextBadges),
          weeklyCompletedCount: alreadyDone
            ? prev.weeklyCompletedCount
            : prev.weeklyCompletedCount + 1,
        };
      });

      issueCertificate(`Virtual Lab: ${activeVirtualLab.title}`, 100);
    };

    const handleResetSession = () => {
      setAutoReadyFlags({});
      updateProgress((prev) => ({
        ...prev,
        simulatorResetCounters: {
          ...prev.simulatorResetCounters,
          [activeVirtualLab.id]: (prev.simulatorResetCounters[activeVirtualLab.id] || 0) + 1,
        },
      }));
    };

    const renderSimulator = () => {
      switch (activeVirtualLab.simulator) {
        case 'android':
          return (
            <AndroidSimulator
              resetSignal={resetSignal}
              onAutoMissionReady={handleAutoMissionReady}
            />
          );
        case 'windows':
          return (
            <WindowsSimulator
              resetSignal={resetSignal}
              onAutoMissionReady={handleAutoMissionReady}
            />
          );
        case 'wifi':
          return (
            <WifiSimulator
              resetSignal={resetSignal}
              onAutoMissionReady={handleAutoMissionReady}
            />
          );
        case 'linux':
          return (
            <LinuxTerminal
              resetSignal={resetSignal}
              onAutoMissionReady={handleAutoMissionReady}
            />
          );
        case 'web':
          return (
            <WebSecurityLab
              resetSignal={resetSignal}
              onAutoMissionReady={handleAutoMissionReady}
            />
          );
        case 'network':
          return (
            <NetworkSimulator
              resetSignal={resetSignal}
              onAutoMissionReady={handleAutoMissionReady}
            />
          );
        case 'forensics':
          return (
            <ForensicsLab
              resetSignal={resetSignal}
              onAutoMissionReady={handleAutoMissionReady}
            />
          );
        case 'phishing':
          return (
            <PhishingLab
              resetSignal={resetSignal}
              onAutoMissionReady={handleAutoMissionReady}
            />
          );
        case 'cloud':
          return (
            <CloudSecurityLab
              resetSignal={resetSignal}
              onAutoMissionReady={handleAutoMissionReady}
            />
          );
      }
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveVirtualLab(null);
              setAutoReadyFlags({});
            }}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#5A6B89] hover:text-[#0F172A]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Virtual Labs
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetSession}
              className="px-3.5 py-2 rounded-xl bg-white border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#0B5FFF]" />
              Reset Environment
            </button>
            {isLabCompleted && (
              <button
                type="button"
                onClick={() => navigate('certificates')}
                className="px-3.5 py-2 rounded-xl bg-[#ECFDF5] border border-[#0E9F6E]/30 text-xs font-bold text-[#0E9F6E] inline-flex items-center gap-1.5"
              >
                <Award className="w-3.5 h-3.5" />
                Certificate Unlocked
              </button>
            )}
          </div>
        </div>

        {/* Lab Workspace Header */}
        <div className="cyber-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#0B5FFF] tabular-nums">
              <span>{activeVirtualLab.category}</span>
              <span aria-hidden="true">·</span>
              <span>{activeVirtualLab.difficulty}</span>
              <span aria-hidden="true">·</span>
              <span>{activeVirtualLab.duration}</span>
              <span aria-hidden="true">·</span>
              <span>{activeVirtualLab.xpReward} XP</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
              {activeVirtualLab.title}
            </h1>
            <p className="text-xs sm:text-sm text-[#5A6B89] max-w-3xl">
              {activeVirtualLab.subtitle}
            </p>
          </div>
          <div className="text-xs font-bold tabular-nums shrink-0">
            <span className="text-[#5A6B89]">Missions Verified: </span>
            <span className="text-[#0B5FFF]">
              {labCompletedMissions.length}/{activeVirtualLab.missions.length}
            </span>
          </div>
        </div>

        {activeVirtualLab.heavyDesktopRecommended && (
          <div className="lg:hidden p-3.5 rounded-2xl bg-[#EFF4FD] border border-[#0B5FFF]/25 text-xs text-[#0F172A] flex items-start gap-2.5">
            <Laptop className="w-4 h-4 text-[#0B5FFF] shrink-0 mt-0.5" />
            <span>
              Tip: This simulator contains dense interactive windows. A laptop or desktop screen provides a roomier side-by-side workspace, though you can still complete every mission here using the toggle below.
            </span>
          </div>
        )}

        {/* Mobile Environment / Missions Switcher */}
        <div className="lg:hidden grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMobilePane('env')}
            className={`py-2.5 rounded-xl text-xs font-bold ${
              mobilePane === 'env'
                ? 'cyber-gradient-btn text-white'
                : 'bg-white border border-[#E2E8F0] text-[#5A6B89]'
            }`}
          >
            Virtual Environment
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('missions')}
            className={`py-2.5 rounded-xl text-xs font-bold ${
              mobilePane === 'missions'
                ? 'cyber-gradient-btn text-white'
                : 'bg-white border border-[#E2E8F0] text-[#5A6B89]'
            }`}
          >
            Missions ({labCompletedMissions.length}/{activeVirtualLab.missions.length})
          </button>
        </div>

        {/* Side-by-Side Workspace on Desktop, Switchable on Mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div
            className={`lg:col-span-7 xl:col-span-8 ${
              mobilePane === 'env' ? 'block' : 'hidden lg:block'
            }`}
          >
            <ErrorBoundary
              fallbackTitle="Cilad ayaa ku timid furitaanka Lab-ka"
              onReset={() => setActiveVirtualLab(null)}
            >
              <Suspense
                fallback={
                  <div className="cyber-card p-10 bg-[#06184C] text-white text-center text-xs">
                    Loading isolated virtual lab module...
                  </div>
                }
              >
                {renderSimulator()}
              </Suspense>
            </ErrorBoundary>
          </div>

          <div
            className={`lg:col-span-5 xl:col-span-4 ${
              mobilePane === 'missions' ? 'block' : 'hidden lg:block'
            }`}
          >
            <MissionPanel
              key={`${activeVirtualLab.id}-${resetSignal}`}
              lab={activeVirtualLab}
              completedMissions={labCompletedMissions}
              assessmentPassed={assessmentPassed}
              isLabCompleted={isLabCompleted}
              autoCompletedFlags={autoReadyFlags}
              onSubmitMission={handleSubmitMission}
              onCompleteAssessment={handleCompleteAssessment}
              onClaimCertificate={() => navigate('certificates')}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <LabDashboard
      virtualLabs={virtualLabs}
      classicLabs={classicLabs}
      classicCompletedIds={classicCompletedIds}
      progress={progress}
      studentName={user.fullName}
      isFirebaseSynced={Boolean(firebaseUser)}
      remoteLeaderboard={remoteLeaderboard}
      currentUid={firebaseUser?.uid}
      onOpenTools={() => navigate('tools')}
      onLaunchVirtualLab={(lab) => {
        setActiveVirtualLab(lab);
        setMobilePane('env');
        setAutoReadyFlags({});
      }}
      onLaunchClassicLab={(lab) => {
        startLab(lab.id);
        openLabDetail(lab);
      }}
    />
  );
};
