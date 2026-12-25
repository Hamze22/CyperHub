import React, { useEffect, useRef, useState } from 'react';
import { Terminal as TerminalIcon, FolderTree, Play, RotateCcw } from 'lucide-react';

interface SimulatorProps {
  resetSignal: number;
  onAutoMissionReady?: (missionId: string, ready: boolean) => void;
}

interface SimNode {
  type: 'dir' | 'file';
  name: string;
  perms: string;
  owner: string;
  content?: string;
  children?: Record<string, SimNode>;
}

const createInitialFS = (): Record<string, SimNode> => ({
  home: {
    type: 'dir',
    name: 'home',
    perms: 'drwxr-xr-x',
    owner: 'root',
    children: {
      kali: {
        type: 'dir',
        name: 'kali',
        perms: 'drwxr-xr-x',
        owner: 'kali',
        children: {
          'notes.txt': {
            type: 'file',
            name: 'notes.txt',
            perms: '-rw-r--r--',
            owner: 'kali',
            content:
              'CyberHub Kali Sandbox Notes:\n1. Inspect hidden dotfiles using ls -la\n2. Check network interfaces with ip addr\n3. Run scripts/recon.sh with bash',
          },
          '.secret_env': {
            type: 'file',
            name: '.secret_env',
            perms: '-rw-------',
            owner: 'kali',
            content:
              'LAB_ENV=isolated_sandbox\nDOTFILE_TOKEN=CyberHub{k4l1_d0tf1l3_f0und}\nROLE=student',
          },
          scripts: {
            type: 'dir',
            name: 'scripts',
            perms: 'drwxr-xr-x',
            owner: 'kali',
            children: {
              'recon.sh': {
                type: 'file',
                name: 'recon.sh',
                perms: '-rwxr-xr-x',
                owner: 'kali',
                content:
                  '#!/bin/bash\necho "[*] Auditing simulated scope..."\necho "[+] Target 10.10.10.42 verified in sandbox"\necho "[+] Token: CyberHub{b4sh_sc0p3_v3r1f13d}"',
              },
            },
          },
        },
      },
    },
  },
});

