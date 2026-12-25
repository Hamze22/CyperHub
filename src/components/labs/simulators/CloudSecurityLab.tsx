import React, { useEffect, useState } from 'react';
import { Cloud, KeyRound, HardDrive, ShieldAlert, ShieldCheck, Lock } from 'lucide-react';

interface SimulatorProps {
  resetSignal: number;
  onAutoMissionReady?: (missionId: string, ready: boolean) => void;
}

export const CloudSecurityLab: React.FC<SimulatorProps> = ({
  resetSignal,
  onAutoMissionReady,
}) => {
  const [tab, setTab] = useState<'iam' | 'storage' | 'sg' | 'scanner'>('iam');
  const [iamFixed, setIamFixed] = useState(false);
  const [bucketPublicBlocked, setBucketPublicBlocked] = useState(false);
  const [bucketEncrypted, setBucketEncrypted] = useState(false);
  const [sgFixed, setSgFixed] = useState(false);

  useEffect(() => {
    setTab('iam');
    setIamFixed(false);
    setBucketPublicBlocked(false);
    setBucketEncrypted(false);
    setSgFixed(false);
  }, [resetSignal]);

  const bucketFixed = bucketPublicBlocked && bucketEncrypted;
  const criticalCount =
    (iamFixed ? 0 : 1) + (bucketFixed ? 0 : 1) + (sgFixed ? 0 : 1);
  const isCloudHardened = criticalCount === 0;

  useEffect(() => {
    onAutoMissionReady?.('cld-m3', isCloudHardened);
  }, [isCloudHardened, onAutoMissionReady]);

  return (
    <div className="cyber-card overflow-hidden bg-[#06184C] text-white">
      <div className="px-4 py-3 bg-[#0A1324] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Cloud className="w-4 h-4 text-[#38BDF8]" />
          <span className="text-xs font-bold text-white">
            CyberCloud IAM, Storage &amp; Security Group Console
          </span>
        </div>
        <span
          className={`text-xs font-bold tabular-nums ${
            isCloudHardened ? 'text-[#34D399]' : 'text-[#FBBF24]'
          }`}
        >
          Critical Findings: {criticalCount}
        </span>
      </div>

      <div className="px-4 pt-3 pb-3 border-b border-white/10 flex flex-wrap gap-2">
        {[
          { id: 'iam', label: 'IAM Permissions', icon: KeyRound },
          { id: 'storage', label: 'Storage Buckets', icon: HardDrive },
          { id: 'sg', label: 'Security Groups', icon: Lock },
          { id: 'scanner', label: 'Config Scanner', icon: ShieldCheck },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${
                tab === t.id ? 'bg-[#0B5FFF] text-white' : 'bg-white/10 text-[#CBD5E1]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="p-4 sm:p-5 space-y-4 text-xs">
        {tab === 'iam' && (
          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-[#0A1324] border border-white/10 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-mono font-bold text-white">Role: dev-intern-role</div>
                  <div className="text-[11px] text-[#94A3B8]">
                    {iamFixed ? 'Least Privilege Enforced' : 'Critical: Wildcard Admin Privileges'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIamFixed(true)}
                  className={`px-3 py-1.5 rounded-lg font-bold ${
                    iamFixed ? 'bg-[#0E9F6E] text-white' : 'bg-[#D97706] text-white'
                  }`}
                >
                  {iamFixed ? 'Least Privilege Active' : 'Apply Least Privilege'}
                </button>
              </div>
              <pre className="p-3 rounded-lg bg-[#050B16] font-mono text-[11px] text-[#7DD3FC] overflow-x-auto">
                {iamFixed
                  ? JSON.stringify(
                      {
                        Effect: 'Allow',
                        Action: ['s3:GetObject', 's3:ListBucket'],
                        Resource: 'arn:cybercloud:s3:::dev-sandbox-assets/*',
                      },
                      null,
                      2
                    )
                  : JSON.stringify(
                      {
                        Effect: 'Allow',
                        Action: '*',
                        Resource: '*',
                      },
                      null,
                      2
                    )}
              </pre>
            </div>

            <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
              <span className="font-mono text-white">Role: readonly-auditor</span>
              <span className="text-[#34D399] font-bold">Compliant</span>
            </div>
          </div>
        )}

        {tab === 'storage' && (
          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-[#0A1324] border border-white/10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-mono font-bold text-white">Bucket: customer-backups-prod</div>
                  <div className="text-[11px] text-[#CBD5E1]">
                    Access: {bucketPublicBlocked ? 'Private (Public Blocked)' : 'Public Read (Exposed)'} ·
                    Encryption: {bucketEncrypted ? 'AES-256 Active' : 'Unencrypted'}
                  </div>
                </div>
                <span className={bucketFixed ? 'text-[#34D399] font-bold' : 'text-[#FBBF24] font-bold'}>
                  {bucketFixed ? 'Hardened' : 'Critical Risk'}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setBucketPublicBlocked(true)}
                  className={`px-3 py-1.5 rounded-lg font-bold ${
                    bucketPublicBlocked ? 'bg-[#0E9F6E] text-white' : 'bg-[#EF4444] text-white'
                  }`}
                >
                  {bucketPublicBlocked ? 'Public Access Blocked' : 'Block Public Access'}
                </button>
                <button
                  type="button"
                  onClick={() => setBucketEncrypted(true)}
                  className={`px-3 py-1.5 rounded-lg font-bold ${
                    bucketEncrypted ? 'bg-[#0E9F6E] text-white' : 'bg-[#D97706] text-white'
                  }`}
                >
                  {bucketEncrypted ? 'AES-256 Enabled' : 'Enable AES-256 Encryption'}
                </button>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
              <span className="font-mono text-white">Bucket: static-public-docs</span>
              <span className="text-[#34D399] font-bold">AES-256 · Compliant</span>
            </div>
          </div>
        )}

        {tab === 'sg' && (
          <div className="p-4 rounded-xl bg-[#0A1324] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="font-mono font-bold text-white">Security Group: sg-admin-ssh</div>
              <div className="text-[11px] text-[#CBD5E1] font-mono tabular-nums">
                {sgFixed
                  ? 'Inbound TCP 22 (SSH) restricted to 10.50.0.0/16 (Corporate Bastion)'
                  : 'Inbound 0.0.0.0/0 -> TCP Port 22 (SSH Open to Entire Internet)'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSgFixed(true)}
              className={`px-3 py-1.5 rounded-lg font-bold shrink-0 ${
                sgFixed ? 'bg-[#0E9F6E] text-white' : 'bg-[#EF4444] text-white'
              }`}
            >
              {sgFixed ? 'Restricted to VPN' : 'Restrict 0.0.0.0/0 SSH'}
            </button>
          </div>
        )}

        {tab === 'scanner' && (
          <div className="p-4 rounded-xl bg-[#0A1324] border border-white/10 space-y-2.5">
            <div className="font-bold text-[#7DD3FC] flex items-center gap-1.5">
              {isCloudHardened ? (
                <ShieldCheck className="w-4 h-4 text-[#34D399]" />
              ) : (
                <ShieldAlert className="w-4 h-4 text-[#FBBF24]" />
              )}
              Cloud Configuration Posture Summary
            </div>
            {[
              { label: 'IAM Role dev-intern-role Least Privilege', ok: iamFixed },
              { label: 'Bucket customer-backups-prod Private + AES-256', ok: bucketFixed },
              { label: 'Security Group sg-admin-ssh Restricted', ok: sgFixed },
            ].map((item) => (
              <div
                key={item.label}
                className={`p-2.5 rounded-xl border flex items-center justify-between ${
                  item.ok
                    ? 'bg-[#0E9F6E]/15 border-[#34D399]/35 text-[#34D399]'
                    : 'bg-white/5 border-white/10 text-[#CBD5E1]'
                }`}
              >
                <span>{item.label}</span>
                <span className="font-bold">{item.ok ? 'Passed' : 'Failing'}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
