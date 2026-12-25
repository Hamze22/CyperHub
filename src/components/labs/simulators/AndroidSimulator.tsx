import React, { useEffect, useState } from 'react';
import {
  Smartphone,
  ShieldAlert,
  ShieldCheck,
  Camera,
  Mic,
  FolderOpen,
  Image as ImageIcon,
  Settings,
  MessageSquare,
  Grid,
  ArrowLeft,
  Lock,
  Trash2,
  Wifi,
  BatteryCharging,
} from 'lucide-react';

interface SimulatorProps {
  resetSignal: number;
  onAutoMissionReady?: (missionId: string, ready: boolean) => void;
}

type PhoneScreen =
  | 'home'
  | 'apps'
  | 'permissions'
  | 'sensors'
  | 'files'
  | 'gallery'
  | 'messages'
  | 'settings'
  | 'security';

interface VirtualApp {
  id: string;
  name: string;
  packageName: string;
  version: string;
  source: string;
  signedBy: string;
  risk: 'High' | 'Low';
  permissions: {
    CAMERA: boolean;
    RECORD_AUDIO: boolean;
    READ_SMS: boolean;
    ACCESS_FINE_LOCATION: boolean;
  };
  uninstalled?: boolean;
}

const INITIAL_APPS: VirtualApp[] = [
  {
    id: 'flashlight',
    name: 'FlashLight Pro',
    packageName: 'com.flashlight.pro.spy',
    version: '2.4.1',
    source: 'Unknown APK (Browser Download)',
    signedBy: 'Self-Signed / Unverified Debug Key',
    risk: 'High',
    permissions: {
      CAMERA: true,
      RECORD_AUDIO: true,
      READ_SMS: true,
      ACCESS_FINE_LOCATION: true,
    },
    uninstalled: false,
  },
  {
    id: 'banksom',
    name: 'BankSom Mobile',
    packageName: 'com.banksom.mobile',
    version: '5.2.0',
    source: 'Official App Store',
    signedBy: 'BankSom Verified Release Key',
    risk: 'Low',
    permissions: {
      CAMERA: false,
      RECORD_AUDIO: false,
      READ_SMS: false,
      ACCESS_FINE_LOCATION: false,
    },
  },
  {
    id: 'notes',
    name: 'CyberNotes',
    packageName: 'com.cyberhub.notes',
    version: '1.9.3',
    source: 'Official App Store',
    signedBy: 'CyberHub Verified Key',
    risk: 'Low',
    permissions: {
      CAMERA: false,
      RECORD_AUDIO: false,
      READ_SMS: false,
      ACCESS_FINE_LOCATION: false,
    },
  },
];

