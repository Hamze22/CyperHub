import React, { useState } from 'react';
import {
  Plus,
  RotateCcw,
  Eye,
  EyeOff,
  Edit3,
  BarChart3,
  CheckCircle2,
} from 'lucide-react';
import {
  SkillRankLevel,
  VirtualLabDefinition,
  VirtualLabSimulatorType,
} from '../../types';
import {
  loadLabProgress,
  loadVirtualLabsCatalog,
  resetVirtualLabsCatalog,
  saveVirtualLabsCatalog,
} from '../../utils/labStorage';

interface AdminLabManagerProps {
  onNotify: (msg: string) => void;
}

const SIMULATOR_OPTIONS: { value: VirtualLabSimulatorType; label: string }[] = [
  { value: 'android', label: 'Android Virtual Phone' },
  { value: 'windows', label: 'Windows Desktop Lab' },
  { value: 'wifi', label: 'WiFi & Wireless Router' },
  { value: 'linux', label: 'Kali Linux Terminal' },
  { value: 'web', label: 'Web App Security (OWASP)' },
  { value: 'network', label: 'Network Topology & Packets' },
  { value: 'forensics', label: 'Digital Forensics Workstation' },
  { value: 'phishing', label: 'Social Engineering & Phishing' },
  { value: 'cloud', label: 'Cloud IAM & Storage Console' },
];