export const LinuxTerminal: React.FC<SimulatorProps> = ({ resetSignal }) => {
  const [fs, setFs] = useState<Record<string, SimNode>>(createInitialFS);
  const [cwd, setCwd] = useState<string[]>(['home', 'kali']);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState<number>(-1);
  const [lines, setLines] = useState<{ prompt: string; cmd: string; out: string }[]>([
    {
      prompt: 'kali@cyberhub:~$',
      cmd: 'welcome',
      out: 'Kali Linux Browser Simulation Active · Type "help" to list safe sandbox commands.',
    },
  ]);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setFs(createInitialFS());
    setCwd(['home', 'kali']);
    setInput('');
    setHistory([]);
    setHistIdx(-1);
    setLines([
      {
        prompt: 'kali@cyberhub:~$',
        cmd: 'welcome',
        out: 'Kali Linux Browser Simulation Active · Type "help" to list safe sandbox commands.',
      },
    ]);
  }, [resetSignal]);

  const resolveDir = (pathSegments: string[], tree: Record<string, SimNode>): SimNode | null => {
    if (pathSegments.length === 0) {
      return { type: 'dir', name: '/', perms: 'drwxr-xr-x', owner: 'root', children: tree };
    }
    let currentMap: Record<string, SimNode> | undefined = tree;
    let node: SimNode | null = null;
    for (const seg of pathSegments) {
      if (!currentMap || !currentMap[seg]) return null;
      node = currentMap[seg];
      currentMap = node.children;
    }
    return node;
  };

  const formatPrompt = (segs: string[]) => {
    const p = '/' + segs.join('/');
    return p === '/home/kali' ? 'kali@cyberhub:~$' : `kali@cyberhub:${p}$`;
  };

  const execute = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const promptStr = formatPrompt(cwd);
    const parts = trimmed.split(/\s+/);
    const cmd = parts[0];
    const arg1 = parts[1] || '';
    let out = '';

    if (cmd === 'clear') {
      setLines([]);
      setInput('');
      return;
    } else if (cmd === 'help') {
      out =
        'Available Simulated Commands:\n  help                  Show this command guide\n  whoami                Display current simulated user\n  pwd                   Print working directory\n  ls / ls -la           List files (use -la to see hidden dotfiles)\n  cd <dir>              Change directory (cd .., cd scripts, cd ~)\n  mkdir <name>          Create a directory in current path\n  touch <file>          Create an empty simulated file\n  cat <file>            Display file contents\n  ip addr               Show simulated network interfaces\n  ping <host>           Simulated ICMP echo check\n  nmap --help           Educational Nmap syntax reference\n  bash scripts/recon.sh Execute the simulated Bash audit script\n  clear                 Clear terminal output';
    } else if (cmd === 'whoami') {
      out = 'kali';
    } else if (cmd === 'pwd') {
      out = '/' + cwd.join('/');
    } else if (cmd === 'ls') {
      const showHidden = parts.includes('-la') || parts.includes('-a') || parts.includes('-al');
      const longFmt = parts.includes('-la') || parts.includes('-l') || parts.includes('-al');
      const dir = resolveDir(cwd, fs);
      if (dir?.children) {
        const items = Object.values(dir.children).filter(
          (item) => showHidden || !item.name.startsWith('.')
        );
        if (longFmt) {
          out = items
            .map((it) => `${it.perms}  1 ${it.owner} ${it.owner}  ${it.type === 'dir' ? '4096' : ' 256'}  ${it.name}`)
            .join('\n');
        } else {
          out = items.map((it) => it.name).join('   ');
        }
      }
    } else if (cmd === 'cd') {
      if (!arg1 || arg1 === '~') {
        setCwd(['home', 'kali']);
        out = 'Changed directory to /home/kali';
      } else if (arg1 === '..') {
        if (cwd.length > 1) {
          setCwd(cwd.slice(0, -1));
        }
        out = '';
      } else {
        const nextSegs = arg1.startsWith('/')
          ? arg1.split('/').filter(Boolean)
          : [...cwd, ...arg1.split('/').filter(Boolean)];
        const target = resolveDir(nextSegs, fs);
        if (target && target.type === 'dir') {
          setCwd(nextSegs);
          out = '';
        } else {
          out = `bash: cd: ${arg1}: No such directory`;
        }
      }
    } else if (cmd === 'mkdir') {
      if (!arg1) {
        out = 'mkdir: missing operand';
      } else {
        const cloned = structuredClone(fs) as Record<string, SimNode>;
        const cur = resolveDir(cwd, cloned);
        if (cur?.children) {
          cur.children[arg1] = {
            type: 'dir',
            name: arg1,
            perms: 'drwxr-xr-x',
            owner: 'kali',
            children: {},
          };
          setFs(cloned);
          out = `Directory '${arg1}' created inside /${cwd.join('/')}`;
        }
      }
    } else if (cmd === 'touch') {
      if (!arg1) {
        out = 'touch: missing file operand';
      } else {
        const cloned = structuredClone(fs) as Record<string, SimNode>;
        const cur = resolveDir(cwd, cloned);
        if (cur?.children) {
          cur.children[arg1] = {
            type: 'file',
            name: arg1,
            perms: '-rw-r--r--',
            owner: 'kali',
            content: '# Created in CyberHub sandbox',
          };
          setFs(cloned);
          out = `Created '${arg1}'`;
        }
      }
    } else if (cmd === 'cat') {
      if (!arg1) {
        out = 'cat: missing filename';
      } else {
        const segs = arg1.split('/').filter(Boolean);
        const targetSegs = arg1.startsWith('/') ? segs : [...cwd, ...segs];
        const node = resolveDir(targetSegs, fs);
        if (node && node.type === 'file') {
          out = node.content || '';
        } else {
          out = `cat: ${arg1}: No such file in simulated sandbox`;
        }
      }
    } else if (cmd === 'ip' && arg1.startsWith('a')) {
      out =
        '1: lo: <LOOPBACK,UP> mtu 65536\n    inet 127.0.0.1/8 scope host lo\n2: eth0: <BROADCAST,MULTICAST,UP> mtu 1500\n    inet 10.10.10.42/24 brd 10.10.10.255 scope global eth0\n    link/ether 02:42:ac:11:00:08';
    } else if (cmd === 'ping') {
      const host = arg1 || '10.10.10.1';
      out = `PING ${host} (${host}) 56(84) bytes of data.\n64 bytes from ${host}: icmp_seq=1 ttl=64 time=1.42 ms\n64 bytes from ${host}: icmp_seq=2 ttl=64 time=1.38 ms\n--- ${host} simulated ping statistics ---\n2 packets transmitted, 2 received, 0% packet loss`;
    } else if (cmd === 'nmap') {
      out =
        'Nmap 7.94 (Educational Help Reference — Simulated Sandbox)\nUsage: nmap [Scan Type] [Options] {target}\n  -sV : Probe open ports to determine service/version info\n  -sC : Run default safe NSE scripts\n  -p- : Scan all 65535 TCP ports';
    } else if (cmd === 'bash' || cmd === './scripts/recon.sh' || cmd === 'scripts/recon.sh') {
      const target = cmd === 'bash' ? arg1 : cmd;
      if (target.includes('recon.sh')) {
        out =
          '[*] Auditing simulated scope...\n[+] Host 10.10.10.42 interface verified\n[+] Bash script output token: CyberHub{b4sh_sc0p3_v3r1f13d}';
      } else {
        out = `bash: ${target}: script not found (try bash scripts/recon.sh)`;
      }
    } else {
      out = `kali: ${cmd}: command not in sandbox whitelist. Type 'help' to see supported commands.`;
    }

    setLines((prev) => [...prev, { prompt: promptStr, cmd: trimmed, out }]);
    setHistory((prev) => [trimmed, ...prev].slice(0, 30));
    setHistIdx(-1);
    setInput('');
  };

  const currentDirNode = resolveDir(cwd, fs);
  const currentEntries = currentDirNode?.children ? Object.values(currentDirNode.children) : [];

  return (
    <div className="cyber-card overflow-hidden bg-[#06184C] text-white">
      <div className="px-4 py-3 bg-[#0A1324] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-4 h-4 text-[#22C55E]" />
          <span className="text-xs font-bold text-white">
            Kali Linux Shell &amp; Bash Scripting Sandbox
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['ls -la', 'cat .secret_env', 'ip addr', 'bash scripts/recon.sh'].map((quick) => (
            <button
              key={quick}
              type="button"
              onClick={() => execute(quick)}
              className="px-2.5 py-1 rounded-lg bg-[#0B5FFF]/25 border border-[#38BDF8]/30 font-mono text-[11px] text-[#7DD3FC] hover:text-white inline-flex items-center gap-1"
            >
              <Play className="w-3 h-3" />
              {quick}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Virtual Directory Inspector */}
        <div className="lg:col-span-4 p-4 bg-[#0A1324] border-b lg:border-b-0 lg:border-r border-white/10 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-[#7DD3FC]">
            <span className="flex items-center gap-1.5">
              <FolderTree className="w-4 h-4" />
              Simulated Directory Tree
            </span>
            <button
              type="button"
              onClick={() => setCwd(['home', 'kali'])}
              className="text-[11px] text-[#94A3B8] hover:text-white inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              ~
            </button>
          </div>
          <div className="font-mono text-[11px] text-[#CBD5E1] bg-white/5 px-2.5 py-1.5 rounded-lg">
            pwd: /{' '}
            <span className="text-[#34D399]">{cwd.join('/')}</span>
          </div>
          <div className="space-y-1.5 text-xs font-mono">
            {currentEntries.map((entry) => (
              <div
                key={entry.name}
                className="p-2 rounded-lg bg-white/5 border border-white/10 flex items-center justify-between gap-2"
              >
                <span className={entry.type === 'dir' ? 'text-[#38BDF8]' : 'text-[#E2E8F0]'}>
                  {entry.type === 'dir' ? `${entry.name}/` : entry.name}
                </span>
                <span className="text-[10px] text-[#94A3B8]">{entry.perms}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Terminal */}
        <div
          className="lg:col-span-8 p-4 bg-[#050B16] font-mono text-xs min-h-[380px] max-h-[460px] overflow-y-auto space-y-2.5 cursor-text"
          onClick={() => inputRef.current?.focus()}
        >
          {lines.map((l, idx) => (
            <div key={idx} className="space-y-1">
              <div className="text-[#22C55E]">
                {l.prompt} <span className="text-white">{l.cmd}</span>
              </div>
              {l.out && <pre className="whitespace-pre-wrap text-[#CBD5E1] leading-relaxed">{l.out}</pre>}
            </div>
          ))}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              execute(input);
            }}
            className="flex items-center gap-2 pt-1"
          >
            <span className="text-[#22C55E] shrink-0">{formatPrompt(cwd)}</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowUp' && history.length > 0) {
                  e.preventDefault();
                  const next = Math.min(history.length - 1, histIdx + 1);
                  setHistIdx(next);
                  setInput(history[next] || '');
                } else if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  const next = histIdx - 1;
                  if (next < 0) {
                    setHistIdx(-1);
                    setInput('');
                  } else {
                    setHistIdx(next);
                    setInput(history[next] || '');
                  }
                }
              }}
              placeholder="type help, ls -la, cat .secret_env, ip addr..."
              className="w-full bg-transparent text-white placeholder-[#64748B] focus:outline-none"
            />
          </form>
        </div>
      </div>
    </div>
  );
};