export const AndroidSimulator: React.FC<SimulatorProps> = ({
  resetSignal,
  onAutoMissionReady,
}) => {
  const [screen, setScreen] = useState<PhoneScreen>('home');
  const [apps, setApps] = useState<VirtualApp[]>(INITIAL_APPS);
  const [selectedAppId, setSelectedAppId] = useState<string>('flashlight');
  const [unknownSources, setUnknownSources] = useState<boolean>(true);
  const [playProtect, setPlayProtect] = useState<boolean>(false);
  const [screenPinLock, setScreenPinLock] = useState<boolean>(true);
  const [selectedFile, setSelectedFile] = useState<string>('bank_update_v2.apk');
  const [selectedPhoto, setSelectedPhoto] = useState<string>('IMG_2026_01.jpg');

  useEffect(() => {
    setScreen('home');
    setApps(INITIAL_APPS);
    setSelectedAppId('flashlight');
    setUnknownSources(true);
    setPlayProtect(false);
    setScreenPinLock(true);
  }, [resetSignal]);

  const spyApp = apps.find((a) => a.id === 'flashlight');
  const spyPermissionsCleaned =
    !spyApp ||
    spyApp.uninstalled ||
    (!spyApp.permissions.CAMERA &&
      !spyApp.permissions.RECORD_AUDIO &&
      !spyApp.permissions.READ_SMS);

  const securityChecks = [
    { label: 'Spyware Permissions Revoked / Removed', ok: spyPermissionsCleaned },
    { label: 'Install Unknown Apps Disabled', ok: !unknownSources },
    { label: 'Google Play Protect Enabled', ok: playProtect },
    { label: 'Screen Lock PIN Active', ok: screenPinLock },
  ];
  const passedChecks = securityChecks.filter((c) => c.ok).length;
  const securityScore = Math.round((passedChecks / securityChecks.length) * 100);
  const isHardened = securityScore === 100;

  useEffect(() => {
    onAutoMissionReady?.('and-m4', isHardened);
  }, [isHardened, onAutoMissionReady]);

  const togglePermission = (
    appId: string,
    perm: keyof VirtualApp['permissions']
  ) => {
    setApps((prev) =>
      prev.map((a) =>
        a.id === appId
          ? {
              ...a,
              permissions: {
                ...a.permissions,
                [perm]: !a.permissions[perm],
              },
            }
          : a
      )
    );
  };

  const uninstallApp = (appId: string) => {
    setApps((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, uninstalled: true } : a))
    );
  };

  const selectedApp = apps.find((a) => a.id === selectedAppId) || apps[0];

  return (
    <div className="cyber-card p-4 sm:p-6 bg-[#06184C] text-white space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-white/10 text-[#38BDF8] flex items-center justify-center">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">Android Virtual Device (Pixel-Sim 14)</h2>
            <p className="text-[11px] text-[#BAE6FD]">
              Isolated mobile sandbox · Simulated sensors &amp; sample APK metadata only
            </p>
          </div>
        </div>
        <div className="text-xs font-bold tabular-nums">
          Security Score:{' '}
          <span className={isHardened ? 'text-[#34D399]' : 'text-[#FBBF24]'}>
            {securityScore}%
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Interactive Virtual Smartphone */}
        <div className="xl:col-span-7 flex justify-center">
          <div className="w-full max-w-[360px] rounded-[32px] bg-[#0A1324] border-4 border-[#1E293B] shadow-2xl overflow-hidden flex flex-col">
            {/* Android Status Bar */}
            <div className="px-5 py-2.5 bg-[#0F172A] flex items-center justify-between text-[11px] text-[#CBD5E1] tabular-nums">
              <span className="font-semibold">09:42</span>
              <div className="w-16 h-3 rounded-full bg-black/70" />
              <div className="flex items-center gap-2">
                <Wifi className="w-3.5 h-3.5 text-[#38BDF8]" />
                <BatteryCharging className="w-3.5 h-3.5 text-[#34D399]" />
                <span>78%</span>
              </div>
            </div>

            {/* Active App Toolbar */}
            {screen !== 'home' && (
              <div className="px-4 py-2.5 bg-[#111C33] border-b border-white/10 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setScreen('home')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7DD3FC] hover:text-white"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Home
                </button>
                <span className="text-xs font-bold text-white capitalize">{screen}</span>
                <span className="text-[10px] text-[#94A3B8]">SimOS</span>
              </div>
            )}

            {/* Screen Body */}
            <div className="p-4 min-h-[420px] max-h-[460px] overflow-y-auto bg-gradient-to-b from-[#0A1324] to-[#0F1D3A]">
              {screen === 'home' && (
                <div className="space-y-4">
                  {/* Phone Status Widget */}
                  <button
                    type="button"
                    onClick={() => setScreen('security')}
                    className={`w-full p-3 rounded-2xl text-left border transition-colors ${
                      isHardened
                        ? 'bg-[#0E9F6E]/15 border-[#34D399]/40'
                        : 'bg-[#D97706]/15 border-[#FBBF24]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="flex items-center gap-1.5">
                        {isHardened ? (
                          <ShieldCheck className="w-4 h-4 text-[#34D399]" />
                        ) : (
                          <ShieldAlert className="w-4 h-4 text-[#FBBF24]" />
                        )}
                        Device Security Monitor
                      </span>
                      <span className="tabular-nums">{securityScore}%</span>
                    </div>
                    <p className="text-[11px] text-[#CBD5E1] mt-1">
                      {isHardened
                        ? 'All security checks passed. Device hardened.'
                        : 'Tap to inspect flagged APK permissions & sensor warnings.'}
                    </p>
                  </button>

                  {/* App Grid */}
                  <div className="grid grid-cols-3 gap-3 pt-1">
                    {[
                      { id: 'apps', label: 'Installed Apps', icon: Grid, color: 'bg-[#0B5FFF]' },
                      { id: 'permissions', label: 'Permissions', icon: Lock, color: 'bg-[#7C3AED]' },
                      { id: 'sensors', label: 'Cam & Mic', icon: Mic, color: 'bg-[#D97706]' },
                      { id: 'messages', label: 'Messages', icon: MessageSquare, color: 'bg-[#0EA5E9]' },
                      { id: 'files', label: 'Files', icon: FolderOpen, color: 'bg-[#059669]' },
                      { id: 'gallery', label: 'Gallery', icon: ImageIcon, color: 'bg-[#EC4899]' },
                      { id: 'settings', label: 'Settings', icon: Settings, color: 'bg-[#475569]' },
                      { id: 'security', label: 'Security', icon: ShieldCheck, color: 'bg-[#0E9F6E]' },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setScreen(item.id as PhoneScreen)}
                          className="flex flex-col items-center gap-1.5 p-2 rounded-2xl hover:bg-white/10 transition-colors"
                        >
                          <div className={`w-11 h-11 rounded-2xl ${item.color} text-white flex items-center justify-center shadow`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className="text-[11px] text-[#E2E8F0] font-medium text-center leading-tight">
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {screen === 'apps' && (
                <div className="space-y-3">
                  <div className="text-xs text-[#94A3B8]">
                    Tap any installed APK to inspect package name, signing key, and origin.
                  </div>
                  {apps.map((app) => (
                    <div
                      key={app.id}
                      onClick={() => setSelectedAppId(app.id)}
                      className={`p-3 rounded-xl border cursor-pointer space-y-1.5 ${
                        selectedAppId === app.id
                          ? 'bg-white/10 border-[#38BDF8]'
                          : 'bg-white/5 border-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-bold text-white">
                          {app.name} {app.uninstalled ? '(Removed)' : ''}
                        </div>
                        <span
                          className={`text-[10px] font-bold ${
                            app.risk === 'High' && !app.uninstalled
                              ? 'text-[#FBBF24]'
                              : 'text-[#34D399]'
                          }`}
                        >
                          {app.uninstalled ? 'Uninstalled' : `${app.risk} Risk`}
                        </span>
                      </div>
                      <div className="font-mono text-[11px] text-[#7DD3FC]">{app.packageName}</div>
                      <div className="text-[10px] text-[#94A3B8]">
                        v{app.version} · {app.source}
                      </div>
                    </div>
                  ))}
                  {selectedApp && (
                    <div className="p-3 rounded-xl bg-[#071124] border border-white/10 text-[11px] space-y-1">
                      <div className="font-bold text-white">APK Metadata: {selectedApp.packageName}</div>
                      <div className="text-[#CBD5E1]">Signer: {selectedApp.signedBy}</div>
                      <div className="flex gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setScreen('permissions')}
                          className="px-2.5 py-1.5 rounded-lg bg-[#0B5FFF] text-white font-semibold"
                        >
                          Manage Permissions
                        </button>
                        {selectedApp.id === 'flashlight' && !selectedApp.uninstalled && (
                          <button
                            type="button"
                            onClick={() => uninstallApp(selectedApp.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#EF4444]/80 text-white font-semibold inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" />
                            Uninstall
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {screen === 'permissions' && (
                <div className="space-y-3">
                  <div className="text-xs text-[#94A3B8]">
                    Revoke unnecessary sensitive permissions on untrusted apps.
                  </div>
                  {apps
                    .filter((a) => !a.uninstalled)
                    .map((app) => (
                      <div key={app.id} className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-xs font-bold text-white">{app.name}</div>
                            <div className="font-mono text-[10px] text-[#7DD3FC]">{app.packageName}</div>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 pt-1">
                          {(Object.keys(app.permissions) as Array<keyof VirtualApp['permissions']>).map(
                            (perm) => {
                              const enabled = app.permissions[perm];
                              return (
                                <button
                                  key={perm}
                                  type="button"
                                  onClick={() => togglePermission(app.id, perm)}
                                  className={`px-2 py-1.5 rounded-lg text-[10px] font-mono font-semibold text-left border ${
                                    enabled
                                      ? 'bg-[#D97706]/20 border-[#FBBF24]/40 text-[#FBBF24]'
                                      : 'bg-[#0E9F6E]/15 border-[#34D399]/35 text-[#34D399]'
                                  }`}
                                >
                                  {perm}: {enabled ? 'ALLOW' : 'DENIED'}
                                </button>
                              );
                            }
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              )}

              {screen === 'sensors' && (
                <div className="space-y-3">
                  <div className="p-2.5 rounded-xl bg-[#0B5FFF]/20 border border-[#38BDF8]/30 text-[11px] text-[#BAE6FD]">
                    Simulated Sensor Audit Log (Educational Sample Data — real device camera/mic are never accessed).
                  </div>
                  <div className="space-y-2 text-[11px]">
                    <div className="p-3 rounded-xl bg-[#D97706]/15 border border-[#FBBF24]/35 space-y-1">
                      <div className="flex items-center justify-between font-bold text-[#FBBF24] tabular-nums">
                        <span className="flex items-center gap-1">
                          <Mic className="w-3.5 h-3.5" />
                          02:14 AM · Screen Locked
                        </span>
                        <span className="font-mono">RECORD_AUDIO</span>
                      </div>
                      <div className="text-[#E2E8F0]">
                        Triggered in background by <span className="font-mono text-[#7DD3FC]">com.flashlight.pro.spy</span> for 4m 18s.
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-[#D97706]/15 border border-[#FBBF24]/35 space-y-1">
                      <div className="flex items-center justify-between font-bold text-[#FBBF24] tabular-nums">
                        <span className="flex items-center gap-1">
                          <Camera className="w-3.5 h-3.5" />
                          02:16 AM · Screen Locked
                        </span>
                        <span className="font-mono">CAMERA</span>
                      </div>
                      <div className="text-[#E2E8F0]">
                        Silent front-camera wake attempted by <span className="font-mono text-[#7DD3FC]">com.flashlight.pro.spy</span>.
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                      <div className="flex items-center justify-between text-[#34D399] font-semibold tabular-nums">
                        <span>08:30 AM · Foreground User</span>
                        <span className="font-mono">CAMERA_FLASH</span>
                      </div>
                      <div className="text-[#94A3B8]">Normal user-initiated camera preview session.</div>
                    </div>
                  </div>
                </div>
              )}

              {screen === 'messages' && (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-[#D97706]/15 border border-[#FBBF24]/35 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#FBBF24]">
                      <span>+252-61-000-991 (Smishing Alert)</span>
                      <span>09:12 AM</span>
                    </div>
                    <p className="text-xs text-white leading-relaxed">
                      URGENT: Your BankSom mobile account is frozen. Verify PIN within 10 mins at{' '}
                      <span className="font-mono underline text-[#7DD3FC]">http://banksom-verify.tk/login</span>
                    </p>
                    <div className="text-[10px] text-[#FBBF24]">
                      Indicator: Lookalike `.tk` domain &amp; artificial urgency. Never click unverified SMS banking links.
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#94A3B8]">
                      <span>CyberHub Auth</span>
                      <span>Yesterday</span>
                    </div>
                    <p className="text-xs text-[#CBD5E1]">
                      Your practice lab enrollment is confirmed inside CyberHub Academy.
                    </p>
                  </div>
                </div>
              )}

              {screen === 'files' && (
                <div className="space-y-3">
                  <div className="text-xs text-[#94A3B8]">/storage/emulated/0/Download/</div>
                  {[
                    {
                      name: 'bank_update_v2.apk',
                      size: '4.8 MB',
                      note: 'Unsigned APK downloaded via unverified SMS redirect. Requests READ_SMS + RECORD_AUDIO.',
                      flagged: true,
                    },
                    {
                      name: 'cyber_study_guide.pdf',
                      size: '1.2 MB',
                      note: 'Clean course PDF downloaded from cyberhub portal.',
                      flagged: false,
                    },
                  ].map((f) => (
                    <button
                      key={f.name}
                      type="button"
                      onClick={() => setSelectedFile(f.name)}
                      className={`w-full p-3 rounded-xl text-left border ${
                        selectedFile === f.name
                          ? 'bg-white/10 border-[#38BDF8]'
                          : 'bg-white/5 border-white/10'
                      }`}
                    >
                      <div className="flex justify-between text-xs font-mono font-bold text-white">
                        <span>{f.name}</span>
                        <span className="text-[#94A3B8] tabular-nums">{f.size}</span>
                      </div>
                      <p className={`text-[11px] mt-1 ${f.flagged ? 'text-[#FBBF24]' : 'text-[#94A3B8]'}`}>
                        {f.note}
                      </p>
                    </button>
                  ))}
                </div>
              )}

              {screen === 'gallery' && (
                <div className="space-y-3">
                  <div className="text-xs text-[#94A3B8]">Sample Gallery EXIF Metadata Inspector</div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      {
                        id: 'IMG_2026_01.jpg',
                        meta: 'Resolution: 1200x900 · EXIF GPS: Stripped (Safe for sharing)',
                      },
                      {
                        id: 'lab_whiteboard.png',
                        meta: 'Resolution: 1920x1080 · EXIF GPS: None · Creator: LabCam Sim',
                      },
                    ].map((img) => (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() => setSelectedPhoto(img.id)}
                        className={`p-3 rounded-xl border text-left space-y-1.5 ${
                          selectedPhoto === img.id
                            ? 'bg-white/10 border-[#38BDF8]'
                            : 'bg-white/5 border-white/10'
                        }`}
                      >
                        <div className="h-14 rounded-lg bg-[#0B5FFF]/25 flex items-center justify-center">
                          <ImageIcon className="w-6 h-6 text-[#7DD3FC]" />
                        </div>
                        <div className="text-[11px] font-mono text-white truncate">{img.id}</div>
                        <div className="text-[10px] text-[#94A3B8]">{img.meta}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(screen === 'settings' || screen === 'security') && (
                <div className="space-y-3">
                  <div className="text-xs font-bold text-white">Android Security &amp; Hardening Controls</div>
                  <button
                    type="button"
                    onClick={() => setUnknownSources((v) => !v)}
                    className="w-full p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between text-left"
                  >
                    <div>
                      <div className="text-xs font-semibold text-white">Install Unknown Apps</div>
                      <div className="text-[10px] text-[#94A3B8]">Allow APK sideloading from Browser</div>
                    </div>
                    <span
                      className={`text-[11px] font-bold ${
                        unknownSources ? 'text-[#FBBF24]' : 'text-[#34D399]'
                      }`}
                    >
                      {unknownSources ? 'ALLOWED (Risk)' : 'BLOCKED'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPlayProtect((v) => !v)}
                    className="w-full p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between text-left"
                  >
                    <div>
                      <div className="text-xs font-semibold text-white">Play Protect App Scanning</div>
                      <div className="text-[10px] text-[#94A3B8]">Scan installed apps for spyware signatures</div>
                    </div>
                    <span
                      className={`text-[11px] font-bold ${
                        playProtect ? 'text-[#34D399]' : 'text-[#FBBF24]'
                      }`}
                    >
                      {playProtect ? 'ENABLED' : 'DISABLED'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScreenPinLock((v) => !v)}
                    className="w-full p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between text-left"
                  >
                    <div>
                      <div className="text-xs font-semibold text-white">Screen Lock PIN &amp; Biometric</div>
                      <div className="text-[10px] text-[#94A3B8]">Encrypt storage at rest</div>
                    </div>
                    <span
                      className={`text-[11px] font-bold ${
                        screenPinLock ? 'text-[#34D399]' : 'text-[#FBBF24]'
                      }`}
                    >
                      {screenPinLock ? 'ACTIVE' : 'OFF'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScreen('permissions')}
                    className="w-full py-2 px-3 rounded-xl bg-[#0B5FFF] text-white text-xs font-bold"
                  >
                    Open App Permissions Manager
                  </button>
                </div>
              )}
            </div>

            {/* Android Bottom Navigation Pill */}
            <div className="px-6 py-2.5 bg-[#0F172A] border-t border-white/10 flex items-center justify-around text-[11px] text-[#94A3B8]">
              <button type="button" onClick={() => setScreen('home')} className="hover:text-white">
                Back
              </button>
              <button
                type="button"
                onClick={() => setScreen('home')}
                className="w-16 h-1.5 rounded-full bg-white/40 hover:bg-white"
                aria-label="Home Screen"
              />
              <button type="button" onClick={() => setScreen('apps')} className="hover:text-white">
                Apps
              </button>
            </div>
          </div>
        </div>

        {/* Live Virtual Security Audit Checklist */}
        <div className="xl:col-span-5 space-y-3">
          <div className="p-4 rounded-2xl bg-[#0A1324] border border-white/15 space-y-3">
            <h3 className="text-xs font-bold text-[#7DD3FC]">Virtual Android Security Audit</h3>
            <div className="space-y-2">
              {securityChecks.map((chk) => (
                <div
                  key={chk.label}
                  className={`p-2.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                    chk.ok
                      ? 'bg-[#0E9F6E]/15 border-[#34D399]/35 text-[#34D399]'
                      : 'bg-white/5 border-white/10 text-[#CBD5E1]'
                  }`}
                >
                  <span>{chk.label}</span>
                  <span className="font-bold shrink-0">{chk.ok ? 'Fixed' : 'Pending'}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#0A1324] border border-white/15 space-y-2 text-xs text-[#CBD5E1]">
            <div className="font-bold text-white">Investigation Quick Tips</div>
            <p className="leading-relaxed">
              1. Inspect <strong>Installed Apps</strong> to identify the unsigned sideloaded package name.
            </p>
            <p className="leading-relaxed">
              2. Check <strong>Cam &amp; Mic</strong> logs for 02:14 AM background sensor usage.
            </p>
            <p className="leading-relaxed">
              3. Open <strong>Messages</strong> to spot the lookalike banking smishing URL.
            </p>
            <p className="leading-relaxed">
              4. Revoke dangerous permissions and harden <strong>Settings</strong> to reach 100%.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
