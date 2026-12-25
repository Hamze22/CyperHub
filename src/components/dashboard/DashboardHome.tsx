import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Terminal,
  FlaskConical,
  HelpCircle,
  Wrench,
  Users,
  BookOpen,
  Trophy,
  Star,
  Gift,
  Heart,
  MessageSquare,
  Check,
  Crown,
  HardDriveDownload,
  PlayCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SafeImage } from '../ui/Primitives';
import { LessonCoverPoster } from '../academy/CustomVideoPlayer';
import { t } from '../../data/i18n';
import { TERMINAL_ENVIRONMENTS, runSimulatedCommand } from '../../data/terminal';
import { PENTEST_TOOLS } from '../../data/tools';
import { loadLabProgress } from '../../utils/labStorage';
import { TerminalEnvironment } from '../../types';

export const DashboardHome: React.FC = () => {
  const {
    language,
    navigate,
    courses,
    completedLessonIds,
    completedLabIds,
    quizScores,
    posts,
    toggleLikePost,
    openCourseDetail,
    setSelectedCourse,
    setSelectedLesson,
    setIsCourseVideoActive,
    openTerminalWithEnv,
    paidReferralCount,
    user,
  } = useApp();

  const [feedTab, setFeedTab] = useState<'Latest' | 'Popular' | 'Following'>('Latest');
  const [quickEnv, setQuickEnv] = useState<TerminalEnvironment['id']>('ubuntu');
  const [quickCmd, setQuickCmd] = useState('whoami');
  const [quickHistory, setQuickHistory] = useState<{ cmd: string; out: string }[]>([
    { cmd: 'whoami', out: 'user (simulated sandbox)' },
  ]);

  const virtualLabProgress = loadLabProgress();
  const firstName = user.fullName.split(' ')[0] || user.username;
  const totalLessons = courses.reduce(
    (sum, c) => sum + c.modules.reduce((mSum, m) => mSum + m.lessons.length, 0),
    0
  );
  const completedLessonsCount = completedLessonIds.length;
  const totalDoneLabs = completedLabIds.length + virtualLabProgress.completedLabIds.length;
  const quizCompletedCount = Object.keys(quizScores).length;
  const overallProgress = Math.min(
    100,
    Math.round(
      ((completedLessonsCount / Math.max(1, totalLessons)) * 45 +
        (totalDoneLabs / 21) * 35 +
        (quizCompletedCount / 8) * 20)
    )
  );

  const quickAccessTiles = [
    {
      title: 'Open Terminal',
      subtitle: 'Ubuntu · Kali · Linux',
      icon: Terminal,
      style: 'bg-[#EFF4FD] text-[#0B5FFF] border border-[#0B5FFF]/15 hover:border-[#0B5FFF]/40',
      iconBg: 'bg-[#0B5FFF] text-white',
      onClick: () => navigate('terminal'),
    },
    {
      title: 'Try Cyber Labs',
      subtitle: 'Virtual & CTF Labs',
      icon: FlaskConical,
      style: 'bg-[#ECFDF5] text-[#065F46] border border-[#0E9F6E]/15 hover:border-[#0E9F6E]/40',
      iconBg: 'bg-[#0E9F6E] text-white',
      onClick: () => navigate('labs'),
    },
    {
      title: 'Take a Quiz',
      subtitle: 'Test Your Skills',
      icon: HelpCircle,
      style: 'bg-[#FEF3C7] text-[#92400E] border border-[#D97706]/15 hover:border-[#D97706]/40',
      iconBg: 'bg-[#D97706] text-white',
      onClick: () => navigate('quizzes'),
    },
    {
      title: 'Pen Test Tools',
      subtitle: `${PENTEST_TOOLS.length} Security Tools`,
      icon: Wrench,
      style: 'bg-[#E0F2FE] text-[#075985] border border-[#0284C7]/15 hover:border-[#0284C7]/40',
      iconBg: 'bg-[#0284C7] text-white',
      onClick: () => navigate('tools'),
    },
    {
      title: language === 'so' ? 'Soo Deji OS' : 'Download OS',
      subtitle: 'Ubuntu · Kali · Parrot',
      icon: HardDriveDownload,
      style: 'bg-[#EEF2FF] text-[#3730A3] border border-[#4F46E5]/15 hover:border-[#4F46E5]/40',
      iconBg: 'bg-[#4F46E5] text-white',
      onClick: () => navigate('os-downloads'),
    },
  ];

  const feedPosts = [...posts]
    .sort((a, b) => (feedTab === 'Popular' ? b.likes - a.likes : 0))
    .slice(0, 3);

  const handleQuickExec = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickCmd.trim()) return;
    const res = runSimulatedCommand(quickCmd, quickEnv);
    if (res.clear) {
      setQuickHistory([]);
    } else {
      setQuickHistory((prev) => [
        ...prev.slice(-3),
        { cmd: quickCmd.trim(), out: res.output.split('\n').slice(0, 4).join('\n') },
      ]);
    }
    setQuickCmd('');
  };

  const selectedEnvObj = TERMINAL_ENVIRONMENTS.find((e) => e.id === quickEnv) || TERMINAL_ENVIRONMENTS[0];

  return (
    <div className="space-y-6">
      {/* Greeting Header matching Phone 3 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
            Hello, {firstName}
          </h1>
          <p className="text-xs sm:text-sm text-[#5A6B89] mt-0.5">
            Keep learning, keep growing!
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('academy')}
            className="px-4 py-2.5 rounded-xl cyber-gradient-btn text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 min-h-[42px]"
          >
            {t(language, 'startLearning')}
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => navigate('labs')}
            className="px-4 py-2.5 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] hover:bg-[#EFF4FD] text-xs sm:text-sm font-bold min-h-[42px] transition-colors"
          >
            {t(language, 'exploreLabs')}
          </button>
        </div>
      </div>

      {/* Signature Royal Blue Progress Hero Card + 3-Column KPI Strip */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-7 rounded-3xl cyber-hero-blue p-6 sm:p-7 text-white flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs sm:text-sm font-medium text-white/85">
                {t(language, 'yourProgress')}
              </div>
              <div className="text-4xl sm:text-5xl font-extrabold text-white tabular-nums tracking-tight">
                {overallProgress}%
              </div>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <Trophy className="w-7 h-7 text-[#FBBF24]" />
            </div>
          </div>

          <div className="space-y-3">
            <div className="h-2.5 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-[#34D399] transition-all duration-500"
                style={{ width: `${Math.max(4, overallProgress)}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-white/90 tabular-nums">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
                {completedLessonsCount} / {totalLessons} Lessons
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
                {totalDoneLabs} / 21 Labs
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
                {quizCompletedCount} / 8 Quizzes
              </span>
              <button
                onClick={() => navigate('profile')}
                className="font-bold text-[#38BDF8] hover:underline"
              >
                Details →
              </button>
            </div>
          </div>
        </div>

        {/* 3 Compact Soft-Tinted KPI Tiles matching Phone 3 */}
        <div className="xl:col-span-5 grid grid-cols-3 gap-3 sm:gap-4">
          <button
            onClick={() => navigate('academy')}
            className="cyber-card p-4 sm:p-5 flex flex-col items-center justify-center text-center gap-2 hover:border-[#0B5FFF]/40 transition-colors"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#EFF4FD] text-[#0B5FFF] flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
            <div className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tabular-nums">
              {courses.length}
            </div>
            <div className="text-xs font-medium text-[#5A6B89]">Courses</div>
          </button>

          <button
            onClick={() => navigate('labs')}
            className="cyber-card p-4 sm:p-5 flex flex-col items-center justify-center text-center gap-2 hover:border-[#0E9F6E]/40 transition-colors"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#ECFDF5] text-[#0E9F6E] flex items-center justify-center">
              <Terminal className="w-6 h-6" />
            </div>
            <div className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tabular-nums">
              {totalDoneLabs}
            </div>
            <div className="text-xs font-medium text-[#5A6B89]">Labs Done</div>
          </button>

          <button
            onClick={() => navigate('community')}
            className="cyber-card p-4 sm:p-5 flex flex-col items-center justify-center text-center gap-2 hover:border-[#D97706]/40 transition-colors"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <div className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tabular-nums">
              5K+
            </div>
            <div className="text-xs font-medium text-[#5A6B89]">Community</div>
          </button>
        </div>
      </div>

      {/* Main Content + Right Contextual Column */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left/Center 8 cols */}
        <div className="xl:col-span-8 space-y-5">
          {/* Single Official Course Spotlight */}
          <div className="cyber-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
                {t(language, 'featuredCourses')}
              </h2>
              <button
                onClick={() => navigate('academy')}
                className="text-xs font-bold text-[#0B5FFF] hover:underline flex items-center gap-1"
              >
                {t(language, 'viewAll')}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {courses.slice(0, 2).map((course, idx) => {
                const allLessons = course.modules.flatMap((m) => m.lessons);
                const doneCount = allLessons.filter((l) => completedLessonIds.includes(l.id)).length;
                const pct = Math.round((doneCount / Math.max(1, allLessons.length)) * 100);
                const nextEp = allLessons.find((l) => !completedLessonIds.includes(l.id)) || allLessons[0];

                return (
                  <div
                    key={course.id}
                    className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 flex flex-col justify-between gap-4 hover:border-[#0B5FFF]/35 transition-colors"
                  >
                    <div className="space-y-3">
                      {nextEp && (
                        <LessonCoverPoster
                          lesson={nextEp}
                          index={idx === 0 ? 0 : 12}
                          size="sm"
                          onClick={() => {
                            setSelectedCourse(course);
                            setSelectedLesson(nextEp);
                            setIsCourseVideoActive(true);
                            navigate('course-detail');
                          }}
                        />
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-[#0B5FFF]">
                          {allLessons.length} Cashar · {course.difficulty} · {course.duration}
                        </span>
                        <span className="flex items-center gap-1 text-[#D97706] font-bold tabular-nums">
                          <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                          {course.rating}
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A] leading-snug">
                        {course.title}
                      </h3>
                      <p className="text-xs text-[#5A6B89] line-clamp-2 leading-relaxed">
                        {course.description}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-semibold text-[#5A6B89] tabular-nums">
                          <span>Horumarka Koorsada</span>
                          <span className="text-[#0E9F6E]">{pct}% ({doneCount}/{allLessons.length})</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#0B5FFF] to-[#0E9F6E]"
                            style={{ width: `${Math.max(6, pct)}%` }}
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => openCourseDetail(course)}
                        className="w-full px-4 py-2.5 rounded-xl cyber-gradient-btn text-white text-xs font-bold flex items-center justify-center gap-1.5 min-h-[40px]"
                      >
                        <PlayCircle className="w-4 h-4" />
                        Gal Koorsada ({allLessons.length} Cashar)
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Access */}
          <div className="cyber-card p-5 space-y-4">
            <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A]">{t(language, 'quickAccess')}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {quickAccessTiles.map((tile) => {
                const Icon = tile.icon;
                return (
                  <button
                    key={tile.title}
                    onClick={tile.onClick}
                    className={`rounded-2xl p-4 text-left transition-all active:scale-[0.98] min-h-[116px] flex flex-col justify-between ${tile.style}`}
                  >
                    <div className={`w-10 h-10 rounded-xl ${tile.iconBg} flex items-center justify-center shadow-sm`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold leading-snug">{tile.title}</div>
                      <div className="text-[11px] opacity-75 mt-0.5">{tile.subtitle}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Referral + Free vs Premium Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Referral Card */}
            <div className="rounded-2xl p-5 cyber-hero-blue text-white flex flex-col justify-between space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/15 text-[#FBBF24] flex items-center justify-center shrink-0">
                  <Gift className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{t(language, 'inviteFriendsTitle')}</h3>
                  <p className="text-xs text-white/80 mt-1 tabular-nums">{paidReferralCount} / 5 Paid Referrals</p>
                </div>
              </div>
              <div className="space-y-2.5">
                <div className="h-2 rounded-full bg-white/20 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#38BDF8] to-[#34D399]"
                    style={{ width: `${(paidReferralCount / 5) * 100}%` }}
                  />
                </div>
                <button
                  onClick={() => navigate('referral')}
                  className="w-full py-2.5 rounded-xl bg-white text-[#0B5FFF] hover:bg-[#EFF4FD] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  {t(language, 'inviteNow')}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Free vs Premium Snapshot */}
            <div className="cyber-card p-5 flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0F172A]">{t(language, 'freeVsPremium')}</h3>
                <span className="text-xs font-bold text-[#0B5FFF] tabular-nums">$10 / Year</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-[11px] text-[#5A6B89]">
                <div className="space-y-1.5">
                  <div className="font-bold text-[#0F172A]">Free</div>
                  <div className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-[#0E9F6E]" /> Community</div>
                  <div className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-[#0E9F6E]" /> Terminal Demo</div>
                </div>
                <div className="space-y-1.5">
                  <div className="font-bold text-[#0B5FFF] flex items-center gap-1"><Crown className="w-3.5 h-3.5 text-[#D97706]" /> Premium</div>
                  <div className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-[#0E9F6E]" /> CyberHub Academy</div>
                  <div className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-[#0E9F6E]" /> Labs & Certs</div>
                </div>
              </div>
              <button
                onClick={() => navigate('pricing')}
                className="w-full py-2.5 rounded-xl bg-[#EFF4FD] border border-[#0B5FFF]/20 text-xs font-bold text-[#0B5FFF] hover:bg-[#E2EBFA] transition-colors"
              >
                {user.membership === 'Premium' ? 'Manage Membership' : 'Compare Plans'}
              </button>
            </div>
          </div>
        </div>

        {/* Right Contextual Widgets (4 cols) */}
        <div className="xl:col-span-4 space-y-5">
          {/* Community Feed Widget */}
          <div className="cyber-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#0F172A]">{t(language, 'communityFeed')}</h2>
              <button onClick={() => navigate('community')} className="text-xs font-bold text-[#0B5FFF] hover:underline">
                Open Feed
              </button>
            </div>
            <div className="flex gap-1.5">
              {(['Latest', 'Popular', 'Following'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFeedTab(tab)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    feedTab === tab
                      ? 'bg-[#0B5FFF] text-white'
                      : 'bg-[#F4F7FC] border border-[#E2E8F0] text-[#5A6B89] hover:text-[#0F172A]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="space-y-3">
              {feedPosts.map((post) => (
                <div key={post.id} className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
                  <div className="flex items-center gap-2.5">
                    <SafeImage src={post.authorAvatar} alt={post.authorName} className="w-8 h-8 rounded-full object-cover" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0F172A] truncate">{post.authorName}</div>
                      <div className="text-[11px] text-[#5A6B89]">{post.createdAt} · {post.category}</div>
                    </div>
                  </div>
                  <p className="text-xs text-[#475569] line-clamp-2">{post.content}</p>
                  <div className="flex items-center gap-4 text-[11px] text-[#5A6B89]">
                    <button
                      onClick={() => toggleLikePost(post.id)}
                      className={`flex items-center gap-1 font-semibold hover:text-[#EF4444] ${post.likedByMe ? 'text-[#EF4444]' : ''}`}
                    >
                      <Heart className="w-3.5 h-3.5" />
                      <span className="tabular-nums">{post.likes}</span>
                    </button>
                    <button
                      onClick={() => navigate('community')}
                      className="flex items-center gap-1 font-semibold hover:text-[#0B5FFF]"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span className="tabular-nums">{post.comments.length}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Authentic Dark Quick Terminal Widget matching Phone 5 */}
          <div className="cyber-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#0F172A]">{t(language, 'quickTerminal')}</h2>
              <button onClick={() => openTerminalWithEnv(quickEnv)} className="text-xs font-bold text-[#0B5FFF] hover:underline">
                Full Screen
              </button>
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {(['ubuntu', 'kali', 'debian'] as const).map((envId) => (
                <button
                  key={envId}
                  onClick={() => setQuickEnv(envId)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold capitalize transition-colors ${
                    quickEnv === envId
                      ? 'bg-[#0B5FFF] text-white'
                      : 'bg-[#F4F7FC] border border-[#E2E8F0] text-[#5A6B89]'
                  }`}
                >
                  {envId}
                </button>
              ))}
              <button
                onClick={() => navigate('terminal')}
                className="px-3 py-1 rounded-full text-xs font-semibold bg-[#EFF4FD] text-[#0B5FFF]"
              >
                More
              </button>
            </div>

            <div className="rounded-2xl bg-[#0A1324] border border-[#1E293B] p-3.5 font-mono text-[11px] space-y-1.5 shadow-inner">
              <div className="text-[#94A3B8] text-[10px]">Simulated mode · Try help, ls, nmap</div>
              {quickHistory.map((item, idx) => (
                <div key={idx} className="space-y-0.5">
                  <div className="text-[#22C55E]">
                    {selectedEnvObj.prompt} <span className="text-white">{item.cmd}</span>
                  </div>
                  <div className="text-[#CBD5E1] whitespace-pre-wrap">{item.out}</div>
                </div>
              ))}
              <form onSubmit={handleQuickExec} className="flex items-center gap-1.5 pt-1">
                <span className="text-[#22C55E] shrink-0">{selectedEnvObj.prompt}</span>
                <input
                  type="text"
                  value={quickCmd}
                  onChange={(e) => setQuickCmd(e.target.value)}
                  placeholder="type command..."
                  className="w-full bg-transparent text-white placeholder-[#64748B] focus:outline-none"
                />
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
