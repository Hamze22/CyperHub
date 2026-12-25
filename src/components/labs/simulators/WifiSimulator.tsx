import React, { useEffect, useState } from 'react';
import {
  Wifi,
  Router,
  ShieldAlert,
  ShieldCheck,
  Radio,
  Users,
  Activity,
  Lock,
} from 'lucide-react';

interface SimulatorProps {
  resetSignal: number;
  onAutoMissionReady?: (missionId: string, ready: boolean) => void;
}

interface VirtualWifiNetwork {
  ssid: string;
  bssid: string;
  channel: number;
  signal: string;
  encryption: 'WPA3-SAE' | 'WPA2-PSK' | 'WPA2-TKIP' | 'WEP' | 'Open';
  status: string;
  suspicious?: boolean;
}

const FICTIONAL_NETWORKS: VirtualWifiNetwork[] = [
  {
    ssid: 'CyberHub_Office_5G',
    bssid: '00:1A:2B:3C:4D:10',
    channel: 36,
    signal: '-46 dBm',
    encryption: 'WPA3-SAE',
    status: 'Trusted Corporate',
  },
  {
    ssid: 'HomeNet_2019',
    bssid: 'AA:BB:CC:11:22:33',
    channel: 6,
    signal: '-61 dBm',
    encryption: 'WEP',
    status: 'Legacy Broken WEP',
    suspicious: true,
  },
  {
    ssid: 'CyberCafe_Guest',
    bssid: '14:91:82:44:55:01',
    channel: 1,
    signal: '-68 dBm',
    encryption: 'WPA2-PSK',
    status: 'Verified Store AP',
  },
  {
    ssid: 'CyberCafe_Guest',
    bssid: 'DE:AD:BE:EF:13:37',
    channel: 11,
    signal: '-38 dBm',
    encryption: 'Open',
    status: 'Rogue Evil Twin AP',
    suspicious: true,
  },
  {
    ssid: 'IoT_Lab_Sensors',
    bssid: '00:E0:4C:99:11:02',
    channel: 6,
    signal: '-73 dBm',
    encryption: 'WPA2-TKIP',
    status: 'Weak TKIP Cipher',
  },
];

