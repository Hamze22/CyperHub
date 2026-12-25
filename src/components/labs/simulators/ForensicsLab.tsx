import React, { useEffect, useState } from 'react';
import { FileSearch, HardDrive, Globe, Clock, FileCheck } from 'lucide-react';

interface SimulatorProps {
  resetSignal: number;
  onAutoMissionReady?: (missionId: string, ready: boolean) => void;
}

interface DiskArtifact {
  name: string;
  path: string;
  size: string;
  trueType: string;
  sha256: string;
  entropy: string;
  createdUtc: string;
  suspicious: boolean;
  notes: string;
}

const DISK_FILES: DiskArtifact[] = [
  {
    name: 'invoice_2026.pdf.exe',
    path: '/mnt/disk01/Users/jdoe/Downloads/invoice_2026.pdf.exe',
    size: '1.84 MB',
    trueType: 'PE32 Windows Executable (Masquerading as PDF)',
    sha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
    entropy: '7.82 (Packed / High)',
    createdUtc: '2026-11-14 09:15:02 UTC',
    suspicious: true,
    notes: 'Double extension (.pdf.exe) observed in user Downloads directory.',
  },
  {
    name: 'patch_dropper.zip',
    path: '/mnt/disk01/Users/jdoe/Downloads/patch_dropper.zip',
    size: '2.10 MB',
    trueType: 'ZIP Archive',
    sha256: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
    entropy: '7.41',
    createdUtc: '2026-11-14 09:14:22 UTC',
    suspicious: true,
    notes: 'Extracted archive containing invoice_2026.pdf.exe.',
  },
  {
    name: 'quarterly_budget.xlsx',
    path: '/mnt/disk01/Users/jdoe/Documents/quarterly_budget.xlsx',
    size: '412 KB',
    trueType: 'OOXML Spreadsheet',
    sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    entropy: '4.10 (Normal)',
    createdUtc: '2026-11-12 14:20:00 UTC',
    suspicious: false,
    notes: 'Benign finance workbook verified against clean baseline.',
  },
];

const BROWSER_HISTORY = [
  { time: '09:10 UTC', url: 'https://intranet.cyberhub.local/portal', status: 'Clean' },
  { time: '09:14 UTC', url: 'http://cdn-update-secure.biz/patch_dropper.zip', status: 'Malicious Download' },
  { time: '09:18 UTC', url: 'https://docs.cyberhub.edu/handbook', status: 'Clean' },
];

