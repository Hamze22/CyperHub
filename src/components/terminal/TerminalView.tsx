import React, { useState, useEffect } from 'react';
import {
  Terminal as TerminalIcon,
  Copy,
  Check,
  RotateCcw,
  Trash2,
  HelpCircle,
  Cpu,
  HardDriveDownload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TERMINAL_ENVIRONMENTS, runSimulatedCommand } from '../../data/terminal';
import { Modal } from '../ui/Primitives';

export const TerminalView: React.FC = () => {
  const { activeTerminalEnv, setActiveTerminalEnv, navigate } = useApp();
  const activeEnv = TERMINAL_ENVIRONMENTS.find((e) => e.id === activeTerminalEnv) || TERMINAL_ENVIRONMENTS[0];

  const [histories, setHistories] = useState<Record<string, { cmd?: string; out: string; isError?: boolean }[]>>(() => {
    const init: Record<string, { cmd?: string; out: string }[]> = {};
    TERMINAL_ENVIRONMENTS.forEach((env) => {
      init[env.id] = [{ out: env.welcomeBanner }];
    });
    return init;
  });

  const [inputCmd, setInputCmd] = useState('');
  const [cmdHistoryList, setCmdHistoryList] = useState<string[]>([]);
  const [historyCursor, setHistoryCursor] = useState(-1);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [copied, setCopied] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setSecondsElapsed((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const currentLines = histories[activeEnv.id] || [];

  const execCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setCmdHistoryList((prev) => [trimmed, ...prev]);
    setHistoryCursor(-1);

    const res = runSimulatedCommand(trimmed, activeEnv.id);
    if (res.clear) {
      setHistories((prev) => ({ ...prev, [activeEnv.id]: [] }));
    } else {
      setHistories((prev) => ({
        ...prev,
        [activeEnv.id]: [...(prev[activeEnv.id] || []), { cmd: trimmed, out: res.output, isError: res.isError }],
      }));
    }
    setInputCmd('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const next = Math.min(cmdHistoryList.length - 1, historyCursor + 1);
      if (cmdHistoryList[next]) {
        setHistoryCursor(next);
        setInputCmd(cmdHistoryList[next]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = historyCursor - 1;
      if (next < 0) {
        setHistoryCursor(-1);
        setInputCmd('');
      } else {
        setHistoryCursor(next);
        setInputCmd(cmdHistoryList[next] || '');
      }
    }
  };

  const resetSession = () => {
    setHistories((prev) => ({ ...prev, [activeEnv.id]: [{ out: activeEnv.welcomeBanner }] }));
    setSecondsElapsed(0);
  };

  const copyOutput = () => {
    const text = currentLines.map((l) => (l.cmd ? `${activeEnv.prompt} ${l.cmd}\n${l.out}` : l.out)).join('\n\n');
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-5 w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Virtual OS Terminals</h1>
          <p className="text-xs text-[#5A6B89] mt-1">
            Practice Linux & PowerShell commands directly in a clean standalone terminal environment.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start">
          <button
            onClick={() => navigate('os-downloads')}
            className="px-3.5 py-2 rounded-xl bg-[#EFF4FD] border border-[#0B5FFF]/30 text-xs font-bold text-[#0B5FFF] hover:bg-[#E2EBFA] flex items-center gap-1.5"
          >
            <HardDriveDownload className="w-4 h-4" />
            Soo Deji Ubuntu & Hacking OS
          </button>
          <button
            onClick={() => setHelpOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-white border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] flex items-center gap-1.5"
          >
            <HelpCircle className="w-4 h-4 text-[#0B5FFF]" />
            Command Cheat Sheet
          </button>
        </div>
      </div>

      {/* 6 OS Environment Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {TERMINAL_ENVIRONMENTS.map((env) => {
          const active = env.id === activeEnv.id;
          return (
            <button
              key={env.id}
              onClick={() => setActiveTerminalEnv(env.id)}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                active
                  ? 'bg-[#EFF4FD] border-[#0B5FFF] shadow-lg shadow-[#0B5FFF]/15'
                  : 'bg-white border-[#E2E8F0] hover:border-[#0B5FFF]/30'
              }`}
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className={`font-semibold ${active ? 'text-[#0B5FFF]' : 'text-[#5A6B89]'}`}>{env.shortName}</span>
                <span className="text-[#0E9F6E] font-medium">{active ? 'Active' : env.status}</span>
              </div>
              <div className="text-xs font-bold text-[#0F172A] mt-1 truncate">{env.name}</div>
              <div className="text-[10px] text-[#5A6B89] mt-0.5 truncate">{env.osFamily}</div>
            </button>
          );
        })}
      </div>

      {/* Pure Full-Width Terminal Console (No AI Assistant) */}
      <div className="cyber-card overflow-hidden w-full">
        {/* Terminal Toolbar */}
        <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <TerminalIcon className="w-4 h-4 text-[#0E9F6E] shrink-0" />
            <div className="text-xs font-semibold text-[#0F172A] truncate">
              {activeEnv.name} · <span className="text-[#5A6B89] font-normal">{activeEnv.envType}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#5A6B89]">
            <span className="hidden sm:flex items-center gap-1 tabular-nums">
              <Cpu className="w-3.5 h-3.5 text-[#0B5FFF]" />
              {activeEnv.resources}
            </span>
            <span className="font-mono text-[#0B5FFF] tabular-nums">{formatTime(secondsElapsed)}</span>
            <button onClick={copyOutput} className="px-2.5 py-1 rounded-lg bg-white hover:text-[#0F172A] flex items-center gap-1 border border-[#E2E8F0]">
              {copied ? <Check className="w-3.5 h-3.5 text-[#0E9F6E]" /> : <Copy className="w-3.5 h-3.5" />}
              Copy
            </button>
            <button
              onClick={() => setHistories((prev) => ({ ...prev, [activeEnv.id]: [] }))}
              className="px-2.5 py-1 rounded-lg bg-white hover:text-[#0F172A] flex items-center gap-1 border border-[#E2E8F0]"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
            <button onClick={resetSession} className="px-2.5 py-1 rounded-lg bg-white hover:text-[#0F172A] flex items-center gap-1 border border-[#E2E8F0]">
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Quick sample commands bar */}
        <div className="px-4 py-2 bg-[#F8FAFC] border-b border-[#E2E8F0] flex gap-1.5 overflow-x-auto">
          {['help', 'neofetch', 'ls -la', 'nmap -sV 10.10.10.15', 'gobuster dir -u http://10.10.10.15:8080/', 'curl http://10.10.10.15', 'cat /var/log/auth.log'].map(
            (sample) => (
              <button
                key={sample}
                onClick={() => execCommand(sample)}
                className="px-2.5 py-1 rounded-lg bg-white border border-[#E2E8F0] font-mono text-[11px] text-[#5A6B89] hover:text-[#0B5FFF] whitespace-nowrap shrink-0"
              >
                {sample}
              </button>
            )
          )}
        </div>

        {/* Console Viewport */}
        <div className="p-4 sm:p-5 bg-[#0A1324] font-mono text-xs sm:text-[13px] min-h-[460px] h-[58vh] overflow-y-auto space-y-2.5">
          {currentLines.map((line, i) => (
            <div key={i} className="space-y-1">
              {line.cmd && (
                <div className="text-[#22C55E]">
                  {activeEnv.prompt} <span className="text-white">{line.cmd}</span>
                </div>
              )}
              {line.out && (
                <pre className={`whitespace-pre-wrap break-words leading-relaxed ${line.isError ? 'text-[#FBBF24]' : 'text-[#CBD5E1]'}`}>
                  {line.out}
                </pre>
              )}
            </div>
          ))}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              execCommand(inputCmd);
            }}
            className="flex items-center gap-2 pt-1"
          >
            <span className="text-[#22C55E] shrink-0">{activeEnv.prompt}</span>
            <input
              type="text"
              value={inputCmd}
              onChange={(e) => setInputCmd(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a simulated command (e.g. help, nmap -sV 10.10.10.15)..."
              className="w-full bg-transparent text-white placeholder-[#64748B] focus:outline-none"
              autoFocus
            />
          </form>
        </div>
      </div>

      <Modal open={helpOpen} onClose={() => setHelpOpen(false)} title="Simulated Terminal Commands">
        <div className="space-y-3 text-xs text-[#5A6B89]">
          <p>These simulated commands run safely in the browser against CyberHub training outputs:</p>
          <div className="font-mono bg-[#0A1324] p-3.5 rounded-xl space-y-1 text-[#38BDF8]">
            <div>whoami / id / pwd / uname -a / neofetch</div>
            <div>ls -la / cat flag.txt / cat /var/log/auth.log</div>
            <div>ss -tuln / ip addr</div>
            <div>nmap -sV -Pn 10.10.10.15</div>
            <div>gobuster dir -u http://10.10.10.15:8080/</div>
            <div>sqlmap -u &quot;http://10.10.10.15/item?id=1&quot; --batch --dbs</div>
            <div>curl http://10.10.10.15</div>
            <div>Get-Process / Get-NetTCPConnection (PowerShell)</div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
