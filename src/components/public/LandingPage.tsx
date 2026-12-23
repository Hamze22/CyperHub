import React from 'react';
import {
  ArrowRight,
  GraduationCap,
  Terminal,
  Wrench,
  FlaskConical,
  Users,
  Award,
  Gift,
  Check,
  X,
  CheckCircle2,
  Shield,
  Lock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SafeImage } from '../ui/Primitives';

export const LandingPage: React.FC = () => {
  const { navigate, isAuthenticated } = useApp();

  const demoStats = [
    { label: 'Community Members', value: '12,450' },
    { label: 'Active Learners', value: '4,820' },
    { label: 'Learning Paths', value: '80+' },
    { label: 'Cyber Labs', value: '200+' },
    { label: 'Security Tools', value: '50+' },
  ];

  const heroBullets = [
    'Learn Cybersecurity (from Beginner to Advanced)',
    'Hands-on Labs, Virtual Terminals & Quizzes',
    'Active Global Security Community',
    'Verified Completion Certificates & Rewards',
  ];

  const features = [
    {
      title: 'AI Cybersecurity Academy',
      desc: 'Step-by-step text lessons with diagrams, code blocks, and an AI Tutor supporting English & Somali explanations.',
      icon: GraduationCap,
      color: 'text-[#0B5FFF] bg-[#EFF4FD]',
      page: 'academy' as const,
    },
    {
      title: 'Virtual Linux Terminals',
      desc: 'Practice inside safe frontend-simulated Ubuntu, Kali, Debian, Alpine, Fedora, and PowerShell environments.',
      icon: Terminal,
      color: 'text-[#0E9F6E] bg-[#ECFDF5]',
      page: 'terminal' as const,
    },
    {
      title: 'Penetration Testing Tools',
      desc: 'Explore 21 industry tools including Nmap, Wireshark, OWASP ZAP, Burp Suite, SQLMap, Semgrep, and Wazuh.',
      icon: Wrench,
      color: 'text-[#D97706] bg-[#FEF3C7]',
      page: 'tools' as const,
    },
    {
      title: 'Interactive Cyber Labs',
      desc: 'Complete hands-on troubleshooting, SQLi, XSS, forensics, and Capture The Flag (CTF) challenges.',
      icon: FlaskConical,
      color: 'text-[#0B5FFF] bg-[#EFF4FD]',
      page: 'labs' as const,
    },
    {
      title: 'Cybersecurity Community',
      desc: 'Share write-ups, ask Q&A questions, join topic groups, and connect directly with global learners.',
      icon: Users,
      color: 'text-[#0284C7] bg-[#E0F2FE]',
      page: 'community' as const,
    },
    {
      title: 'Quizzes & Certificates',
      desc: 'Validate your recall with timed MCQ & code assessments and earn CyberHub completion certificates.',
      icon: Award,
      color: 'text-[#0E9F6E] bg-[#ECFDF5]',
      page: 'quizzes' as const,
    },
    {
      title: 'Referral Rewards',
      desc: 'Invite 5 friends who upgrade to Premium and unlock 1 full year of CyberHub Premium free.',
      icon: Gift,
      color: 'text-[#D97706] bg-[#FEF3C7]',
      page: 'referral' as const,
    },
  ];

  const steps = [
    { num: '01', title: 'Create a free account', desc: 'Join in seconds with your learning profile and security interest.' },
    { num: '02', title: 'Join the cybersecurity community', desc: 'Connect with peers, browse discussions, and ask questions.' },
    { num: '03', title: 'Explore learning materials & terminals', desc: 'Read Academy lessons and test simulated terminal commands.' },
    { num: '04', title: 'Upgrade to Premium', desc: 'Unlock full AI Tutor, labs, pentest tools, and exams for $10/year.' },
    { num: '05', title: 'Learn, practice and earn certificates', desc: 'Complete courses & labs to earn verifiable CyberHub certificates.' },
  ];

  const comparisonRows = [
    { feature: 'Community Access (Posts, Comments & Groups)', free: true, premium: true },
    { feature: 'User Profile & Direct Connections', free: true, premium: true },
    { feature: 'Limited Terminal Demonstration', free: true, premium: true },
    { feature: 'Full AI Academy & AI Learning Assistant', free: false, premium: true },
    { feature: 'Advanced Multi-OS Terminal Access', free: false, premium: true },
    { feature: 'Full Penetration Testing Tools Library', free: false, premium: true },
    { feature: 'Interactive Cyber Labs & CTF Challenges', free: false, premium: true },
    { feature: 'Full Quizzes, Exams & Certificates', free: false, premium: true },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-8 space-y-12">
      {/* Deep Royal Blue Hero / Welcome Section matching reference design */}
      <section className="rounded-3xl cyber-hero-blue overflow-hidden p-6 sm:p-10 lg:p-14 text-white relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center relative z-10">
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 backdrop-blur-sm relative flex items-center justify-center shadow-lg">
                <Shield className="w-7 h-7 text-white fill-white/10" />
                <Lock className="w-3 h-3 text-[#06184C] fill-white absolute mt-0.5" />
              </div>
              <div>
                <div className="text-xl font-extrabold tracking-tight leading-none">
                  Cyber<span className="text-[#38BDF8]">Hub</span>
                </div>
                <div className="text-xs text-white/80 font-medium mt-1">
                  Learn · Practice · Get Hired
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight tracking-tight text-white [text-wrap:balance]">
                Your Complete <span className="text-[#38BDF8]">Cybersecurity</span> Platform
              </h1>
              <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-xl">
                Learn cybersecurity step by step, practice in virtual labs, explore professional security tools, and connect with a global cybersecurity community.
              </p>
            </div>

            <ul className="space-y-2.5 text-sm text-white/95">
              {heroBullets.map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#38BDF8] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => navigate(isAuthenticated ? 'academy' : 'auth-signup')}
                className="px-6 py-3.5 rounded-2xl bg-[#1D7BFF] hover:bg-[#3288FF] text-white text-sm font-bold flex items-center gap-2 min-h-[48px] shadow-lg shadow-black/20 transition-all active:scale-[0.98]"
              >
                Start Learning
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigate('labs')}
                className="px-6 py-3.5 rounded-2xl bg-white text-[#0B5FFF] hover:bg-[#EFF4FD] text-sm font-bold min-h-[48px] transition-all active:scale-[0.98]"
              >
                Explore Cyber Labs
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-white/25 shadow-2xl bg-[#06184C]/50">
              <SafeImage
                src="/src/assets/images/cyberhub_hero_banner_1794945376019.jpg"
                alt="CyberHub Cybersecurity Learning Platform"
                className="w-full h-60 sm:h-80 object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Platform Demo Statistics */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#0F172A]">Platform Overview</h2>
          <span className="text-xs text-[#5A6B89]">Sample demonstration metrics</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {demoStats.map((stat) => (
            <div key={stat.label} className="cyber-card p-5 text-center sm:text-left">
              <div className="text-2xl font-extrabold text-[#0B5FFF] tabular-nums">{stat.value}</div>
              <div className="text-xs font-medium text-[#5A6B89] mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Main Feature Sections */}
      <section className="space-y-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            Everything You Need to Grow in Cybersecurity
          </h2>
          <p className="text-sm text-[#5A6B89] mt-1">
            Structured learning paths paired with hands-on labs, simulated terminals, and community mentorship.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <button
                key={feat.title}
                onClick={() => navigate(feat.page)}
                className="cyber-card p-6 text-left hover:border-[#0B5FFF]/50 hover:shadow-md transition-all group"
              >
                <div className={`w-12 h-12 rounded-2xl ${feat.color} flex items-center justify-center mb-4`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-[#0F172A] group-hover:text-[#0B5FFF] transition-colors">
                  {feat.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#5A6B89] mt-2 leading-relaxed">{feat.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="space-y-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">How CyberHub Works</h2>
          <p className="text-sm text-[#5A6B89] mt-1">Five clear steps from beginner onboarding to verified practice.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
          {steps.map((s) => (
            <div key={s.num} className="cyber-card p-5 flex flex-col justify-between">
              <div>
                <div className="text-xs font-mono font-bold text-[#0B5FFF] mb-2">{s.num}</div>
                <h3 className="text-sm font-bold text-[#0F172A]">{s.title}</h3>
                <p className="text-xs text-[#5A6B89] mt-2 leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Comparison Section */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">Simple, Accessible Membership</h2>
          <p className="text-sm text-[#5A6B89] mt-2">
            Start free with community access and limited terminal demos, or unlock the entire platform for $10 per year.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="cyber-card p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#5A6B89]">Free Account</div>
              <div className="text-3xl font-extrabold text-[#0F172A] mt-2 tabular-nums">$0</div>
              <p className="text-xs text-[#5A6B89] mt-1">Forever free community membership</p>
              <ul className="mt-6 space-y-3 text-sm text-[#0F172A]">
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-[#0E9F6E]" /> Community access (Posts & Comments)</li>
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-[#0E9F6E]" /> User profile & direct connections</li>
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-[#0E9F6E]" /> Limited terminal demonstration</li>
              </ul>
            </div>
            <button
              onClick={() => navigate('auth-signup')}
              className="mt-8 w-full py-3.5 rounded-2xl bg-[#EFF4FD] border border-[#0B5FFF]/25 text-sm font-bold text-[#0B5FFF] hover:bg-[#E2EBFA] transition-colors"
            >
              Create Free Account
            </button>
          </div>

          <div className="cyber-card-elevated p-6 sm:p-8 border-[#0B5FFF]/35 flex flex-col justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#0B5FFF]">Premium Account</div>
              <div className="text-3xl font-extrabold text-[#0F172A] mt-2 tabular-nums">
                $10 <span className="text-sm font-medium text-[#5A6B89]">/ Year</span>
              </div>
              <p className="text-xs text-[#5A6B89] mt-1">Full AI Academy, labs, tools, exams & certificates</p>
              <ul className="mt-6 space-y-3 text-sm text-[#0F172A]">
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-[#0E9F6E]" /> Full AI Academy & AI learning assistant</li>
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-[#0E9F6E]" /> Advanced multi-OS terminal access</li>
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-[#0E9F6E]" /> Penetration testing tools & interactive labs</li>
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-[#0E9F6E]" /> Full quizzes, exams, progress & certificates</li>
              </ul>
            </div>
            <button
              onClick={() => navigate('pricing')}
              className="mt-8 w-full py-3.5 rounded-2xl cyber-gradient-btn text-white text-sm font-bold"
            >
              View Premium Membership
            </button>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="cyber-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
                <th className="py-3.5 px-5 font-bold text-[#0F172A]">Platform Feature</th>
                <th className="py-3.5 px-5 font-bold text-[#5A6B89] text-center">Free ($0)</th>
                <th className="py-3.5 px-5 font-bold text-[#0B5FFF] text-center">Premium ($10/Year)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {comparisonRows.map((row) => (
                <tr key={row.feature}>
                  <td className="py-3.5 px-5 text-xs sm:text-sm font-medium text-[#0F172A]">{row.feature}</td>
                  <td className="py-3.5 px-5 text-center">
                    {row.free ? (
                      <Check className="w-4 h-4 text-[#0E9F6E] inline" />
                    ) : (
                      <X className="w-4 h-4 text-[#CBD5E1] inline" />
                    )}
                  </td>
                  <td className="py-3.5 px-5 text-center">
                    <Check className="w-4 h-4 text-[#0E9F6E] inline" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Referral Section */}
      <section className="rounded-3xl p-6 sm:p-10 cyber-hero-blue text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs font-bold uppercase tracking-wider text-[#38BDF8]">Referral Rewards</div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Invite 5 Friends. Get 1 Year of Premium Free.
          </h2>
          <p className="text-sm text-white/85">
            Share your unique referral link. When five new users successfully purchase Premium, unlock one free year of Premium membership.
          </p>
        </div>
        <button
          onClick={() => navigate('referral')}
          className="px-6 py-3.5 rounded-2xl bg-white text-[#0B5FFF] hover:bg-[#EFF4FD] text-sm font-bold shrink-0 flex items-center gap-2 min-h-[48px] transition-colors"
        >
          Start Inviting Friends
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </div>
  );
};
