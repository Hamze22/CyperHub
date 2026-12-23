import React, { useState } from 'react';
import { Award, CheckCircle2, Search, Printer, ShieldCheck, Info } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CertificateItem } from '../../types';
import { Modal, CyberLogo } from '../ui/Primitives';

export const CertificatesView: React.FC = () => {
  const { certificates } = useApp();
  const [previewCert, setPreviewCert] = useState<CertificateItem | null>(null);
  const [verifyInput, setVerifyInput] = useState('');
  const [verifyResult, setVerifyResult] = useState<CertificateItem | null | 'not-found'>(null);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = verifyInput.trim().toLowerCase();
    if (!trimmed) return;
    const match = certificates.find(
      (c) => c.verificationCode.toLowerCase() === trimmed || c.id.toLowerCase() === trimmed
    );
    setVerifyResult(match || 'not-found');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Certificates & Verification</h1>
        <p className="text-xs text-[#5A6B89] mt-1">
          Preview earned CyberHub course completion certificates and validate verification codes.
        </p>
      </div>

      {/* Honest accreditation notice */}
      <div className="rounded-xl bg-[#EFF4FD] border border-[#E2E8F0] px-4 py-3 text-xs text-[#5A6B89] flex items-start gap-2.5">
        <Info className="w-4 h-4 text-[#0B5FFF] shrink-0 mt-0.5" />
        <span>
          Platform Completion Certificates: Certificates shown here are issued by CyberHub to recognize completed platform coursework and quizzes. They are not officially accredited industry certifications.
        </span>
      </div>

      {/* Verification Lookup */}
      <div className="cyber-card p-5 space-y-3">
        <h2 className="text-sm font-bold text-[#0F172A]">Public Verification Lookup</h2>
        <form onSubmit={handleVerify} className="flex flex-col sm:flex-row gap-2.5 max-w-xl">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#5A6B89] absolute left-3.5 top-3" />
            <input
              type="text"
              value={verifyInput}
              onChange={(e) => setVerifyInput(e.target.value)}
              placeholder="Enter code (e.g. CH-VER-94A2-F81C)..."
              className="w-full h-10 pl-10 pr-3 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] font-mono text-xs text-[#0F172A]"
            />
          </div>
          <button type="submit" className="px-5 h-10 rounded-xl cyber-gradient-btn text-white text-xs font-semibold">
            Verify Code
          </button>
        </form>
        {verifyResult === 'not-found' && (
          <div className="text-xs text-[#D97706]">No certificate found matching that verification code.</div>
        )}
        {verifyResult && verifyResult !== 'not-found' && (
          <div className="p-3 rounded-xl bg-[#0E9F6E]/15 border border-[#0E9F6E]/30 text-xs text-[#0E9F6E] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Verified CyberHub Certificate for <strong>{verifyResult.studentName}</strong> — {verifyResult.courseName} ({verifyResult.completionDate})
          </div>
        )}
      </div>

      {/* Certificates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {certificates.map((cert) => (
          <div key={cert.id} className="cyber-card p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#0B5FFF]/20 text-[#0B5FFF] flex items-center justify-center shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <span className="text-xs font-mono text-[#0E9F6E] tabular-nums">Score: {cert.score}%</span>
            </div>

            <div>
              <h3 className="text-base font-bold text-[#0F172A]">{cert.courseName}</h3>
              <p className="text-xs text-[#5A6B89] mt-1">
                Awarded to <strong className="text-[#0F172A]">{cert.studentName}</strong> · {cert.completionDate}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#F8FAFC] text-xs font-mono text-[#5A6B89] space-y-1">
              <div>Certificate ID: <span className="text-[#0F172A]">{cert.id}</span></div>
              <div>Verification Code: <span className="text-[#0B5FFF]">{cert.verificationCode}</span></div>
            </div>

            <button
              onClick={() => setPreviewCert(cert)}
              className="w-full py-2.5 rounded-xl cyber-gradient-btn text-white text-xs font-semibold"
            >
              Preview Certificate
            </button>
          </div>
        ))}
      </div>

      {/* Certificate Modal Preview */}
      <Modal
        open={!!previewCert}
        onClose={() => setPreviewCert(null)}
        title="CyberHub Certificate of Completion"
        maxWidth="max-w-2xl"
      >
        {previewCert && (
          <div className="space-y-4">
            <div className="rounded-2xl p-6 sm:p-8 bg-gradient-to-br from-white via-[#F8FAFC] to-[#EFF4FD] border-2 border-[#0B5FFF]/40 shadow-lg shadow-[#0B5FFF]/10 space-y-6 text-center">
              <div className="flex justify-center">
                <CyberLogo />
              </div>
              <div className="space-y-1">
                <div className="text-xs uppercase tracking-widest text-[#0B5FFF] font-semibold">
                  Certificate of Completion
                </div>
                <div className="text-xs text-[#5A6B89]">This certifies that</div>
                <div className="text-2xl sm:text-3xl font-bold text-[#0F172A] pt-1">
                  {previewCert.studentName}
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-xs text-[#5A6B89]">has successfully completed the CyberHub program</div>
                <div className="text-lg font-bold text-[#0B5FFF]">{previewCert.courseName}</div>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#E2E8F0] text-left text-[11px]">
                <div>
                  <div className="text-[#5A6B89]">Date Issued</div>
                  <div className="font-semibold text-[#0F172A]">{previewCert.completionDate}</div>
                </div>
                <div>
                  <div className="text-[#5A6B89]">Verification Code</div>
                  <div className="font-mono text-[#0B5FFF]">{previewCert.verificationCode}</div>
                </div>
                <div className="flex justify-end items-center">
                  {/* Clean SVG QR placeholder */}
                  <svg width="44" height="44" viewBox="0 0 44 44" className="rounded bg-white p-1 border border-[#E2E8F0]">
                    <rect x="2" y="2" width="12" height="12" fill="#0F172A" />
                    <rect x="5" y="5" width="6" height="6" fill="#fff" />
                    <rect x="30" y="2" width="12" height="12" fill="#0F172A" />
                    <rect x="33" y="5" width="6" height="6" fill="#fff" />
                    <rect x="2" y="30" width="12" height="12" fill="#0F172A" />
                    <rect x="5" y="33" width="6" height="6" fill="#fff" />
                    <rect x="18" y="18" width="8" height="8" fill="#0B5FFF" />
                    <rect x="30" y="30" width="6" height="6" fill="#0F172A" />
                    <rect x="20" y="6" width="5" height="5" fill="#0F172A" />
                  </svg>
                </div>
              </div>

              <div className="text-[10px] text-[#5A6B89] flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0E9F6E]" />
                Platform Completion Certificate · Issued by CyberHub Learning Platform (Not externally accredited)
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-[#EFF4FD] text-xs font-semibold text-[#0F172A] flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                Print / Save PDF
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