export const WifiSimulator: React.FC<SimulatorProps> = ({
  resetSignal,
  onAutoMissionReady,
}) => {
  const [tab, setTab] = useState<'scanner' | 'router' | 'packets' | 'compare'>('scanner');
  const [scanned, setScanned] = useState(true);
  const [blockedMacs, setBlockedMacs] = useState<string[]>([]);

  // Router hardening controls
  const [encryption, setEncryption] = useState<'WEP' | 'WPA2-TKIP' | 'WPA2-AES' | 'WPA3-SAE'>('WPA2-TKIP');
  const [wpsEnabled, setWpsEnabled] = useState<boolean>(true);
  const [clientIsolation, setClientIsolation] = useState<boolean>(false);
  const [adminPassword, setAdminPassword] = useState<string>('admin123');
  const [testPhrase, setTestPhrase] = useState<string>('Summer2026!');

  useEffect(() => {
    setTab('scanner');
    setScanned(true);
    setBlockedMacs([]);
    setEncryption('WPA2-TKIP');
    setWpsEnabled(true);
    setClientIsolation(false);
    setAdminPassword('admin123');
  }, [resetSignal]);

  const strongAdminPass =
    adminPassword.length >= 12 && adminPassword.toLowerCase() !== 'admin123';
  const routerChecks = [
    { label: 'WPA3-SAE Encryption Enabled', ok: encryption === 'WPA3-SAE' },
    { label: 'WPS PIN Disabled', ok: !wpsEnabled },
    { label: 'Client Isolation Enabled', ok: clientIsolation },
    { label: 'Strong Router Passphrase (12+ chars)', ok: strongAdminPass },
  ];
  const scorePct = Math.round(
    (routerChecks.filter((c) => c.ok).length / routerChecks.length) * 100
  );
  const isRouterSecure = scorePct === 100;

  useEffect(() => {
    onAutoMissionReady?.('wifi-m4', isRouterSecure);
  }, [isRouterSecure, onAutoMissionReady]);

  const measureStrength = (pw: string) => {
    let score = 0;
    if (pw.length >= 12) score += 40;
    else if (pw.length >= 8) score += 20;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 20;
    if (/\d/.test(pw)) score += 20;
    if (/[^A-Za-z0-9]/.test(pw)) score += 20;
    return Math.min(100, score);
  };

  const phraseStrength = measureStrength(testPhrase);

  return (
    <div className="cyber-card overflow-hidden bg-[#06184C] text-white">
      <div className="px-4 py-3 bg-[#0A1324] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Wifi className="w-4 h-4 text-[#38BDF8]" />
          <span className="text-xs font-bold text-white">
            Virtual WiFi Router &amp; Fictional Airspace Lab
          </span>
        </div>
        <span className="text-[11px] font-semibold text-[#7DD3FC]">
          Router Security: <strong className={isRouterSecure ? 'text-[#34D399]' : 'text-[#FBBF24]'}>{scorePct}%</strong>
        </span>
      </div>

      {/* Sub-navigation */}
      <div className="px-4 pt-3 flex flex-wrap gap-2 border-b border-white/10 pb-3">
        {[
          { id: 'scanner', label: 'WiFi Discovery', icon: Radio },
          { id: 'router', label: 'Router Admin', icon: Router },
          { id: 'packets', label: 'Simulated Packets', icon: Activity },
          { id: 'compare', label: 'WPA2 vs WPA3 & Password', icon: Lock },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${
                tab === item.id
                  ? 'bg-[#0B5FFF] text-white'
                  : 'bg-white/10 text-[#CBD5E1] hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {tab === 'scanner' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-[#BAE6FD]">
                100% fictional training SSIDs — never touches real wireless interfaces.
              </div>
              <button
                type="button"
                onClick={() => setScanned(true)}
                className="px-3 py-1.5 rounded-xl bg-[#0B5FFF] text-white text-xs font-bold"
              >
                {scanned ? 'Rescan Virtual Airwaves' : 'Scan Virtual Airwaves'}
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0A1324] text-[#94A3B8]">
                  <tr>
                    <th className="p-3">SSID</th>
                    <th className="p-3">BSSID (MAC)</th>
                    <th className="p-3">Ch</th>
                    <th className="p-3">Signal</th>
                    <th className="p-3">Encryption</th>
                    <th className="p-3">Assessment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 tabular-nums">
                  {FICTIONAL_NETWORKS.map((net) => (
                    <tr
                      key={net.bssid}
                      className={net.suspicious ? 'bg-[#D97706]/10' : 'bg-white/5'}
                    >
                      <td className="p-3 font-bold text-white">{net.ssid}</td>
                      <td className="p-3 font-mono text-[#7DD3FC]">{net.bssid}</td>
                      <td className="p-3 text-[#CBD5E1]">{net.channel}</td>
                      <td className="p-3 text-[#CBD5E1]">{net.signal}</td>
                      <td className="p-3 font-mono font-bold text-white">{net.encryption}</td>
                      <td
                        className={`p-3 font-semibold ${
                          net.suspicious ? 'text-[#FBBF24]' : 'text-[#34D399]'
                        }`}
                      >
                        {net.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Simulated Connected Clients */}
            <div className="pt-2 space-y-2">
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#38BDF8]" />
                Virtual Router Connected Devices (192.168.1.0/24)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                {[
                  { name: 'Student-Laptop', ip: '192.168.1.14', mac: '3C:52:82:10:44:21', rogue: false },
                  { name: 'Unknown-Device-89', ip: '192.168.1.89', mac: 'F0:18:98:AA:BB:CC', rogue: true },
                ].map((dev) => {
                  const blocked = blockedMacs.includes(dev.mac);
                  return (
                    <div
                      key={dev.mac}
                      className="p-3 rounded-xl bg-[#0A1324] border border-white/10 flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-bold text-white">{dev.name}</div>
                        <div className="font-mono text-[11px] text-[#94A3B8] tabular-nums">
                          {dev.ip} · {dev.mac}
                        </div>
                      </div>
                      {dev.rogue ? (
                        <button
                          type="button"
                          onClick={() => setBlockedMacs((prev) => [...prev, dev.mac])}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                            blocked ? 'bg-[#0E9F6E] text-white' : 'bg-[#EF4444] text-white'
                          }`}
                        >
                          {blocked ? 'MAC Blocked' : 'Block Device'}
                        </button>
                      ) : (
                        <span className="text-[#34D399] font-semibold">Authorized</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {tab === 'router' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-7 space-y-3">
              <div className="p-3.5 rounded-xl bg-[#0A1324] border border-white/10 space-y-2">
                <label className="block text-xs font-bold text-white">
                  Wireless Security Encryption Standard
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['WEP', 'WPA2-TKIP', 'WPA2-AES', 'WPA3-SAE'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setEncryption(mode)}
                      className={`py-2 px-2 rounded-xl text-xs font-mono font-bold border ${
                        encryption === mode
                          ? 'bg-[#0B5FFF] border-[#38BDF8] text-white'
                          : 'bg-white/5 border-white/10 text-[#CBD5E1]'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setWpsEnabled((v) => !v)}
                  className="p-3.5 rounded-xl bg-[#0A1324] border border-white/10 text-left flex items-center justify-between"
                >
                  <div>
                    <div className="text-xs font-bold text-white">WPS PIN Setup</div>
                    <div className="text-[11px] text-[#94A3B8]">Vulnerable to PIN brute force</div>
                  </div>
                  <span className={wpsEnabled ? 'text-xs font-bold text-[#FBBF24]' : 'text-xs font-bold text-[#34D399]'}>
                    {wpsEnabled ? 'ON (Risk)' : 'OFF'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setClientIsolation((v) => !v)}
                  className="p-3.5 rounded-xl bg-[#0A1324] border border-white/10 text-left flex items-center justify-between"
                >
                  <div>
                    <div className="text-xs font-bold text-white">AP Client Isolation</div>
                    <div className="text-[11px] text-[#94A3B8]">Block peer-to-peer lateral scanning</div>
                  </div>
                  <span className={clientIsolation ? 'text-xs font-bold text-[#34D399]' : 'text-xs font-bold text-[#FBBF24]'}>
                    {clientIsolation ? 'ENABLED' : 'OFF'}
                  </span>
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0A1324] border border-white/10 space-y-2">
                <label className="block text-xs font-bold text-white">
                  Router Admin Passphrase (replace default &quot;admin123&quot;, min 12 chars)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="flex-1 h-9 px-3 rounded-xl bg-[#050B16] border border-white/15 font-mono text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setAdminPassword('CyberHub!WiFi#2026')}
                    className="px-3 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-[#7DD3FC]"
                  >
                    Generate Strong
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 p-4 rounded-2xl bg-[#0A1324] border border-white/15 space-y-3">
              <div className="text-xs font-bold text-[#7DD3FC] flex items-center gap-1.5">
                {isRouterSecure ? (
                  <ShieldCheck className="w-4 h-4 text-[#34D399]" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-[#FBBF24]" />
                )}
                Router Hardening Checklist ({scorePct}%)
              </div>
              <div className="space-y-2">
                {routerChecks.map((c) => (
                  <div
                    key={c.label}
                    className={`p-2.5 rounded-xl text-xs flex items-center justify-between border ${
                      c.ok
                        ? 'bg-[#0E9F6E]/15 border-[#34D399]/35 text-[#34D399]'
                        : 'bg-white/5 border-white/10 text-[#CBD5E1]'
                    }`}
                  >
                    <span>{c.label}</span>
                    <span className="font-bold">{c.ok ? 'Done' : 'Fix'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'packets' && (
          <div className="p-4 rounded-xl bg-[#050B16] border border-white/10 font-mono text-[11px] space-y-2">
            <div className="text-[#7DD3FC]">Simulated 802.11 Wireless Frame Inspector</div>
            <div className="text-[#CBD5E1]">
              [Beacon] SSID=CyberCafe_Guest BSSID=14:91:82:44:55:01 Ch=1 Auth=WPA2-PSK RSSI=-68dBm (Authentic)
            </div>
            <div className="text-[#FBBF24]">
              [ALERT] Duplicate SSID &quot;CyberCafe_Guest&quot; detected! BSSID=DE:AD:BE:EF:13:37 Ch=11 Auth=OPEN RSSI=-38dBm (Evil Twin Rogue AP)
            </div>
            <div className="text-[#34D399]">
              [SAE-Commit] SSID=CyberHub_Office_5G BSSID=00:1A:2B:3C:4D:10 Dragonfly Mutual Auth Verified
            </div>
          </div>
        )}

        {tab === 'compare' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-4 rounded-xl bg-[#0A1324] border border-white/10 space-y-1.5">
                <div className="font-bold text-[#FBBF24]">WPA2-PSK (Legacy 4-Way Handshake)</div>
                <p className="text-[#CBD5E1] leading-relaxed">
                  Uses AES-CCMP, but captured 4-way handshakes can be subjected to offline dictionary guessing attacks if the passphrase is short.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#0E9F6E]/15 border border-[#34D399]/35 space-y-1.5">
                <div className="font-bold text-[#34D399]">WPA3-SAE (Simultaneous Authentication of Equals)</div>
                <p className="text-[#E2E8F0] leading-relaxed">
                  Replaces PSK handshake with Dragonfly key exchange, enforcing forward secrecy and blocking offline dictionary attacks.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#0A1324] border border-white/10 space-y-2 text-xs">
              <div className="font-bold text-white">WiFi Passphrase Strength Analyzer</div>
              <input
                type="text"
                value={testPhrase}
                onChange={(e) => setTestPhrase(e.target.value)}
                placeholder="Test a sample WiFi passphrase..."
                className="w-full h-9 px-3 rounded-xl bg-[#050B16] border border-white/15 font-mono text-white"
              />
              <div className="flex items-center justify-between text-[11px] tabular-nums">
                <span className="text-[#94A3B8]">Estimated Resistance Score</span>
                <span className={phraseStrength >= 80 ? 'text-[#34D399] font-bold' : 'text-[#FBBF24] font-bold'}>
                  {phraseStrength}/100 ({phraseStrength >= 80 ? 'Strong' : 'Needs Length/Entropy'})
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
