import React, { useMemo, useRef, useState } from 'react';
import {
  HardDriveDownload,
  ExternalLink,
  Terminal,
  ShieldCheck,
  Search,
  CheckCircle2,
  Cpu,
  HardDrive,
  Laptop,
  BookOpen,
  PlayCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { OS_DOWNLOADS, OsCategory } from '../../data/osDownloads';
import { AcademyLesson } from '../../types';
import { CustomVideoPlayer, LessonCoverPoster } from '../academy/CustomVideoPlayer';
import { Modal } from '../ui/Primitives';

const CATEGORIES: ('All' | OsCategory)[] = [
  'All',
  'Ubuntu & Linux',
  'Ethical Hacking',
  'Privacy & Forensics',
  'Virtual Machines',
];

const CATEGORY_LABELS_SO: Record<'All' | OsCategory, string> = {
  All: 'Dhammaan OS-yada',
  'Ubuntu & Linux': 'Linux Ubuntu',
  'Ethical Hacking': 'Ethical Hacking OS',
  'Privacy & Forensics': 'Privacy & Forensics',
  'Virtual Machines': 'Virtual Machine (VM)',
};

export const OsDownloadsView: React.FC = () => {
  const { language, openTerminalWithEnv } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<'All' | OsCategory>('All');
  const [query, setQuery] = useState('');
  const [vmGuideOpen, setVmGuideOpen] = useState(false);
  const [activeVideoLesson, setActiveVideoLesson] = useState<AcademyLesson | null>(null);
  const videoTheaterRef = useRef<HTMLDivElement>(null);

  const osVideoLessons = useMemo<AcademyLesson[]>(() => {
    const entries = OS_DOWNLOADS.filter((o) => Boolean(o.videoTutorial));
    // Order Kali Linux first and Ubuntu second so both are easily accessible
    const ordered = [
      ...entries.filter((e) => e.id === 'os-kali'),
      ...entries.filter((e) => e.id === 'os-ubuntu'),
      ...entries.filter((e) => e.id !== 'os-kali' && e.id !== 'os-ubuntu'),
    ];
    return ordered.map((entry, idx) => {
      const vt = entry.videoTutorial!;
      return {
        id: `os-video-${entry.id}`,
        episodeNumber: idx + 1,
        videoId: vt.youtubeId,
        subtitle: vt.subtitle,
        coverAccent: vt.coverAccent,
        title: vt.title,
        duration: vt.duration,
        introduction: vt.subtitle,
        objectives: [],
        explanation: [],
        keyTerms: [],
        diagramTitle: entry.name,
        diagramNodes: [],
        practicalExample: '',
        codeExample: { language: 'bash', filename: 'verify.sh', code: 'sha256sum -c SHA256SUMS' },
        exercisePrompt: '',
        knowledgeCheck: {
          id: `quiz-os-${entry.id}`,
          question: '',
          options: ['', ''],
          correctIndex: 0,
          explanation: '',
        },
        imageUrl: vt.imageUrl,
        levelTag: 'Bilow (From Scratch)',
      };
    });
  }, []);

  const openOsVideo = (osId: string) => {
    const match = osVideoLessons.find((l) => l.id === `os-video-${osId}`) || osVideoLessons[0];
    if (match) {
      setActiveVideoLesson(match);
      setTimeout(() => {
        videoTheaterRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  const filtered = OS_DOWNLOADS.filter((item) => {
    if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.shortTag.toLowerCase().includes(q) ||
        item.summarySo.toLowerCase().includes(q) ||
        item.summaryEn.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
            {language === 'so' ? 'Xarunta Soo Dejinta OS' : 'OS Downloads Center'}
          </h1>
          <p className="text-xs text-[#5A6B89]">
            {language === 'so'
              ? 'Linux Ubuntu, Ethical Hacking OS, iyo Virtual Machine images oo rasmi ah'
              : 'Official Linux Ubuntu, Ethical Hacking OS, and Virtual Machine downloads'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setVmGuideOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E2E8F0] text-xs font-bold text-[#0B5FFF] hover:border-[#0B5FFF]/50 min-h-[40px]"
        >
          <BookOpen className="w-4 h-4" />
          {language === 'so' ? 'Hagaha Rakibidda VM' : 'VM Setup Guide'}
        </button>
      </div>

      {/* Royal Blue Hero Header */}
      <div className="rounded-3xl cyber-hero-blue p-6 sm:p-8 text-white grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-3">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#7DD3FC]">
            LINUX UBUNTU · KALI LINUX · PARROT OS · VIRTUALBOX
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
            {language === 'so'
              ? 'Soo Dejinta Linux Ubuntu & OS-yada Ethical Hacking'
              : 'Download Linux Ubuntu & Ethical Hacking Operating Systems'}
          </h1>
          <p className="text-xs sm:text-sm text-white/85 leading-relaxed max-w-2xl">
            {language === 'so'
              ? 'Halkan ka soo deji nidaamyada rasmiga ah ee lagu barto Cyber Security & Ethical Hacking: Linux Ubuntu Desktop, Kali Linux, Parrot OS, BlackArch, Tails OS, iyo VirtualBox/VMware si aad u dhisto lab ku shaqeeya kombiyuutarkaaga.'
              : 'Download verified official ISO images and pre-built Virtual Machines for Linux Ubuntu, Kali Linux, Parrot OS, BlackArch, Tails OS, and hypervisors directly from official mirrors.'}
          </p>
        </div>

        <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-2.5">
          <button
            type="button"
            onClick={() => openTerminalWithEnv('ubuntu')}
            className="w-full px-4 py-3 rounded-xl bg-white text-[#0B5FFF] hover:bg-[#EFF4FD] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 min-h-[44px] transition-colors"
          >
            <Terminal className="w-4 h-4" />
            {language === 'so' ? 'Tijaabi Ubuntu Browser-ka Dhexdiisa' : 'Try Ubuntu Terminal Online'}
          </button>
          <button
            type="button"
            onClick={() => openTerminalWithEnv('kali')}
            className="w-full px-4 py-3 rounded-xl bg-white/15 border border-white/25 text-white hover:bg-white/20 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 min-h-[44px] transition-colors"
          >
            <Laptop className="w-4 h-4 text-[#38BDF8]" />
            {language === 'so' ? 'Tijaabi Kali Linux Sandbox' : 'Try Kali Linux Terminal'}
          </button>
        </div>
      </div>

      {/* Branded CyberHub Video Tutorials for Kali Linux & Ubuntu (Zero YouTube branding) */}
      <section ref={videoTheaterRef} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
              Muuqaallada Sida Loo Soo Dejiyo Loona Install Gareeyo (Kali Linux &amp; Ubuntu)
            </h2>
            <p className="text-xs text-[#5A6B89]">
              Daawo sharaxaad muuqaal ah oo ku saabsan sida loo soo dejiyo loona rakibo Kali Linux iyo Ubuntu.
            </p>
          </div>
        </div>

        {activeVideoLesson && (
          <CustomVideoPlayer
            lesson={activeVideoLesson}
            allLessons={osVideoLessons}
            onSelectLesson={(lesson) => setActiveVideoLesson(lesson)}
            isCompleted={false}
            onToggleComplete={() => {}}
            onClosePlayer={() => setActiveVideoLesson(null)}
            headerLabel={`Hagaha OS ${String(activeVideoLesson.episodeNumber || 1).padStart(2, '0')} ka mid ah ${osVideoLessons.length}`}
            closeLabel="Xidh Muuqaalka"
            hideCompleteButton
          />
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {osVideoLessons.map((lesson, idx) => {
            const isActive = activeVideoLesson?.id === lesson.id;
            return (
              <div
                key={lesson.id}
                className={`cyber-card p-4 flex flex-col justify-between gap-3 transition-colors ${
                  isActive ? 'border-[#0B5FFF] ring-2 ring-[#0B5FFF]/15' : 'hover:border-[#0B5FFF]/40'
                }`}
              >
                <div className="space-y-3">
                  <LessonCoverPoster
                    lesson={lesson}
                    index={idx}
                    size="sm"
                    onClick={() => setActiveVideoLesson(lesson)}
                  />
                  <div className="space-y-1">
                    <div className="text-[11px] font-bold text-[#0B5FFF] uppercase tracking-wider">
                      {lesson.duration}
                    </div>
                    <h3 className="text-sm sm:text-base font-extrabold text-[#0F172A] leading-snug">
                      {lesson.title}
                    </h3>
                    <p className="text-xs text-[#5A6B89] line-clamp-2">{lesson.subtitle}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveVideoLesson(lesson)}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 min-h-[40px] ${
                    isActive
                      ? 'bg-[#EFF4FD] border border-[#0B5FFF]/30 text-[#0B5FFF]'
                      : 'cyber-gradient-btn text-white'
                  }`}
                >
                  <PlayCircle className="w-4 h-4" />
                  {isActive ? 'Hadda Ayuu Shidan Yahay' : 'Daawo Muuqaalka'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Category Filter Strip + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 min-h-[40px] transition-colors ${
                  active
                    ? 'bg-[#0B5FFF] text-white shadow-sm'
                    : 'bg-white border border-[#E2E8F0] text-[#5A6B89] hover:text-[#0F172A]'
                }`}
              >
                {language === 'so' ? CATEGORY_LABELS_SO[cat] : cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#5A6B89] absolute left-3.5 top-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={language === 'so' ? 'Raadi Ubuntu, Kali, Parrot...' : 'Search Ubuntu, Kali, Parrot...'}
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-[#E2E8F0] text-xs text-[#0F172A]"
          />
        </div>
      </div>

      {/* OS Cards Grid */}
      {filtered.length === 0 ? (
        <div className="cyber-card p-10 text-center space-y-3">
          <HardDriveDownload className="w-8 h-8 text-[#0B5FFF] mx-auto" />
          <div className="text-sm font-bold text-[#0F172A]">
            {language === 'so' ? 'Ma jiro OS ku habboon raadintaada' : 'No operating systems matched your search'}
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setQuery('');
            }}
            className="px-4 py-2 rounded-xl bg-[#EFF4FD] text-xs font-bold text-[#0B5FFF]"
          >
            {language === 'so' ? 'Muuji Dhammaan' : 'Show All'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="cyber-card p-5 sm:p-6 flex flex-col justify-between gap-4 hover:border-[#0B5FFF]/45 transition-colors"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-12 h-12 rounded-2xl ${item.accentBg} ${item.accentText} flex items-center justify-center shrink-0`}
                    >
                      <HardDriveDownload className="w-6 h-6" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="text-[11px] font-mono font-bold text-[#0B5FFF] uppercase tracking-wider">
                        {item.shortTag} · {item.fileSize}
                      </div>
                      <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A] leading-snug">
                        {item.name}
                      </h2>
                    </div>
                  </div>

                  {item.recommendedForBeginners && (
                    <span className="text-[11px] font-bold text-[#0E9F6E] shrink-0">
                      Bilowga Ku Habboon
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-[#5A6B89] leading-relaxed">
                  {language === 'so' ? item.summarySo : item.summaryEn}
                </p>

                {/* Hardware & Format Specs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs">
                  <div className="flex items-center gap-2 text-[#5A6B89]">
                    <Cpu className="w-4 h-4 text-[#0B5FFF] shrink-0" />
                    <span className="truncate">
                      <strong className="text-[#0F172A]">RAM:</strong> {item.ramRequirement}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[#5A6B89]">
                    <HardDrive className="w-4 h-4 text-[#0E9F6E] shrink-0" />
                    <span className="truncate">
                      <strong className="text-[#0F172A]">Disk:</strong> {item.storageRequirement}
                    </span>
                  </div>
                  <div className="sm:col-span-2 text-[11px] text-[#5A6B89] truncate">
                    <strong className="text-[#0F172A]">Nooca & Habka:</strong> {item.version} · {item.architecture}
                  </div>
                </div>

                {/* Highlights */}
                <ul className="space-y-1.5 text-xs text-[#0F172A]">
                  {item.highlights.map((hl) => (
                    <li key={hl} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#0E9F6E] shrink-0 mt-0.5" />
                      <span className="text-[#475569]">{hl}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex items-start gap-2 text-[11px] text-[#5A6B89] bg-[#F8FAFC] px-3 py-2 rounded-xl border border-[#E2E8F0]">
                  <ShieldCheck className="w-4 h-4 text-[#0B5FFF] shrink-0 mt-0.5" />
                  <span>{item.shaNote}</span>
                </div>
              </div>

              {/* Action Buttons (using safe <a> tags for external ISO links) */}
              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E2E8F0]">
                <a
                  href={item.officialDownloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[160px] px-4 py-2.5 rounded-xl cyber-gradient-btn text-white text-xs font-bold flex items-center justify-center gap-2 min-h-[44px]"
                >
                  <HardDriveDownload className="w-4 h-4" />
                  {language === 'so' ? 'Soo Deji (Official ISO)' : 'Download Official ISO'}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                {item.vmImageUrl && (
                  <a
                    href={item.vmImageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2.5 rounded-xl bg-[#EFF4FD] border border-[#0B5FFF]/30 text-[#0B5FFF] hover:bg-[#E2EBFA] text-xs font-bold flex items-center justify-center gap-1.5 min-h-[44px]"
                  >
                    VM Image (OVA)
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}

                {item.videoTutorial && (
                  <button
                    type="button"
                    onClick={() => openOsVideo(item.id)}
                    className="px-3.5 py-2.5 rounded-xl bg-[#EFF4FD] border border-[#0B5FFF]/30 text-[#0B5FFF] hover:bg-[#E2EBFA] text-xs font-bold flex items-center justify-center gap-1.5 min-h-[44px]"
                  >
                    <PlayCircle className="w-4 h-4" />
                    Daawo Muuqaalka
                  </button>
                )}

                {item.terminalSimEnv && (
                  <button
                    type="button"
                    onClick={() => openTerminalWithEnv(item.terminalSimEnv!)}
                    className="px-3.5 py-2.5 rounded-xl bg-[#0A1324] text-[#38BDF8] hover:bg-[#13223D] text-xs font-bold flex items-center justify-center gap-1.5 min-h-[44px]"
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    Tijaabi Terminal
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Step-by-Step VM Installation Guide Modal */}
      <Modal
        open={vmGuideOpen}
        onClose={() => setVmGuideOpen(false)}
        title="Sida Loo Shubto Ubuntu & Kali Linux (Virtual Machine)"
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4 text-xs sm:text-sm text-[#5A6B89]">
          <p>
            Raac 5-tan tallaabo si aad kombiyuutarkaaga Windows ama Mac ugu shubato Linux adigoon waxba ka tirtirin xogtaada:
          </p>
          <ol className="space-y-2.5">
            {[
              '1. Marka hore soo deji oo ku rakib barnaamijka Oracle VirtualBox ama VMware Workstation.',
              '2. Soo deji faylka rasmiga ah ee Ubuntu 24.04 LTS ISO ama Kali Linux Pre-built VirtualBox Image.',
              '3. Fur VirtualBox → Guji "New" → Dooro Linux (Ubuntu 64-bit ama Debian 64-bit) → U qoondee ugu yaraan 4096 MB (4 GB RAM) iyo 25 GB Hard Disk.',
              '4. Haddii aad isticmaalayso ISO, ku xidh Settings → Storage → Optical Drive kadibna daar VM-ka si rakibidda u bilaabanto.',
              '5. Marka aad dhammayso rakibidda, samee "Snapshot" si haddii qalad kugu dhaco tababarka aad hal guji dib ugu soo celiso.',
            ].map((step) => (
              <li
                key={step}
                className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] leading-relaxed"
              >
                {step}
              </li>
            ))}
          </ol>
        </div>
      </Modal>
    </div>
  );
};
