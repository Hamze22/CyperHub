import React, { useEffect, useState } from 'react';
import {
  Monitor,
  Terminal as TerminalIcon,
  ShieldAlert,
  ShieldCheck,
  Activity,
  FileText,
  FolderOpen,
  Flame,
  Users,
  Power,
  XCircle,
} from 'lucide-react';

interface SimulatorProps {
  resetSignal: number;
  onAutoMissionReady?: (missionId: string, ready: boolean) => void;
}

type WinApp =
  | 'taskmgr'
  | 'powershell'
  | 'events'
  | 'firewall'
  | 'explorer'
  | 'defender';

interface WinProcess {
  pid: number;
  name: string;
  publisher: string;
  cpu: string;
  network: string;
  suspicious: boolean;
  terminated?: boolean;
}

const INITIAL_PROCS: WinProcess[] = [
  {
    pid: 1024,
    name: 'explorer.exe',
    publisher: 'Microsoft Windows',
    cpu: '1.2%',
    network: '0 KB/s',
    suspicious: false,
  },
  {
    pid: 2180,
    name: 'MsMpEng.exe',
    publisher: 'Microsoft Defender',
    cpu: '0.8%',
    network: '0 KB/s',
    suspicious: false,
  },
  {
    pid: 4412,
    name: 'updater_svc.exe',
    publisher: 'Unsigned / Unknown',
    cpu: '18.4%',
    network: 'Outbound 185.220.101.9:4444',
    suspicious: true,
    terminated: false,
  },
  {
    pid: 5110,
    name: 'svchost.exe',
    publisher: 'Microsoft Windows',
    cpu: '0.4%',
    network: 'DNS 10.10.0.2:53',
    suspicious: false,
  },
];

