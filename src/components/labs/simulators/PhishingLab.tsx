import React, { useEffect, useState } from 'react';
import { MailWarning, ShieldAlert, ShieldCheck, Globe, Smartphone } from 'lucide-react';

interface SimulatorProps {
  resetSignal: number;
  onAutoMissionReady?: (missionId: string, ready: boolean) => void;
}

interface PhishScenario {
  id: string;
  channel: 'Email' | 'SMS';
  sender: string;
  subject: string;
  authHeaders: string;
  body: string;
  linkPreview: string;
  isPhishing: boolean;
  reason: string;
}

const SCENARIOS: PhishScenario[] = [
  {
    id: 'sc1',
    channel: 'Email',
    sender: 'PayPal Support <support@paypa1-security.com>',
    subject: 'URGENT: Account Permanently Suspended in 2 Hours',
    authHeaders: 'SPF: FAIL · DKIM: NONE · Return-Path: bounce@paypa1-security.com',
    body: 'Dear Customer, confirm your billing card immediately to avoid permanent closure.',
    linkPreview: 'https://paypa1-security.com/auth/verify',
    isPhishing: true,
    reason: 'Typosquatted domain (paypa1 with digit 1), SPF FAIL, and high-pressure threat.',
  },
  {
    id: 'sc2',
    channel: 'Email',
    sender: 'CyberHub Academy <academy@cyberhub.edu>',
    subject: 'Weekly Lab Schedule Updated',
    authHeaders: 'SPF: PASS · DKIM: PASS · DMARC: PASS',
    body: 'Your Linux Terminal module notes have been updated inside your dashboard.',
    linkPreview: 'https://cyberhub.edu/academy',
    isPhishing: false,
    reason: 'Verified domain with passing SPF/DKIM/DMARC and no credential pressure.',
  },
  {
    id: 'sc3',
    channel: 'SMS',
    sender: '+252-61-889-120',
    subject: 'Parcel Customs Hold Notice (Smishing)',
    authHeaders: 'SMS Shortcode Unverified · External TLD .tk',
    body: 'Your package cannot clear customs. Pay $2.50 fee and enter PIN at http://sompost-track.tk/pay',
    linkPreview: 'http://sompost-track.tk/pay',
    isPhishing: true,
    reason: 'Classic delivery smishing lure using an unencrypted free .tk domain.',
  },
  {
    id: 'sc4',
    channel: 'Email',
    sender: 'IT Helpdesk <it-helpdesk@company-sso.local>',
    subject: 'Scheduled Maintenance Window Saturday 02:00 UTC',
    authHeaders: 'SPF: PASS · DKIM: PASS · Internal Relay Verified',
    body: 'Read-only maintenance notification. No links or login action required.',
    linkPreview: 'No external link',
    isPhishing: false,
    reason: 'Informational internal bulletin with passing authentication headers.',
  },
];