export const ForensicsLab: React.FC<SimulatorProps> = ({ resetSignal }) => {
  const [tab, setTab] = useState<'disk' | 'history' | 'timeline' | 'report'>('disk');
  const [selectedFile, setSelectedFile] = useState<DiskArtifact>(DISK_FILES[0]);
  const [reportDraft, setReportDraft] = useState(
    'Patient Zero: jdoe downloaded patch_dropper.zip from cdn-update-secure.biz at 09:14 UTC, extracting masqueraded executable invoice_2026.pdf.exe.'
  );
  const [reportSaved, setReportSaved] = useState(false);

  useEffect(() => {
    setTab('disk');
    setSelectedFile(DISK_FILES[0]);
    setReportSaved(false);
  }, [resetSignal]);

  return (
    <div className="cyber-card overflow-hidden bg-[#06184C] text-white">
      <div className="px-4 py-3 bg-[#0A1324] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileSearch className="w-4 h-4 text-[#38BDF8]" />
          <span className="text-xs font-bold text-white">
            Digital Forensics Workstation (Read-Only Evidence Image: /mnt/disk01)
          </span>
        </div>
        <span className="text-[11px] font-mono text-[#7DD3FC]">Write-Blocker: ACTIVE</span>
      </div>

      <div className="px-4 pt-3 pb-3 border-b border-white/10 flex flex-wrap gap-2">
        {[
          { id: 'disk', label: 'Disk & Metadata', icon: HardDrive },
          { id: 'history', label: 'Browser History', icon: Globe },
          { id: 'timeline', label: 'Timeline Reconstruction', icon: Clock },
          { id: 'report', label: 'Incident Report', icon: FileCheck },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${
                tab === t.id ? 'bg-[#0B5FFF] text-white' : 'bg-white/10 text-[#CBD5E1] hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="p-4 sm:p-5">
        {tab === 'disk' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-5 space-y-2">
              <div className="font-mono text-[11px] text-[#94A3B8]">
                /mnt/disk01/Users/jdoe/Downloads/
              </div>
              {DISK_FILES.map((file) => (
                <button
                  key={file.name}
                  type="button"
                  onClick={() => setSelectedFile(file)}
                  className={`w-full p-3 rounded-xl border text-left space-y-1 ${
                    selectedFile.name === file.name
                      ? 'bg-[#0B5FFF]/30 border-[#38BDF8]'
                      : file.suspicious
                        ? 'bg-[#D97706]/10 border-[#FBBF24]/30'
                        : 'bg-white/5 border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono font-bold text-white">
                    <span className="truncate">{file.name}</span>
                    <span className="text-[11px] text-[#94A3B8] tabular-nums">{file.size}</span>
                  </div>
                  <div className="text-[11px] text-[#CBD5E1]">{file.trueType}</div>
                </button>
              ))}
            </div>

            <div className="lg:col-span-7 p-4 rounded-2xl bg-[#050B16] border border-white/10 space-y-2.5 text-xs">
              <div className="font-bold text-[#7DD3FC]">File Metadata &amp; Hash Analyzer</div>
              <div className="space-y-1.5 font-mono text-[11px] text-[#CBD5E1] break-all">
                <div>
                  <span className="text-[#94A3B8]">Path:</span> {selectedFile.path}
                </div>
                <div>
                  <span className="text-[#94A3B8]">True Header Type:</span> {selectedFile.trueType}
                </div>
                <div>
                  <span className="text-[#94A3B8]">SHA-256:</span>{' '}
                  <span className="text-[#34D399]">{selectedFile.sha256}</span>
                </div>
                <div>
                  <span className="text-[#94A3B8]">Shannon Entropy:</span> {selectedFile.entropy}
                </div>
                <div className="tabular-nums">
                  <span className="text-[#94A3B8]">MACB Created:</span> {selectedFile.createdUtc}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-white/5 text-[11px] text-[#FBBF24]">
                Analyst Note: {selectedFile.notes}
              </div>
            </div>
          </div>
        )}

        {tab === 'history' && (
          <div className="space-y-2.5 text-xs">
            <div className="text-[#94A3B8]">Sample User Browser History (Chrome Profile SQLite Export)</div>
            {BROWSER_HISTORY.map((row) => (
              <div
                key={row.time}
                className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                  row.status !== 'Clean'
                    ? 'bg-[#D97706]/15 border-[#FBBF24]/40'
                    : 'bg-white/5 border-white/10'
                }`}
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="font-mono text-[#7DD3FC] tabular-nums">{row.time}</div>
                  <div className="font-mono text-white break-all">{row.url}</div>
                </div>
                <span
                  className={`font-bold shrink-0 ${
                    row.status !== 'Clean' ? 'text-[#FBBF24]' : 'text-[#34D399]'
                  }`}
                >
                  {row.status}
                </span>
              </div>
            ))}
          </div>
        )}

        {tab === 'timeline' && (
          <div className="space-y-2.5 text-xs">
            {[
              { time: '09:14:05 UTC', event: 'Browser accessed http://cdn-update-secure.biz/patch_dropper.zip' },
              { time: '09:14:22 UTC', event: 'Archive written to /mnt/disk01/Users/jdoe/Downloads/patch_dropper.zip' },
              { time: '09:15:02 UTC', event: 'Masqueraded binary invoice_2026.pdf.exe extracted to disk' },
              { time: '09:15:40 UTC', event: 'Evidence drive mounted read-only with SHA-256 chain of custody' },
            ].map((item) => (
              <div key={item.time} className="p-3 rounded-xl bg-[#0A1324] border border-white/10 flex gap-3">
                <span className="font-mono text-[#38BDF8] shrink-0 tabular-nums">{item.time}</span>
                <span className="text-[#E2E8F0]">{item.event}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'report' && (
          <div className="space-y-3 text-xs">
            <div className="font-bold text-white">Forensic Incident Triage Summary</div>
            <textarea
              value={reportDraft}
              onChange={(e) => setReportDraft(e.target.value)}
              rows={4}
              className="w-full p-3 rounded-xl bg-[#050B16] border border-white/15 text-[#E2E8F0] leading-relaxed"
            />
            <button
              type="button"
              onClick={() => setReportSaved(true)}
              className="px-4 py-2 rounded-xl bg-[#0B5FFF] text-white font-bold"
            >
              {reportSaved ? 'Incident Report Logged' : 'Save Triage Report'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
