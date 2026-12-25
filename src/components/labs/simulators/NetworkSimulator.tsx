import React, { useEffect, useState } from 'react';
import { Network, ShieldAlert, ShieldCheck, Search, Activity } from 'lucide-react';

interface SimulatorProps {
  resetSignal: number;
  onAutoMissionReady?: (missionId: string, ready: boolean) => void;
}

const TOPOLOGY_NODES = [
  { id: 'internet', label: 'Internet WAN', ip: '0.0.0.0/0', role: 'Untrusted External Network', x: 85, y: 110 },
  { id: 'firewall', label: 'Edge Firewall', ip: '203.0.113.1', role: 'Perimeter Packet Filter', x: 245, y: 110 },
  { id: 'dmz', label: 'DMZ Web Server', ip: '172.16.10.20', role: 'HTTPS Port 443 Public Tier', x: 420, y: 45 },
  { id: 'ws', label: 'Workstation-A', ip: '10.20.1.15', role: 'Client Endpoint (DNS Audit)', x: 420, y: 175 },
  { id: 'db', label: 'DB-Server', ip: '10.20.2.50', role: 'PostgreSQL Port 5432 Tier', x: 590, y: 110 },
];

const SIM_PACKETS = [
  { id: 1, proto: 'TCP', src: '203.0.113.44', dst: '172.16.10.20:443', info: 'SYN -> SYN-ACK -> ACK (TLS Handshake)', risk: false },
  { id: 2, proto: 'DNS', src: '10.20.1.15', dst: '10.20.0.2:53', info: 'Query A c2-beacon.bad-net.test (NXDOMAIN/Flagged)', risk: true },
  { id: 3, proto: 'TCP', src: '198.51.100.77', dst: '10.20.2.50:5432', info: 'Direct External Connection to DB Port 5432!', risk: true },
  { id: 4, proto: 'DNS', src: '10.20.1.15', dst: '10.20.0.2:53', info: 'Query A portal.cyberhub.edu -> 172.16.10.20', risk: false },
];

