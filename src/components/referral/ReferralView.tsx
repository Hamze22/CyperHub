import React, { useState } from 'react';
import { Gift, Copy, Check, Share2, Sparkles, Info, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ReferralView: React.FC = () => {
  const { user, referrals, paidReferralCount, simulateReferralConversion } = useApp();
  const [copied, setCopied] = useState(false);
  const referralLink = `https://cyberhub.demo/join?ref=${user.username}`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const invitedCount = referrals.length;
  const unlocked = paidReferralCount >= 5;

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl p-6 sm:p-8 cyber-hero-blue text-white shadow-lg shadow-[#0B5FFF]/20 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#38BDF8] uppercase tracking-wider">
            <Gift className="w-4 h-4" />
            Referral Rewards Program
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Invite 5 Friends. Get 1 Year of Premium Free.
          </h1>
          <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
            Share your unique referral link. When five new users successfully purchase Premium ($10/year), unlock one full year of Premium membership.
          </p>
        </div>

        <div className="shrink-0 space-y-2 w-full lg:w-80">
          <div className="text-xs font-semibold text-white/95">Your Unique Referral Link</div>
          <div className="flex gap-2">
            <input
              readOnly
              value={referralLink}
              className="flex-1 h-10 px-3 rounded-xl bg-white border border-white/30 font-mono text-xs text-[#0B5FFF]"
            />
            <button
              onClick={handleCopy}
              className="px-3.5 h-10 rounded-xl bg-white text-[#0B5FFF] hover:bg-[#EFF4FD] text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-[#0E9F6E]" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <div className="flex gap-2 text-[11px]">
            <button onClick={handleCopy} className="px-2.5 py-1 rounded-lg bg-white/15 border border-white/25 text-white hover:bg-white/25 flex items-center gap-1 transition-colors">
              <Share2 className="w-3 h-3" /> Share via X
            </button>
            <button onClick={handleCopy} className="px-2.5 py-1 rounded-lg bg-white/15 border border-white/25 text-white hover:bg-white/25 flex items-center gap-1 transition-colors">
              <Share2 className="w-3 h-3" /> Share via WhatsApp
            </button>
          </div>
        </div>
      </div>

      {/* Progress Tracker 0/5 -> 5/5 */}
      <div className="cyber-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">
              {unlocked ? '5/5 — 1 Year Premium Unlocked!' : `Progress: ${paidReferralCount} / 5 Eligible Paid Referrals`}
            </h2>
            <p className="text-xs text-[#5A6B89] mt-0.5">
              Each step completes when an invited friend upgrades to Premium.
            </p>
          </div>

          {!unlocked && (
            <button
              onClick={simulateReferralConversion}
              className="px-4 py-2 rounded-xl bg-[#EFF4FD] border border-[#0B5FFF]/40 text-xs font-semibold text-[#0B5FFF] hover:bg-[#E2EBFA] flex items-center gap-1.5 self-start"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Simulate Friend Upgrade (Demo)
            </button>
          )}
        </div>

        <div className="grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5].map((step) => {
            const filled = paidReferralCount >= step;
            return (
              <div
                key={step}
                className={`p-3 rounded-xl border text-center transition-all ${
                  filled
                    ? 'bg-[#0E9F6E]/15 border-[#0E9F6E] text-[#0E9F6E]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#5A6B89]'
                }`}
              >
                <div className="text-xs font-bold tabular-nums">{step}/5</div>
                <div className="text-[10px] mt-0.5">{filled ? 'Paid' : 'Pending'}</div>
              </div>
            );
          })}
        </div>

        {unlocked && (
          <div className="p-3.5 rounded-xl bg-[#0E9F6E]/15 border border-[#0E9F6E]/40 text-xs text-[#0E9F6E] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Congratulations! 5/5 paid referrals reached in this demo — your account has been elevated to Premium status.
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="cyber-card p-4">
          <div className="text-xl font-bold text-[#0F172A] tabular-nums">{invitedCount}</div>
          <div className="text-xs text-[#5A6B89]">Total Invited Friends</div>
        </div>
        <div className="cyber-card p-4">
          <div className="text-xl font-bold text-[#0E9F6E] tabular-nums">{paidReferralCount}</div>
          <div className="text-xs text-[#5A6B89]">Successful Paid Referrals</div>
        </div>
        <div className="cyber-card p-4">
          <div className="text-xl font-bold text-[#D97706] tabular-nums">{Math.max(0, 5 - paidReferralCount)}</div>
          <div className="text-xs text-[#5A6B89]">Remaining to Unlock</div>
        </div>
        <div className="cyber-card p-4">
          <div className="text-xl font-bold text-[#0B5FFF]">{unlocked ? 'Unlocked' : 'In Progress'}</div>
          <div className="text-xs text-[#5A6B89]">1-Year Reward Status</div>
        </div>
      </div>

      {/* Referral History Table */}
      <div className="cyber-card overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#0F172A]">Referral History</h3>
          <span className="text-[11px] text-[#5A6B89] flex items-center gap-1">
            <Info className="w-3.5 h-3.5 text-[#0B5FFF]" />
            Production referral rewards require backend verification.
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] text-[#5A6B89]">
              <tr>
                <th className="py-3 px-5 font-semibold">Friend</th>
                <th className="py-3 px-5 font-semibold">Joined Date</th>
                <th className="py-3 px-5 font-semibold">Status</th>
                <th className="py-3 px-5 font-semibold">Reward Eligible</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {referrals.map((r) => (
                <tr key={r.id}>
                  <td className="py-3 px-5 text-[#0F172A] font-medium">{r.friendName}</td>
                  <td className="py-3 px-5 text-[#5A6B89] tabular-nums">{r.joinedDate}</td>
                  <td className="py-3 px-5">
                    <span className={r.status === 'Paid Premium' ? 'text-[#0E9F6E] font-semibold' : 'text-[#D97706]'}>
                      {r.status}
                    </span>
                  </td>
                  <td className="py-3 px-5 text-[#5A6B89]">{r.rewardEligible ? 'Yes' : 'Waiting for Upgrade'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