export const PhishingLab: React.FC<SimulatorProps> = ({
  resetSignal,
  onAutoMissionReady,
}) => {
  const [tab, setTab] = useState<'inbox' | 'fakelogin'>('inbox');
  const [selectedId, setSelectedId] = useState<string>('sc1');
  const [choices, setChoices] = useState<Record<string, 'phish' | 'legit'>>({});

  useEffect(() => {
    setTab('inbox');
    setSelectedId('sc1');
    setChoices({});
  }, [resetSignal]);

  const correctCount = SCENARIOS.filter((s) => {
    const pick = choices[s.id];
    if (!pick) return false;
    return s.isPhishing ? pick === 'phish' : pick === 'legit';
  }).length;
  const allCleared = correctCount === SCENARIOS.length;

  useEffect(() => {
    onAutoMissionReady?.('phi-m3', allCleared);
  }, [allCleared, onAutoMissionReady]);

  const selected = SCENARIOS.find((s) => s.id === selectedId) || SCENARIOS[0];
  const selectedPick = choices[selected.id];

  return (
    <div className="cyber-card overflow-hidden bg-[#06184C] text-white">
      <div className="px-4 py-3 bg-[#0A1324] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MailWarning className="w-4 h-4 text-[#38BDF8]" />
          <span className="text-xs font-bold text-white">
            Social Engineering, Header Audit &amp; Phishing Lab
          </span>
        </div>
        <span className="text-xs font-bold tabular-nums">
          Detection Score:{' '}
          <strong className={allCleared ? 'text-[#34D399]' : 'text-[#FBBF24]'}>
            {correctCount}/{SCENARIOS.length} ({Math.round((correctCount / SCENARIOS.length) * 100)}%)
          </strong>
        </span>
      </div>

      <div className="px-4 pt-3 pb-3 border-b border-white/10 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('inbox')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
            tab === 'inbox' ? 'bg-[#0B5FFF] text-white' : 'bg-white/10 text-[#CBD5E1]'
          }`}
        >
          Email &amp; SMS Inbox Simulator
        </button>
        <button
          type="button"
          onClick={() => setTab('fakelogin')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
            tab === 'fakelogin' ? 'bg-[#0B5FFF] text-white' : 'bg-white/10 text-[#CBD5E1]'
          }`}
        >
          Fake SSO Login Spotter
        </button>
      </div>

      <div className="p-4 sm:p-5">
        {tab === 'inbox' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-5 space-y-2">
              {SCENARIOS.map((sc) => {
                const picked = choices[sc.id];
                const isCorrect =
                  picked && (sc.isPhishing ? picked === 'phish' : picked === 'legit');
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setSelectedId(sc.id)}
                    className={`w-full p-3 rounded-xl border text-left space-y-1 ${
                      selectedId === sc.id
                        ? 'bg-[#0B5FFF]/30 border-[#38BDF8]'
                        : 'bg-white/5 border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-[#7DD3FC] inline-flex items-center gap-1">
                        {sc.channel === 'SMS' && <Smartphone className="w-3 h-3" />}
                        {sc.channel}
                      </span>
                      {picked && (
                        <span className={isCorrect ? 'text-[#34D399] font-bold' : 'text-[#EF4444] font-bold'}>
                          {isCorrect ? 'Correct' : 'Retry'}
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-bold text-white truncate">{sc.subject}</div>
                    <div className="text-[11px] font-mono text-[#94A3B8] truncate">{sc.sender}</div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 p-4 rounded-2xl bg-[#0A1324] border border-white/10 space-y-3 text-xs">
              <div className="space-y-1 border-b border-white/10 pb-3">
                <div className="text-sm font-bold text-white">{selected.subject}</div>
                <div className="font-mono text-[11px] text-[#7DD3FC]">From: {selected.sender}</div>
                <div className="font-mono text-[11px] text-[#FBBF24]">{selected.authHeaders}</div>
              </div>

              <p className="text-[#E2E8F0] leading-relaxed">{selected.body}</p>

              <div className="p-2.5 rounded-xl bg-[#050B16] border border-white/10 font-mono text-[11px] text-[#7DD3FC]">
                Hovered Destination Link: {selected.linkPreview}
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setChoices((prev) => ({ ...prev, [selected.id]: 'phish' }))}
                  className={`px-3.5 py-2 rounded-xl font-bold inline-flex items-center gap-1.5 ${
                    selectedPick === 'phish' ? 'bg-[#D97706] text-white' : 'bg-white/10 text-white'
                  }`}
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Flag as Phishing / Smishing
                </button>
                <button
                  type="button"
                  onClick={() => setChoices((prev) => ({ ...prev, [selected.id]: 'legit' }))}
                  className={`px-3.5 py-2 rounded-xl font-bold inline-flex items-center gap-1.5 ${
                    selectedPick === 'legit' ? 'bg-[#0E9F6E] text-white' : 'bg-white/10 text-white'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Mark as Legitimate
                </button>
              </div>

              {selectedPick && (
                <div
                  className={`p-3 rounded-xl text-[11px] ${
                    (selected.isPhishing && selectedPick === 'phish') ||
                    (!selected.isPhishing && selectedPick === 'legit')
                      ? 'bg-[#0E9F6E]/15 text-[#34D399]'
                      : 'bg-[#D97706]/15 text-[#FBBF24]'
                  }`}
                >
                  {selected.reason}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'fakelogin' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#050B16] border border-white/15 overflow-hidden">
              <div className="px-4 py-2.5 bg-[#0F172A] border-b border-white/10 flex items-center gap-2 font-mono text-xs">
                <Globe className="w-4 h-4 text-[#FBBF24]" />
                <span className="text-[#CBD5E1]">
                  https://cyberhub-sso-verify<strong className="text-[#FBBF24]">.tk</strong>/login
                </span>
              </div>
              <div className="p-6 max-w-md mx-auto space-y-3 text-center">
                <div className="text-sm font-bold text-white">Simulated Fake SSO Login Preview</div>
                <p className="text-xs text-[#94A3B8]">
                  Educational display only — form inputs are disabled so no credentials are ever entered or collected.
                </p>
                <div className="p-3 rounded-xl bg-[#D97706]/15 border border-[#FBBF24]/40 text-left text-xs text-[#FBBF24] space-y-1">
                  <div>1. Domain uses deceptive free `.tk` top-level domain instead of `cyberhub.edu`.</div>
                  <div>2. HTTPS padlock merely proves TLS encryption to the attacker server, not legitimacy.</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