export const NetworkSimulator: React.FC<SimulatorProps> = ({
  resetSignal,
  onAutoMissionReady,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState('db');
  const [protoFilter, setProtoFilter] = useState<'ALL' | 'TCP' | 'DNS'>('ALL');
  const [dbRuleDenied, setDbRuleDenied] = useState(false);
  const [beaconBlocked, setBeaconBlocked] = useState(false);
  const [dnsQuery, setDnsQuery] = useState('c2-beacon.bad-net.test');
  const [dnsOut, setDnsOut] = useState('');

  useEffect(() => {
    setSelectedNodeId('db');
    setProtoFilter('ALL');
    setDbRuleDenied(false);
    setBeaconBlocked(false);
    setDnsOut('');
  }, [resetSignal]);

  const isNetSecured = dbRuleDenied && beaconBlocked;

  useEffect(() => {
    onAutoMissionReady?.('net-m3', isNetSecured);
  }, [isNetSecured, onAutoMissionReady]);

  const selectedNode = TOPOLOGY_NODES.find((n) => n.id === selectedNodeId) || TOPOLOGY_NODES[0];
  const visiblePackets = SIM_PACKETS.filter(
    (p) => protoFilter === 'ALL' || p.proto === protoFilter
  );

  return (
    <div className="cyber-card overflow-hidden bg-[#06184C] text-white">
      <div className="px-4 py-3 bg-[#0A1324] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Network className="w-4 h-4 text-[#38BDF8]" />
          <span className="text-xs font-bold text-white">
            Enterprise Network Topology, Firewall &amp; Packet Inspector
          </span>
        </div>
        <span className={`text-xs font-bold ${isNetSecured ? 'text-[#34D399]' : 'text-[#FBBF24]'}`}>
          {isNetSecured ? 'Topology Hardened' : 'Exposed Database & Beacon Alert'}
        </span>
      </div>

      <div className="p-4 sm:p-5 space-y-5">
        {/* Interactive SVG Network Diagram */}
        <div className="rounded-2xl bg-[#050B16] border border-white/10 p-3 overflow-x-auto">
          <svg viewBox="0 0 680 220" className="w-full min-w-[560px] h-48">
            <line x1="85" y1="110" x2="245" y2="110" stroke="#38BDF8" strokeWidth="2.5" />
            <line x1="245" y1="110" x2="420" y2="45" stroke="#38BDF8" strokeWidth="2" />
            <line x1="245" y1="110" x2="420" y2="175" stroke="#38BDF8" strokeWidth="2" />
            <line x1="420" y1="45" x2="590" y2="110" stroke="#34D399" strokeWidth="2" />
            <line
              x1="245"
              y1="110"
              x2="590"
              y2="110"
              stroke={dbRuleDenied ? '#34D399' : '#FBBF24'}
              strokeWidth="2"
              strokeDasharray="6 4"
            />
            {TOPOLOGY_NODES.map((node) => {
              const active = node.id === selectedNodeId;
              return (
                <g
                  key={node.id}
                  onClick={() => setSelectedNodeId(node.id)}
                  className="cursor-pointer"
                >
                  <rect
                    x={node.x - 62}
                    y={node.y - 24}
                    width="124"
                    height="48"
                    rx="12"
                    fill={active ? '#0B5FFF' : '#0F172A'}
                    stroke={active ? '#7DD3FC' : '#334155'}
                    strokeWidth="2"
                  />
                  <text
                    x={node.x}
                    y={node.y - 4}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="11"
                    fontWeight="bold"
                  >
                    {node.label}
                  </text>
                  <text
                    x={node.x}
                    y={node.y + 13}
                    textAnchor="middle"
                    fill="#7DD3FC"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {node.ip}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Firewall Rules & Node Inspector */}
          <div className="lg:col-span-6 space-y-3">
            <div className="p-3.5 rounded-xl bg-[#0A1324] border border-white/10 text-xs space-y-1">
              <div className="font-bold text-[#7DD3FC]">
                Selected Node: {selectedNode.label} ({selectedNode.ip})
              </div>
              <div className="text-[#CBD5E1]">{selectedNode.role}</div>
              {selectedNode.id === 'db' && (
                <div className="font-mono text-[#FBBF24]">
                  Warning: TCP Port 5432 is reachable externally until Firewall Rule #2 is switched to DENY.
                </div>
              )}
            </div>

            <div className="p-3.5 rounded-xl bg-[#0A1324] border border-white/10 space-y-2.5 text-xs">
              <div className="font-bold text-white flex items-center gap-1.5">
                {isNetSecured ? (
                  <ShieldCheck className="w-4 h-4 text-[#34D399]" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-[#FBBF24]" />
                )}
                Edge Firewall Rules
              </div>

              <div className="p-2.5 rounded-lg bg-white/5 flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] tabular-nums">
                  0.0.0.0/0 -&gt; DB-Server:5432 (PostgreSQL)
                </span>
                <button
                  type="button"
                  onClick={() => setDbRuleDenied(true)}
                  className={`px-2.5 py-1 rounded-lg font-bold text-[11px] ${
                    dbRuleDenied ? 'bg-[#0E9F6E] text-white' : 'bg-[#EF4444] text-white'
                  }`}
                >
                  {dbRuleDenied ? 'DENY' : 'ALLOW -> Set DENY'}
                </button>
              </div>

              <div className="p-2.5 rounded-lg bg-white/5 flex items-center justify-between gap-2">
                <span className="font-mono text-[11px]">
                  Outbound -&gt; c2-beacon.bad-net.test
                </span>
                <button
                  type="button"
                  onClick={() => setBeaconBlocked(true)}
                  className={`px-2.5 py-1 rounded-lg font-bold text-[11px] ${
                    beaconBlocked ? 'bg-[#0E9F6E] text-white' : 'bg-[#EF4444] text-white'
                  }`}
                >
                  {beaconBlocked ? 'BLOCKED' : 'Block Domain'}
                </button>
              </div>
            </div>
          </div>

          {/* Packet Analyzer & DNS Inspector */}
          <div className="lg:col-span-6 space-y-3">
            <div className="p-3.5 rounded-xl bg-[#0A1324] border border-white/10 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-[#38BDF8]" />
                  Simulated Packet Inspector
                </div>
                <div className="flex gap-1">
                  {(['ALL', 'TCP', 'DNS'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setProtoFilter(f)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold ${
                        protoFilter === f ? 'bg-[#0B5FFF] text-white' : 'bg-white/10 text-[#CBD5E1]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 font-mono text-[11px] tabular-nums">
                {visiblePackets.map((pkt) => (
                  <div
                    key={pkt.id}
                    className={`p-2 rounded-lg border ${
                      pkt.risk
                        ? 'bg-[#D97706]/15 border-[#FBBF24]/40 text-[#FBBF24]'
                        : 'bg-[#050B16] border-white/10 text-[#CBD5E1]'
                    }`}
                  >
                    <div>
                      [{pkt.proto}] {pkt.src} -&gt; {pkt.dst}
                    </div>
                    <div className="text-white/90">{pkt.info}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0A1324] border border-white/10 space-y-2 text-xs">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5 text-[#38BDF8]" />
                Simulated DNS Analyzer (nslookup)
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={dnsQuery}
                  onChange={(e) => setDnsQuery(e.target.value)}
                  className="flex-1 h-8 px-2.5 rounded-lg bg-[#050B16] border border-white/15 font-mono text-[11px] text-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    setDnsOut(
                      dnsQuery.includes('bad-net')
                        ? 'Sinkholed / Flagged Malicious C2 Domain (Reputation: High Risk)'
                        : `Resolved ${dnsQuery} -> 172.16.10.20 (Internal DMZ)`
                    )
                  }
                  className="px-3 h-8 rounded-lg bg-[#0B5FFF] text-white text-[11px] font-bold"
                >
                  Lookup
                </button>
              </div>
              {dnsOut && <div className="font-mono text-[11px] text-[#7DD3FC]">{dnsOut}</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
