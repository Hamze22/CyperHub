import React, { useState } from 'react';
import {
  CheckCircle2,
  Lightbulb,
  Flag,
  Award,
  FileCode2,
  HelpCircle,
  BookOpen,
} from 'lucide-react';
import { LabMission, VirtualLabDefinition } from '../../types';

interface MissionPanelProps {
  lab: VirtualLabDefinition;
  completedMissions: string[];
  assessmentPassed: boolean;
  isLabCompleted: boolean;
  autoCompletedFlags?: Record<string, boolean>;
  onSubmitMission: (mission: LabMission, answer: string) => { ok: boolean; msg: string };
  onCompleteAssessment: () => void;
  onClaimCertificate: () => void;
}

export const MissionPanel: React.FC<MissionPanelProps> = ({
  lab,
  completedMissions,
  assessmentPassed,
  isLabCompleted,
  autoCompletedFlags = {},
  onSubmitMission,
  onCompleteAssessment,
  onClaimCertificate,
}) => {
  const [activeTab, setActiveTab] = useState<'missions' | 'briefing' | 'assessment'>('missions');
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [hintsOpen, setHintsOpen] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<Record<string, { ok: boolean; msg: string }>>({});

  // Assessment state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [assessmentMsg, setAssessmentMsg] = useState<{ ok: boolean; msg: string } | null>(null);

  const handleCheckMission = (mission: LabMission, overrideAnswer?: string) => {
    const val = (overrideAnswer ?? inputs[mission.id] ?? '').trim();
    if (!val) return;
    const res = onSubmitMission(mission, val);
    setFeedback((prev) => ({ ...prev, [mission.id]: res }));
  };

  const handleGradeAssessment = (e: React.FormEvent) => {
    e.preventDefault();
    if (lab.assessment.length === 0) {
      onCompleteAssessment();
      return;
    }
    let correct = 0;
    lab.assessment.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) correct += 1;
    });
    if (correct === lab.assessment.length) {
      setAssessmentMsg({
        ok: true,
        msg: `Assessment Passed (${correct}/${lab.assessment.length})! Full lab XP & badge unlocked.`,
      });
      onCompleteAssessment();
    } else {
      setAssessmentMsg({
        ok: false,
        msg: `Scored ${correct}/${lab.assessment.length}. Review the explanations and try again to pass 100%.`,
      });
    }
  };

  const completedCount = lab.missions.filter((m) => completedMissions.includes(m.id)).length;

  return (
    <div className="cyber-card overflow-hidden flex flex-col">
      {/* Top Panel Tabs */}
      <div className="p-2 bg-[#F8FAFC] border-b border-[#E2E8F0] grid grid-cols-3 gap-1">
        <button
          type="button"
          onClick={() => setActiveTab('missions')}
          className={`py-2 px-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
            activeTab === 'missions'
              ? 'bg-[#0B5FFF] text-white'
              : 'text-[#5A6B89] hover:text-[#0F172A]'
          }`}
        >
          Missions ({completedCount}/{lab.missions.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('briefing')}
          className={`py-2 px-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
            activeTab === 'briefing'
              ? 'bg-[#0B5FFF] text-white'
              : 'text-[#5A6B89] hover:text-[#0F172A]'
          }`}
        >
          Briefing & Files
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('assessment')}
          className={`py-2 px-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
            activeTab === 'assessment'
              ? 'bg-[#0B5FFF] text-white'
              : 'text-[#5A6B89] hover:text-[#0F172A]'
          }`}
        >
          Final Check {assessmentPassed ? '✓' : ''}
        </button>
      </div>

      <div className="p-4 sm:p-5 space-y-4 max-h-[760px] overflow-y-auto">
        {activeTab === 'briefing' && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-[#0B5FFF]" />
                Lab Introduction
              </h3>
              <p className="text-xs text-[#5A6B89] leading-relaxed">{lab.introduction}</p>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#0F172A]">Learning Objectives</h4>
              <ul className="space-y-1.5 text-xs text-[#5A6B89]">
                {lab.objectives.map((obj) => (
                  <li key={obj} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0E9F6E] shrink-0 mt-0.5" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>

            {lab.sampleFiles && lab.sampleFiles.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                  <FileCode2 className="w-3.5 h-3.5 text-[#0B5FFF]" />
                  Simulated Artifact Files
                </h4>
                <div className="space-y-1.5">
                  {lab.sampleFiles.map((f) => (
                    <div
                      key={f.name}
                      className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-mono font-semibold text-[#0F172A] truncate">{f.name}</div>
                        <div className="text-[11px] text-[#5A6B89]">{f.note}</div>
                      </div>
                      <span className="text-[11px] font-mono text-[#5A6B89] shrink-0 tabular-nums">
                        {f.size}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'missions' && (
          <div className="space-y-4">
            {lab.missions.map((mission, idx) => {
              const done = completedMissions.includes(mission.id);
              const autoReady = Boolean(autoCompletedFlags[mission.id]);
              const fb = feedback[mission.id];

              return (
                <div
                  key={mission.id}
                  className={`p-4 rounded-2xl border space-y-2.5 transition-colors ${
                    done
                      ? 'bg-[#ECFDF5] border-[#0E9F6E]/35'
                      : 'bg-[#F8FAFC] border-[#E2E8F0]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="text-[11px] font-bold text-[#0B5FFF] tabular-nums">
                        Mission 0{idx + 1} · +{mission.xp} XP
                      </div>
                      <h4 className="text-xs sm:text-sm font-bold text-[#0F172A]">{mission.title}</h4>
                    </div>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0E9F6E] shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        Verified
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-[#5A6B89] leading-relaxed">{mission.instruction}</p>

                  {!done && (
                    <div className="space-y-2 pt-1">
                      {autoReady && (
                        <button
                          type="button"
                          onClick={() => handleCheckMission(mission, mission.expectedAnswer)}
                          className="w-full py-2 px-3 rounded-xl bg-[#0E9F6E] hover:bg-[#059669] text-white text-xs font-bold flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Verify Simulator State ({mission.autoCheckHint || 'Ready'})
                        </button>
                      )}

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleCheckMission(mission);
                        }}
                        className="flex gap-2"
                      >
                        <input
                          type="text"
                          value={inputs[mission.id] || ''}
                          onChange={(e) =>
                            setInputs((prev) => ({ ...prev, [mission.id]: e.target.value }))
                          }
                          placeholder={mission.placeholder || 'Enter discovered value...'}
                          className="flex-1 min-w-0 h-9 px-3 rounded-xl bg-white border border-[#CBD5E1] font-mono text-xs text-[#0F172A] focus:outline-none focus:border-[#0B5FFF]"
                        />
                        <button
                          type="submit"
                          className="px-3.5 h-9 rounded-xl cyber-gradient-btn text-white text-xs font-bold shrink-0"
                        >
                          Check
                        </button>
                      </form>

                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() =>
                            setHintsOpen((prev) => ({ ...prev, [mission.id]: !prev[mission.id] }))
                          }
                          className="text-[11px] font-semibold text-[#D97706] inline-flex items-center gap-1 hover:underline"
                        >
                          <Lightbulb className="w-3.5 h-3.5" />
                          {hintsOpen[mission.id] ? 'Hide Hint' : 'Show Hint'}
                        </button>
                      </div>

                      {hintsOpen[mission.id] && (
                        <div className="p-2.5 rounded-xl bg-[#FEF3C7] border border-[#F59E0B]/30 text-[11px] text-[#92400E]">
                          {mission.hint}
                        </div>
                      )}

                      {fb && !fb.ok && (
                        <div className="text-[11px] font-semibold text-[#D97706]">{fb.msg}</div>
                      )}
                    </div>
                  )}

                  {done && (
                    <div className="p-2.5 rounded-xl bg-white/80 border border-[#0E9F6E]/25 text-[11px] text-[#065F46] leading-relaxed">
                      <strong>Explanation: </strong>
                      {mission.explanation}
                    </div>
                  )}
                </div>
              );
            })}

            {completedCount === lab.missions.length && !assessmentPassed && (
              <button
                type="button"
                onClick={() => setActiveTab('assessment')}
                className="w-full py-2.5 px-4 rounded-xl cyber-gradient-btn text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Flag className="w-4 h-4" />
                Continue to Final Assessment
              </button>
            )}
          </div>
        )}

        {activeTab === 'assessment' && (
          <div className="space-y-4">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-[#0B5FFF]" />
                Final Practical Assessment
              </h3>
              <p className="text-xs text-[#5A6B89]">
                Answer the questions below to finalize the lab, unlock your badge ({lab.badgeTitle}), and claim your certificate.
              </p>
            </div>

            <form onSubmit={handleGradeAssessment} className="space-y-4">
              {lab.assessment.map((q, qIdx) => (
                <div key={q.id} className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5">
                  <div className="text-xs font-bold text-[#0F172A]">
                    {qIdx + 1}. {q.question}
                  </div>
                  <div className="space-y-1.5">
                    {q.options.map((opt, optIdx) => {
                      const picked = selectedAnswers[q.id] === optIdx;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs border transition-colors ${
                            picked
                              ? 'bg-[#EFF4FD] border-[#0B5FFF] text-[#0B5FFF] font-semibold'
                              : 'bg-white border-[#E2E8F0] text-[#0F172A] hover:border-[#CBD5E1]'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {assessmentPassed && (
                    <div className="text-[11px] text-[#0E9F6E] font-medium">{q.explanation}</div>
                  )}
                </div>
              ))}

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl cyber-gradient-btn text-white text-xs font-bold"
              >
                {assessmentPassed ? 'Assessment Completed' : 'Submit Final Assessment'}
              </button>
            </form>

            {assessmentMsg && (
              <div
                className={`p-3 rounded-xl text-xs font-semibold ${
                  assessmentMsg.ok
                    ? 'bg-[#ECFDF5] text-[#0E9F6E] border border-[#0E9F6E]/30'
                    : 'bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/30'
                }`}
              >
                {assessmentMsg.msg}
              </div>
            )}

            {isLabCompleted && (
              <div className="p-4 rounded-2xl bg-[#06184C] text-white space-y-3">
                <div className="text-xs font-bold text-[#34D399] flex items-center gap-1.5">
                  <Award className="w-4 h-4" />
                  Lab Completed · Badge Unlocked: {lab.badgeTitle}
                </div>
                <p className="text-xs text-white/85 leading-relaxed">{lab.completionSummary}</p>
                <button
                  type="button"
                  onClick={onClaimCertificate}
                  className="w-full py-2 px-3 rounded-xl bg-white text-[#0B5FFF] text-xs font-bold hover:bg-[#EFF4FD]"
                >
                  View Lab Completion Certificate
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