export const AdminLabManager: React.FC<AdminLabManagerProps> = ({ onNotify }) => {
  const [labs, setLabs] = useState<VirtualLabDefinition[]>(loadVirtualLabsCatalog);
  const [progress] = useState(loadLabProgress);
  const [editingLabId, setEditingLabId] = useState<string | null>(null);

  // Create new lab form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Web Application Hacking');
  const [simulator, setSimulator] = useState<VirtualLabSimulatorType>('web');
  const [difficulty, setDifficulty] = useState<SkillRankLevel>('Intermediate');
  const [xpReward, setXpReward] = useState(300);
  const [duration, setDuration] = useState('35 min');
  const [subtitle, setSubtitle] = useState('');

  // Quick Mission / Sample File / Quiz editor for selected lab
  const [newMissionTitle, setNewMissionTitle] = useState('');
  const [newMissionAnswer, setNewMissionAnswer] = useState('');
  const [newMissionXp, setNewMissionXp] = useState(100);
  const [newFileName, setNewFileName] = useState('');
  const [newFileNote, setNewFileNote] = useState('');
  const [newQuizQ, setNewQuizQ] = useState('');
  const [newQuizOptA, setNewQuizOptA] = useState('');
  const [newQuizOptB, setNewQuizOptB] = useState('');

  const persistLabs = (next: VirtualLabDefinition[]) => {
    setLabs(next);
    saveVirtualLabsCatalog(next);
  };

  const handleCreateLab = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const id = `vlab-custom-${Date.now()}`;
    const created: VirtualLabDefinition = {
      id,
      simulator,
      category: category.trim() || 'Custom Security',
      title: title.trim(),
      subtitle:
        subtitle.trim() || 'Custom interactive simulation authored via CyberHub Admin Console.',
      difficulty,
      duration: duration.trim() || '30 min',
      xpReward: Number(xpReward) || 250,
      badgeId: 'badge-xp-1000',
      badgeTitle: `${category.trim()} Specialist`,
      published: true,
      introduction:
        subtitle.trim() || 'Hands-on custom lab created inside the CyberHub Admin Console.',
      objectives: ['Explore virtual lab controls', 'Verify security mission artifacts'],
      sampleFiles: newFileName.trim()
        ? [{ name: newFileName.trim(), size: '8 KB', note: newFileNote.trim() || 'Lab sample file' }]
        : [],
      missions: [
        {
          id: `${id}-m1`,
          title: newMissionTitle.trim() || 'Initial Security Check',
          instruction: 'Inspect the simulator environment and verify the configured answer.',
          hint: 'Use the interactive simulator inspector tabs.',
          expectedAnswer: newMissionAnswer.trim() || 'VERIFIED',
          xp: Number(xpReward) || 250,
          explanation: 'Configured by CyberHub platform administrator.',
        },
      ],
      assessment: [
        {
          id: `${id}-q1`,
          question:
            newQuizQ.trim() || 'What should you verify first before testing any environment?',
          options: [
            newQuizOptA.trim() || 'Scope authorization and safe isolation',
            newQuizOptB.trim() || 'Disabling all logging',
          ],
          correctIndex: 0,
          explanation: 'Authorization and isolated simulation boundaries keep training ethical.',
        },
      ],
      completionSummary: `Completed custom lab: ${title.trim()}.`,
    };

    persistLabs([created, ...labs]);
    setTitle('');
    setSubtitle('');
    setNewMissionTitle('');
    setNewMissionAnswer('');
    setNewFileName('');
    setNewFileNote('');
    setNewQuizQ('');
    setNewQuizOptA('');
    setNewQuizOptB('');
    onNotify('Created new Virtual Hacking Lab and published to JSON catalog.');
  };

  const togglePublish = (labId: string) => {
    const next = labs.map((l) =>
      l.id === labId ? { ...l, published: l.published === false ? true : false } : l
    );
    persistLabs(next);
    onNotify('Updated lab publication status.');
  };

  const updateLabField = (
    labId: string,
    patch: Partial<VirtualLabDefinition>
  ) => {
    persistLabs(labs.map((l) => (l.id === labId ? { ...l, ...patch } : l)));
  };

  const handleAddMissionToLab = (labId: string) => {
    if (!newMissionTitle.trim() || !newMissionAnswer.trim()) return;
    const next = labs.map((l) =>
      l.id === labId
        ? {
            ...l,
            xpReward: l.xpReward + (Number(newMissionXp) || 50),
            missions: [
              ...l.missions,
              {
                id: `m-${Date.now()}`,
                title: newMissionTitle.trim(),
                instruction: `Inspect the virtual lab and submit ${newMissionTitle.trim()}.`,
                hint: 'Review simulator metadata or console output.',
                expectedAnswer: newMissionAnswer.trim(),
                xp: Number(newMissionXp) || 50,
                explanation: 'Added via CyberHub Admin Lab Manager.',
              },
            ],
          }
        : l
    );
    persistLabs(next);
    setNewMissionTitle('');
    setNewMissionAnswer('');
    onNotify('Added practical mission to lab.');
  };

  const handleAddFileToLab = (labId: string) => {
    if (!newFileName.trim()) return;
    const next = labs.map((l) =>
      l.id === labId
        ? {
            ...l,
            sampleFiles: [
              ...(l.sampleFiles || []),
              {
                name: newFileName.trim(),
                size: '12 KB',
                note: newFileNote.trim() || 'Admin artifact file',
              },
            ],
          }
        : l
    );
    persistLabs(next);
    setNewFileName('');
    setNewFileNote('');
    onNotify('Attached sample file to lab briefing.');
  };

  const handleAddQuizToLab = (labId: string) => {
    if (!newQuizQ.trim() || !newQuizOptA.trim() || !newQuizOptB.trim()) return;
    const next = labs.map((l) =>
      l.id === labId
        ? {
            ...l,
            assessment: [
              ...l.assessment,
              {
                id: `q-${Date.now()}`,
                question: newQuizQ.trim(),
                options: [newQuizOptA.trim(), newQuizOptB.trim()],
                correctIndex: 0,
                explanation: 'Added via CyberHub Admin Assessment Builder.',
              },
            ],
          }
        : l
    );
    persistLabs(next);
    setNewQuizQ('');
    setNewQuizOptA('');
    setNewQuizOptB('');
    onNotify('Added assessment question to lab.');
  };

  const publishedCount = labs.filter((l) => l.published !== false).length;
  const completionRatePct = Math.round(
    (progress.completedLabIds.length / Math.max(1, publishedCount)) * 100
  );

  return (
    <div className="space-y-5">
      {/* Performance & Completion Analytics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="cyber-card p-4">
          <div className="text-xs text-[#5A6B89] flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-[#0B5FFF]" />
            Published Virtual Labs
          </div>
          <div className="text-2xl font-bold text-[#0F172A] tabular-nums mt-1">
            {publishedCount}/{labs.length}
          </div>
        </div>
        <div className="cyber-card p-4">
          <div className="text-xs text-[#5A6B89] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#0E9F6E]" />
            Active Student Completion Rate
          </div>
          <div className="text-2xl font-bold text-[#0E9F6E] tabular-nums mt-1">
            {completionRatePct}%
          </div>
        </div>
        <div className="cyber-card p-4">
          <div className="text-xs text-[#5A6B89]">Student Earned XP</div>
          <div className="text-2xl font-bold text-[#0B5FFF] tabular-nums mt-1">
            {progress.xp.toLocaleString()} XP
          </div>
        </div>
      </div>

      {/* Create New Virtual Lab Form */}
      <form onSubmit={handleCreateLab} className="cyber-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-[#0B5FFF]" />
            Create New Virtual Hacking Lab
          </h2>
          <button
            type="button"
            onClick={() => {
              const reset = resetVirtualLabsCatalog();
              setLabs(reset);
              onNotify('Restored default JSON Virtual Labs catalog.');
            }}
            className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-[#5A6B89] hover:text-[#0F172A] inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset JSON Defaults
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Lab title..."
            className="h-10 px-3 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] text-[#0F172A]"
          />
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Category name..."
            className="h-10 px-3 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] text-[#0F172A]"
          />
          <select
            value={simulator}
            onChange={(e) => setSimulator(e.target.value as VirtualLabSimulatorType)}
            className="h-10 px-3 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] text-[#0F172A]"
          >
            {SIMULATOR_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as SkillRankLevel)}
            className="h-10 px-3 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] text-[#0F172A]"
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
            <option value="Expert">Expert</option>
          </select>
          <input
            type="number"
            value={xpReward}
            onChange={(e) => setXpReward(Number(e.target.value))}
            placeholder="XP Reward"
            className="h-10 px-3 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] text-[#0F172A]"
          />
          <input
            type="text"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="Duration (e.g. 35 min)"
            className="h-10 px-3 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] text-[#0F172A]"
          />
        </div>

        <input
          type="text"
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          placeholder="Lab description & scenario overview..."
          className="w-full h-10 px-3 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] text-xs text-[#0F172A]"
        />

        <button
          type="submit"
          className="px-4 py-2 rounded-xl cyber-gradient-btn text-white text-xs font-bold"
        >
          Publish New Virtual Lab
        </button>
      </form>

      {/* Existing Virtual Labs Catalog Management */}
      <div className="cyber-card divide-y divide-[#F1F5F9]">
        <div className="p-4 text-sm font-bold text-[#0F172A]">
          Manage Virtual Hacking Labs ({labs.length})
        </div>

        {labs.map((lab) => {
          const isPublished = lab.published !== false;
          const isEditing = editingLabId === lab.id;

          return (
            <div key={lab.id} className="p-4 space-y-3 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="font-bold text-[#0F172A] text-sm">{lab.title}</div>
                  <div className="text-[#5A6B89] tabular-nums">
                    {lab.category} · {lab.difficulty} · {lab.xpReward} XP · {lab.missions.length} missions ·{' '}
                    {lab.assessment.length} quiz questions
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingLabId(isEditing ? null : lab.id)}
                    className="px-3 py-1.5 rounded-lg bg-[#EFF4FD] text-[#0B5FFF] font-semibold inline-flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    {isEditing ? 'Close Editor' : 'Edit & Add Content'}
                  </button>
                  <button
                    type="button"
                    onClick={() => togglePublish(lab.id)}
                    className={`px-3 py-1.5 rounded-lg font-semibold inline-flex items-center gap-1 ${
                      isPublished
                        ? 'bg-[#ECFDF5] text-[#0E9F6E]'
                        : 'bg-[#FEF3C7] text-[#D97706]'
                    }`}
                  >
                    {isPublished ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    {isPublished ? 'Published' : 'Unpublished'}
                  </button>
                </div>
              </div>

              {isEditing && (
                <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#5A6B89] mb-1">
                        Category
                      </label>
                      <input
                        type="text"
                        value={lab.category}
                        onChange={(e) => updateLabField(lab.id, { category: e.target.value })}
                        className="w-full h-9 px-3 rounded-xl bg-white border border-[#CBD5E1]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#5A6B89] mb-1">
                        Difficulty
                      </label>
                      <select
                        value={lab.difficulty}
                        onChange={(e) =>
                          updateLabField(lab.id, { difficulty: e.target.value as SkillRankLevel })
                        }
                        className="w-full h-9 px-3 rounded-xl bg-white border border-[#CBD5E1]"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                        <option value="Expert">Expert</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#5A6B89] mb-1">
                        XP Reward
                      </label>
                      <input
                        type="number"
                        value={lab.xpReward}
                        onChange={(e) =>
                          updateLabField(lab.id, { xpReward: Number(e.target.value) || 0 })
                        }
                        className="w-full h-9 px-3 rounded-xl bg-white border border-[#CBD5E1]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#5A6B89] mb-1">
                      Lab Description
                    </label>
                    <textarea
                      value={lab.introduction}
                      onChange={(e) => updateLabField(lab.id, { introduction: e.target.value })}
                      rows={2}
                      className="w-full p-2.5 rounded-xl bg-white border border-[#CBD5E1]"
                    />
                  </div>

                  {/* Add Practical Mission */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-[#E2E8F0]">
                    <input
                      type="text"
                      value={newMissionTitle}
                      onChange={(e) => setNewMissionTitle(e.target.value)}
                      placeholder="New mission title..."
                      className="h-9 px-3 rounded-xl bg-white border border-[#CBD5E1]"
                    />
                    <input
                      type="text"
                      value={newMissionAnswer}
                      onChange={(e) => setNewMissionAnswer(e.target.value)}
                      placeholder="Expected answer..."
                      className="h-9 px-3 rounded-xl bg-white border border-[#CBD5E1]"
                    />
                    <input
                      type="number"
                      value={newMissionXp}
                      onChange={(e) => setNewMissionXp(Number(e.target.value))}
                      placeholder="XP"
                      className="h-9 px-3 rounded-xl bg-white border border-[#CBD5E1]"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddMissionToLab(lab.id)}
                      className="h-9 px-3 rounded-xl bg-[#0B5FFF] text-white font-bold"
                    >
                      + Add Mission
                    </button>
                  </div>

                  {/* Add Sample File */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={newFileName}
                      onChange={(e) => setNewFileName(e.target.value)}
                      placeholder="Sample file (e.g. packet_dump.json)"
                      className="h-9 px-3 rounded-xl bg-white border border-[#CBD5E1]"
                    />
                    <input
                      type="text"
                      value={newFileNote}
                      onChange={(e) => setNewFileNote(e.target.value)}
                      placeholder="File description note..."
                      className="h-9 px-3 rounded-xl bg-white border border-[#CBD5E1]"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddFileToLab(lab.id)}
                      className="h-9 px-3 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] font-bold hover:border-[#0B5FFF]"
                    >
                      + Add Sample File
                    </button>
                  </div>

                  {/* Add Quiz Question */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      value={newQuizQ}
                      onChange={(e) => setNewQuizQ(e.target.value)}
                      placeholder="Quiz question..."
                      className="h-9 px-3 rounded-xl bg-white border border-[#CBD5E1]"
                    />
                    <input
                      type="text"
                      value={newQuizOptA}
                      onChange={(e) => setNewQuizOptA(e.target.value)}
                      placeholder="Correct option..."
                      className="h-9 px-3 rounded-xl bg-white border border-[#CBD5E1]"
                    />
                    <input
                      type="text"
                      value={newQuizOptB}
                      onChange={(e) => setNewQuizOptB(e.target.value)}
                      placeholder="Distractor option..."
                      className="h-9 px-3 rounded-xl bg-white border border-[#CBD5E1]"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddQuizToLab(lab.id)}
                      className="h-9 px-3 rounded-xl bg-[#0E9F6E] text-white font-bold"
                    >
                      + Add Quiz
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
