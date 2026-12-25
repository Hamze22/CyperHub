import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Shield,
  ArrowRight,
  Loader2,
  Mail,
  Lock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CyberLogo } from '../ui/Primitives';
import { ExperienceLevel } from '../../types';

function getPasswordStrength(pw: string): { label: string; score: number; color: string } {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { label: 'Weak', score: 25, color: 'bg-[#D97706]' };
  if (score === 2) return { label: 'Fair', score: 50, color: 'bg-[#F59E0B]' };
  if (score === 3) return { label: 'Good', score: 75, color: 'bg-[#0B5FFF]' };
  return { label: 'Strong', score: 100, color: 'bg-[#0E9F6E]' };
}

export const AuthPages: React.FC = () => {
  const {
    currentPage,
    navigate,
    loginDemo,
    updateUserProfile,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    sendPasswordReset,
    resendVerificationEmail,
  } = useApp();

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [country, setCountry] = useState('Somalia');
  const [expLevel, setExpLevel] = useState<ExperienceLevel>('Beginner');
  const [interest, setInterest] = useState('Ethical Hacking');
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const strength = getPasswordStrength(password);

  const formatAuthError = (err: unknown): string => {
    const raw = err instanceof Error ? err.message : String(err);
    if (raw.includes('auth/invalid-credential') || raw.includes('auth/wrong-password')) {
      return 'Invalid email or password. Please verify your credentials.';
    }
    if (raw.includes('auth/user-not-found')) {
      return 'No account found with this email address.';
    }
    if (raw.includes('auth/email-already-in-use')) {
      return 'This email is already registered. Try signing in instead.';
    }
    if (raw.includes('auth/popup-closed-by-user')) {
      return 'Google sign-in popup was closed before completion.';
    }
    if (raw.includes('auth/unauthorized-domain')) {
      return 'Add this domain to Firebase Console -> Authentication -> Settings -> Authorized domains to enable Google Sign-In.';
    }
    return raw.replace('Firebase: ', '');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter both email and password.');
      return;
    }
    setLoading(true);
    try {
      await signInWithEmail(email.trim(), password);
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!fullName.trim() || !username.trim() || !email.trim() || password.length < 6) {
      setErrorMsg('Please complete all required fields (password minimum 6 characters).');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    if (!termsAccepted) {
      setErrorMsg('Please accept the Terms of Service and Community Guidelines.');
      return;
    }
    setLoading(true);
    try {
      await signUpWithEmail({
        email: email.trim(),
        password,
        fullName: fullName.trim(),
        username: username.trim().replace(/^@/, ''),
        country,
        experienceLevel: expLevel,
        learningInterest: interest,
      });
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!email.trim()) {
      setErrorMsg('Enter your registered email address.');
      return;
    }
    setLoading(true);
    try {
      await sendPasswordReset(email.trim());
      setSuccessMsg(`Password reset email sent to ${email.trim()}. Check your inbox.`);
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (password.length < 6 || password !== confirmPassword) {
      setErrorMsg('Passwords must match and be at least 6 characters.');
      return;
    }
    setSuccessMsg('Please open the Firebase password reset link sent to your email to confirm.');
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#F4F7FC] flex items-center justify-center px-4 py-8 sm:py-12">
      <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-3xl p-6 sm:p-8 shadow-xl shadow-[#0F172A]/5 space-y-6">
        {/* Centered Shield Logo matching phone reference */}
        <div className="flex flex-col items-center text-center gap-3">
          <CyberLogo size="lg" />
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] text-xs font-semibold">
            <button
              onClick={() => navigate('auth-login')}
              className={`px-4 py-1.5 rounded-lg transition-colors ${
                currentPage === 'auth-login' ? 'bg-[#0B5FFF] text-white shadow-sm' : 'text-[#5A6B89] hover:text-[#0F172A]'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => navigate('auth-signup')}
              className={`px-4 py-1.5 rounded-lg transition-colors ${
                currentPage === 'auth-signup' ? 'bg-[#0B5FFF] text-white shadow-sm' : 'text-[#5A6B89] hover:text-[#0F172A]'
              }`}
            >
              Sign Up
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-[#EFF4FD] border border-[#0B5FFF]/15 px-3.5 py-2.5 text-xs text-[#475569]">
          Sign in with your CyberHub Firebase account to sync lab progress, XP, certificates, and community posts across devices.
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-[#FEF3C7] border border-[#F59E0B]/40 px-3.5 py-2.5 text-xs text-[#92400E] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706]" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="rounded-xl bg-[#ECFDF5] border border-[#0E9F6E]/30 px-3.5 py-2.5 text-xs text-[#065F46] flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#0E9F6E]" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* LOGIN */}
        {currentPage === 'auth-login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0F172A]">Welcome Back!</h1>
              <p className="text-xs text-[#5A6B89] mt-1">Sign in to continue your CyberHub learning path.</p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0B5FFF] focus:bg-white transition-colors"
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[#0F172A]">Password</label>
                <button type="button" onClick={() => navigate('auth-forgot')} className="text-xs font-semibold text-[#0B5FFF] hover:underline">
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full h-11 pl-10 pr-11 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#0B5FFF] focus:bg-white transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-3 text-[#64748B] hover:text-[#0F172A]"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl cyber-gradient-btn text-white text-sm font-bold flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign In'}
            </button>

            <div className="flex items-center gap-3 text-xs text-[#94A3B8]">
              <div className="flex-1 h-px bg-[#E2E8F0]" />
              <span>or</span>
              <div className="flex-1 h-px bg-[#E2E8F0]" />
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full h-11 rounded-xl bg-white border border-[#CBD5E1] text-sm font-semibold text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
            >
              Continue with Google
            </button>

            <div className="text-center text-xs text-[#5A6B89]">
              Don&apos;t have an account?{' '}
              <button type="button" onClick={() => navigate('auth-signup')} className="text-[#0B5FFF] hover:underline font-bold">
                Sign Up
              </button>
            </div>
            <div className="text-center">
              <button
                type="button"
                onClick={() => loginDemo()}
                className="text-xs text-[#64748B] hover:text-[#0F172A] underline"
              >
                Continue locally without signing in
              </button>
            </div>
          </form>
        )}

        {/* SIGN UP */}
        {currentPage === 'auth-signup' && (
          <form onSubmit={handleSignup} className="space-y-3.5">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0F172A]">Create Account</h1>
              <p className="text-xs text-[#5A6B89] mt-1">Start learning cybersecurity step by step.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ahmed Ali"
                  className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#0B5FFF] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="ahmed_sec"
                  className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#0B5FFF] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#0B5FFF] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">Password</label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 chars"
                    className="w-full h-10 px-3 pr-9 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#0B5FFF] focus:bg-white"
                  />
                  <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-2.5 top-2.5 text-[#64748B]">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">Confirm Password</label>
                <input
                  type={showPw ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#0B5FFF] focus:bg-white"
                />
              </div>
            </div>

            {password && (
              <div className="space-y-1">
                <div className="h-1.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                  <div className={`h-full ${strength.color} transition-all`} style={{ width: `${strength.score}%` }} />
                </div>
                <div className="text-[11px] text-[#5A6B89]">Password strength: {strength.label}</div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">Country</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-xs text-[#0F172A]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">Experience</label>
                <select
                  value={expLevel}
                  onChange={(e) => setExpLevel(e.target.value as ExperienceLevel)}
                  className="w-full h-10 px-2.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-xs text-[#0F172A]"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">Interest</label>
                <select
                  value={interest}
                  onChange={(e) => setInterest(e.target.value)}
                  className="w-full h-10 px-2.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-xs text-[#0F172A]"
                >
                  <option>Ethical Hacking</option>
                  <option>Web Security</option>
                  <option>Linux & Cloud</option>
                  <option>SOC & Forensics</option>
                </select>
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#5A6B89] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5 rounded border-[#CBD5E1] accent-[#0B5FFF]"
              />
              <span>I agree to CyberHub Terms of Service, Privacy Policy, and ethical training guidelines.</span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl cyber-gradient-btn text-white text-sm font-bold flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Account'}
            </button>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full h-11 rounded-xl bg-white border border-[#CBD5E1] text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              Sign up with Google
            </button>
          </form>
        )}

        {/* FORGOT PASSWORD */}
        {currentPage === 'auth-forgot' && (
          <form onSubmit={handleForgot} className="space-y-4">
            <h1 className="text-xl font-extrabold text-[#0F172A]">Forgot Password</h1>
            <p className="text-xs text-[#5A6B89]">Enter your account email to preview the password reset workflow.</p>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A]"
            />
            <button type="submit" className="w-full h-12 rounded-xl cyber-gradient-btn text-white text-sm font-bold">
              Send Reset Link
            </button>
            <div className="flex justify-between text-xs font-semibold text-[#0B5FFF]">
              <button type="button" onClick={() => navigate('auth-login')}>Back to Sign In</button>
              <button type="button" onClick={() => navigate('auth-reset')}>Preview Reset Form</button>
            </div>
          </form>
        )}

        {/* RESET PASSWORD */}
        {currentPage === 'auth-reset' && (
          <form onSubmit={handleReset} className="space-y-4">
            <h1 className="text-xl font-extrabold text-[#0F172A]">Reset Password</h1>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New password"
              className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A]"
            />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A]"
            />
            <button type="submit" className="w-full h-12 rounded-xl cyber-gradient-btn text-white text-sm font-bold">
              Update Password
            </button>
            <button type="button" onClick={() => navigate('auth-login')} className="text-xs font-semibold text-[#0B5FFF]">
              Return to Sign In
            </button>
          </form>
        )}

        {/* EMAIL VERIFICATION */}
        {currentPage === 'auth-verify' && (
          <div className="space-y-4 text-center py-2">
            <div className="w-14 h-14 rounded-2xl bg-[#EFF4FD] text-[#0B5FFF] flex items-center justify-center mx-auto">
              <Shield className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-extrabold text-[#0F172A]">Verify Your Email</h1>
            <p className="text-xs text-[#5A6B89] leading-relaxed">
              A Firebase verification link has been sent to your email address. You can continue setting up your learning track now.
            </p>
            <div className="space-y-2.5">
              <button
                onClick={() => navigate('auth-onboarding')}
                className="w-full h-12 rounded-xl cyber-gradient-btn text-white text-sm font-bold"
              >
                Continue to Onboarding
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await resendVerificationEmail();
                    setSuccessMsg('Verification email resent.');
                  } catch (err) {
                    setErrorMsg(formatAuthError(err));
                  }
                }}
                className="text-xs font-semibold text-[#0B5FFF] hover:underline"
              >
                Resend Verification Email
              </button>
            </div>
          </div>
        )}

        {/* ONBOARDING */}
        {currentPage === 'auth-onboarding' && (
          <div className="space-y-5">
            <div>
              <h1 className="text-xl font-extrabold text-[#0F172A]">Personalize Your Learning Path</h1>
              <p className="text-xs text-[#5A6B89] mt-1">Select your primary track to tailor AI Academy recommendations.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {['Ethical Hacking', 'Web Security', 'Linux & Cloud', 'SOC & Forensics'].map((track) => (
                <button
                  key={track}
                  onClick={() => setInterest(track)}
                  className={`p-3.5 rounded-xl border text-left text-xs font-bold transition-all ${
                    interest === track
                      ? 'bg-[#EFF4FD] border-[#0B5FFF] text-[#0B5FFF]'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#5A6B89] hover:border-[#CBD5E1]'
                  }`}
                >
                  {track}
                </button>
              ))}
            </div>
            <button
              onClick={() => {
                updateUserProfile({ learningInterest: interest });
                loginDemo();
              }}
              className="w-full h-12 rounded-xl cyber-gradient-btn text-white text-sm font-bold flex items-center justify-center gap-2"
            >
              Enter CyberHub Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