export const WindowsSimulator: React.FC<SimulatorProps> = ({
  resetSignal,
  onAutoMissionReady,
}) => {
  const [activeApp, setActiveApp] = useState<WinApp>('taskmgr');
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [procs, setProcs] = useState<WinProcess[]>(INITIAL_PROCS);
  const [startupDisabled, setStartupDisabled] = useState(false);
  const [fw4444Blocked, setFw4444Blocked] = useState(false);
  const [defenderScanRan, setDefenderScanRan] = useState(false);

  // Simulated PowerShell/CMD Console
  const [psInput, setPsInput] = useState('');
  const [psLogs, setPsLogs] = useState<{ cmd: string; out: string }[]>([
    {
      cmd: 'whoami',
      out: 'WORKSTATION-WIN11\\StudentUser (Standard Account)',
    },
  ]);

  useEffect(() => {
    setActiveApp('taskmgr');
    setStartMenuOpen(false);
    setProcs(INITIAL_PROCS);
    setStartupDisabled(false);
    setFw4444Blocked(false);
    setDefenderScanRan(false);
    setPsLogs([
      {
        cmd: 'whoami',
        out: 'WORKSTATION-WIN11\\StudentUser (Standard Account)',
      },
    ]);
  }, [resetSignal]);

  const maliciousProc = procs.find((p) => p.name === 'updater_svc.exe');
  const procTerminated = Boolean(maliciousProc?.terminated);
  const isSecured = procTerminated && fw4444Blocked && startupDisabled;

  useEffect(() => {
    onAutoMissionReady?.('win-m4', isSecured);
  }, [isSecured, onAutoMissionReady]);

  const runSimPowerShell = (rawCmd: string) => {
    const cmd = rawCmd.trim();
    if (!cmd) return;
    const lower = cmd.toLowerCase();
    let out = '';

    if (lower === 'clear' || lower === 'cls') {
      setPsLogs([]);
      setPsInput('');
      return;
    } else if (lower === 'help') {
      out =
        'Simulated Windows PowerShell / CMD Commands:\n  whoami\n  Get-Process\n  Get-NetTCPConnection\n  Get-WinEvent -LogName Security\n  reg query HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\n  netsh advfirewall show allprofiles\n  dir C:\\Users\\Public\n  clear';
    } else if (lower === 'whoami') {
      out = 'WORKSTATION-WIN11\\StudentUser (Privilege Level: Standard User)';
    } else if (lower.includes('get-process')) {
      out = procs
        .filter((p) => !p.terminated)
        .map(
          (p) =>
            `PID ${p.pid}   ${p.name.padEnd(18)}   Publisher: ${p.publisher}   Net: ${p.network}`
        )
        .join('\n');
    } else if (lower.includes('get-nettcpconnection')) {
      out = procTerminated
        ? 'Proto  LocalAddress    RemoteAddress         State        OwningProcess\nTCP    10.10.20.15:443 52.18.44.10:443       Established  1024 (explorer.exe)'
        : 'Proto  LocalAddress      RemoteAddress           State        OwningProcess\nTCP    10.10.20.15:49152 185.220.101.9:4444      Established  4412 (updater_svc.exe) [FLAGGED]\nTCP    10.10.20.15:443   52.18.44.10:443         Established  1024 (explorer.exe)';
    } else if (lower.includes('get-winevent')) {
      out =
        'TimeCreated         Id     LevelDisplayName  Message\n09:10:12 UTC        4625   Audit Failure     An account failed to log on (Source IP: 192.168.50.88, Target: Administrator)\n09:11:04 UTC        7045   Information       A new service was installed: UpdaterSvc (C:\\Users\\Public\\updater_svc.exe)\n09:15:20 UTC        4624   Audit Success     StudentUser logged on interactively';
    } else if (lower.includes('reg query')) {
      out = `HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\n    UpdateHelper    REG_SZ    C:\\Users\\Public\\svchost_helper.vbs  [${
        startupDisabled ? 'DISABLED' : 'ACTIVE'
      }]`;
    } else if (lower.includes('dir') && lower.includes('public')) {
      out =
        'Directory: C:\\Users\\Public\n-a---  2.1 KB  svchost_helper.vbs  [Suspicious VBS Startup Script]\n-a---  14 KB   updater_svc.exe     [Unsigned Executable]';
    } else if (lower.includes('netsh')) {
      out = `Domain Profile: ON\nPrivate Profile: ON\nPublic Profile: ON\nInbound TCP 4444 Rule: ${
        fw4444Blocked ? 'BLOCKED (Hardened)' : 'ALLOW Any -> Local (Insecure)'
      }`;
    } else {
      out = `Simulated shell: command '${cmd}' is not whitelisted in this safe training sandbox. Type 'help' to list allowed inspection commands.`;
    }

    setPsLogs((prev) => [...prev, { cmd, out }]);
    setPsInput('');
  };

  const desktopApps: { id: WinApp; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'taskmgr', label: 'Task Manager', icon: Activity },
    { id: 'powershell', label: 'PowerShell', icon: TerminalIcon },
    { id: 'events', label: 'Event Viewer', icon: FileText },
    { id: 'firewall', label: 'Firewall', icon: Flame },
    { id: 'explorer', label: 'File Explorer', icon: FolderOpen },
    { id: 'defender', label: 'Security Center', icon: ShieldCheck },
  ];

  return (
    <div className="cyber-card overflow-hidden bg-[#06184C] text-white border border-[#1E293B]">
      {/* Windows Header Strip */}
      <div className="px-4 py-3 bg-[#0A1324] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Monitor className="w-4 h-4 text-[#38BDF8]" />
          <span className="text-xs font-bold text-white">
            Windows 11 Endpoint Simulator (WORKSTATION-WIN11)
          </span>
        </div>
        <div className="text-xs font-bold">
          Endpoint Status:{' '}
          <span className={isSecured ? 'text-[#34D399]' : 'text-[#FBBF24]'}>
            {isSecured ? 'Protected & Hardened' : 'Action Required (3 Findings)'}
          </span>
        </div>
      </div>

      {/* Desktop Surface */}
      <div className="relative p-4 sm:p-5 bg-gradient-to-br from-[#0A193A] via-[#071535] to-[#051026] min-h-[480px] flex flex-col justify-between gap-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Desktop Shortcuts */}
          <div className="lg:col-span-3 grid grid-cols-3 lg:grid-cols-1 gap-2">
            {desktopApps.map((app) => {
              const Icon = app.icon;
              const active = activeApp === app.id;
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => {
                    setActiveApp(app.id);
                    setStartMenuOpen(false);
                  }}
                  className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 text-xs transition-colors ${
                    active
                      ? 'bg-[#0B5FFF] border-[#38BDF8] text-white font-bold'
                      : 'bg-white/5 border-white/10 text-[#CBD5E1] hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0 text-[#7DD3FC]" />
                  <span className="truncate">{app.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Window Frame */}
          <div className="lg:col-span-9 rounded-2xl bg-[#0D182E] border border-white/15 shadow-2xl overflow-hidden">
            <div className="px-4 py-2.5 bg-[#132240] border-b border-white/10 flex items-center justify-between text-xs font-bold text-white">
              <span>{desktopApps.find((a) => a.id === activeApp)?.label}</span>
              <span className="text-[11px] font-mono text-[#7DD3FC]">Simulated OS Window</span>
            </div>

            <div className="p-4 space-y-4 max-h-[400px] overflow-y-auto">
              {activeApp === 'taskmgr' && (
                <div className="space-y-4">
                  <div className="text-xs font-bold text-white">Running Processes</div>
                  <div className="space-y-2">
                    {procs.map((p) => (
                      <div
                        key={p.pid}
                        className={`p-3 rounded-xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                          p.terminated
                            ? 'bg-white/5 border-white/10 opacity-50'
                            : p.suspicious
                              ? 'bg-[#D97706]/15 border-[#FBBF24]/40'
                              : 'bg-white/5 border-white/10'
                        }`}
                      >
                        <div>
                          <div className="font-mono font-bold text-white tabular-nums">
                            {p.name} (PID {p.pid})
                          </div>
                          <div className="text-[11px] text-[#94A3B8]">
                            {p.publisher} · CPU {p.cpu} · {p.network}
                          </div>
                        </div>
                        {p.suspicious && !p.terminated ? (
                          <button
                            type="button"
                            onClick={() =>
                              setProcs((prev) =>
                                prev.map((x) =>
                                  x.pid === p.pid ? { ...x, terminated: true } : x
                                )
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-[#EF4444] text-white text-[11px] font-bold inline-flex items-center gap-1 shrink-0"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            End Task
                          </button>
                        ) : (
                          <span className="text-[11px] font-semibold text-[#34D399]">
                            {p.terminated ? 'Terminated' : 'Verified'}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Startup Entries Section inside Task Manager */}
                  <div className="pt-2 border-t border-white/10 space-y-2">
                    <div className="text-xs font-bold text-white">Startup Persistence Entries</div>
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="font-mono font-bold text-[#FBBF24]">svchost_helper.vbs</div>
                        <div className="text-[11px] text-[#94A3B8]">
                          Path: C:\Users\Public\svchost_helper.vbs · Publisher: Unknown
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStartupDisabled(true)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold shrink-0 ${
                          startupDisabled
                            ? 'bg-[#0E9F6E]/20 text-[#34D399]'
                            : 'bg-[#D97706] text-white'
                        }`}
                      >
                        {startupDisabled ? 'Disabled' : 'Disable Startup'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeApp === 'powershell' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'Get-Process',
                      'Get-NetTCPConnection',
                      'Get-WinEvent -LogName Security',
                      'reg query HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run',
                    ].map((quick) => (
                      <button
                        key={quick}
                        type="button"
                        onClick={() => runSimPowerShell(quick)}
                        className="px-2.5 py-1 rounded-lg bg-[#0B5FFF]/30 border border-[#38BDF8]/30 font-mono text-[11px] text-[#7DD3FC] hover:text-white"
                      >
                        {quick}
                      </button>
                    ))}
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#050B16] border border-white/10 font-mono text-[11px] space-y-2.5 min-h-[220px]">
                    {psLogs.map((entry, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="text-[#38BDF8]">
                          PS C:\Users\StudentUser&gt; <span className="text-white">{entry.cmd}</span>
                        </div>
                        <pre className="whitespace-pre-wrap text-[#CBD5E1]">{entry.out}</pre>
                      </div>
                    ))}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        runSimPowerShell(psInput);
                      }}
                      className="flex items-center gap-2 pt-1"
                    >
                      <span className="text-[#38BDF8] shrink-0">PS C:\&gt;</span>
                      <input
                        type="text"
                        value={psInput}
                        onChange={(e) => setPsInput(e.target.value)}
                        placeholder="Type PowerShell command (e.g. help, Get-Process)..."
                        className="w-full bg-transparent text-white focus:outline-none"
                      />
                    </form>
                  </div>
                </div>
              )}

              {activeApp === 'events' && (
                <div className="space-y-2.5 text-xs">
                  <div className="text-[#94A3B8]">Windows Security Event Viewer Logs (Sample Records)</div>
                  {[
                    {
                      id: '4625',
                      level: 'Audit Failure (Critical)',
                      source: '192.168.50.88',
                      detail: '14 repeated failed RDP logon attempts against Administrator account.',
                    },
                    {
                      id: '7045',
                      level: 'System Service Alert',
                      source: 'Local Registry',
                      detail: 'New unverified service installed: C:\\Users\\Public\\updater_svc.exe',
                    },
                    {
                      id: '4624',
                      level: 'Audit Success',
                      source: 'Console',
                      detail: 'StudentUser authenticated cleanly.',
                    },
                  ].map((ev) => (
                    <div
                      key={ev.id}
                      className={`p-3 rounded-xl border ${
                        ev.id === '4625'
                          ? 'bg-[#D97706]/15 border-[#FBBF24]/40'
                          : 'bg-white/5 border-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold tabular-nums">
                        <span className="text-[#7DD3FC]">Event ID {ev.id}</span>
                        <span className={ev.id === '4625' ? 'text-[#FBBF24]' : 'text-[#34D399]'}>
                          {ev.level}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#CBD5E1] mt-1">
                        Source: {ev.source} · {ev.detail}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeApp === 'firewall' && (
                <div className="space-y-3 text-xs">
                  <div className="text-[#94A3B8]">Windows Defender Firewall Inbound Rules</div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-white">HTTPS Web Traffic (TCP 443)</div>
                      <div className="text-[11px] text-[#94A3B8]">Scope: Outbound Verified</div>
                    </div>
                    <span className="text-[#34D399] font-bold">ALLOW (Safe)</span>
                  </div>

                  <div
                    className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                      fw4444Blocked
                        ? 'bg-[#0E9F6E]/15 border-[#34D399]/35'
                        : 'bg-[#D97706]/15 border-[#FBBF24]/40'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-white font-mono">
                        Unauthorized Custom Rule (TCP Port 4444)
                      </div>
                      <div className="text-[11px] text-[#CBD5E1]">
                        Allows remote shell communication from Any external IP
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFw4444Blocked(true)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold shrink-0 ${
                        fw4444Blocked ? 'bg-[#0E9F6E] text-white' : 'bg-[#EF4444] text-white'
                      }`}
                    >
                      {fw4444Blocked ? 'Blocked' : 'Block Port 4444'}
                    </button>
                  </div>
                </div>
              )}

              {activeApp === 'explorer' && (
                <div className="space-y-2.5 text-xs">
                  <div className="font-mono text-[#7DD3FC]">C:\Users\Public\</div>
                  <div className="p-3 rounded-xl bg-[#D97706]/15 border border-[#FBBF24]/35 space-y-1">
                    <div className="font-mono font-bold text-white">svchost_helper.vbs (2.1 KB)</div>
                    <div className="font-mono text-[11px] text-[#CBD5E1]">
                      Harmless Lab Metadata Preview: WScript.Shell-&gt;Run(&quot;updater_svc.exe&quot;)
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <div className="font-mono font-bold text-white">updater_svc.exe (14 KB)</div>
                    <div className="text-[11px] text-[#94A3B8]">
                      SHA-256: 7d91e4a0... · Digital Signature: Missing
                    </div>
                  </div>
                </div>
              )}

              {activeApp === 'defender' && (
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                      <div className="font-bold text-white flex items-center gap-1.5">
                        {procTerminated ? (
                          <ShieldCheck className="w-4 h-4 text-[#34D399]" />
                        ) : (
                          <ShieldAlert className="w-4 h-4 text-[#FBBF24]" />
                        )}
                        Process Containment
                      </div>
                      <div className="text-[11px] text-[#94A3B8] mt-1">
                        {procTerminated ? 'updater_svc.exe terminated' : 'updater_svc.exe still running'}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-[#38BDF8]" />
                        User Account Least Privilege
                      </div>
                      <div className="text-[11px] text-[#94A3B8] mt-1">
                        StudentUser is Standard (Non-Admin)
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                      <div className="font-bold text-white">Startup Persistence</div>
                      <div className="text-[11px] text-[#94A3B8] mt-1">
                        {startupDisabled ? 'svchost_helper.vbs disabled' : 'Suspicious VBS entry active'}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                      <div className="font-bold text-white">Windows Firewall Port 4444</div>
                      <div className="text-[11px] text-[#94A3B8] mt-1">
                        {fw4444Blocked ? 'Blocked securely' : 'Open to Any IP'}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDefenderScanRan(true)}
                    className="px-4 py-2 rounded-xl bg-[#0B5FFF] text-white font-bold"
                  >
                    {defenderScanRan ? 'Quick Scan Completed' : 'Run Windows Defender Quick Scan'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Start Menu Popover */}
        {startMenuOpen && (
          <div className="absolute bottom-14 left-4 w-64 p-3 rounded-2xl bg-[#0F172A] border border-white/20 shadow-2xl space-y-1.5 z-20">
            <div className="text-[11px] font-bold text-[#7DD3FC] px-2 pb-1">Start Menu</div>
            {desktopApps.map((app) => (
              <button
                key={app.id}
                type="button"
                onClick={() => {
                  setActiveApp(app.id);
                  setStartMenuOpen(false);
                }}
                className="w-full px-3 py-2 rounded-xl text-left text-xs text-white hover:bg-white/10"
              >
                {app.label}
              </button>
            ))}
          </div>
        )}

        {/* Windows Taskbar */}
        <div className="px-3 py-2 rounded-xl bg-[#050B16] border border-white/10 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStartMenuOpen((v) => !v)}
              className="px-3 py-1.5 rounded-lg bg-[#0B5FFF] text-white font-bold inline-flex items-center gap-1.5"
            >
              <Power className="w-3.5 h-3.5" />
              Start
            </button>
            <span className="hidden sm:inline text-[11px] text-[#94A3B8]">
              Active Window: {desktopApps.find((a) => a.id === activeApp)?.label}
            </span>
          </div>
          <div className="text-[11px] font-mono text-[#CBD5E1] tabular-nums">
            09:42 AM · Defender {isSecured ? 'OK' : 'Alert'}
          </div>
        </div>
      </div>
    </div>
  );
};
