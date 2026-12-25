import React, { useState } from 'react';
import { Globe, Lock, Bell, Shield, CheckCircle2, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { t } from '../../data/i18n';
import { Modal } from '../ui/Primitives';

export const SettingsView: React.FC = () => {
  const { language, setLanguage, user, updateUserProfile, accentTheme, setAccentTheme, navigate, logoutDemo, firebaseUser } = useApp();
  const [name, setName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifCommunity, setNotifCommunity] = useState(true);
  const [publicProfile, setPublicProfile] = useState(true);
  const [savedToast, setSavedToast] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({ fullName: name.trim() || user.fullName, email: email.trim() || user.email });
    setSavedToast(firebaseUser ? 'Preferences synced with Firebase.' : 'Preferences saved locally.');
    setTimeout(() => setSavedToast(''), 2500);
  };

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">{t(language, 'settingsTitle')}</h1>
        <p className="text-xs text-[#5A6B89] mt-1">
          Manage your CyberHub language (English / Somali), Firebase account sync, notifications, and privacy controls.
        </p>
      </div>

      {savedToast && (
        <div className="p-3 rounded-xl bg-[#0E9F6E]/15 border border-[#0E9F6E]/40 text-xs text-[#0E9F6E] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {savedToast}
        </div>
      )}

      {/* Language Switcher */}
      <div className="cyber-card p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Globe className="w-5 h-5 text-[#0B5FFF]" />
          <div>
            <h2 className="text-sm font-bold text-[#0F172A]">{t(language, 'languageLabel')}</h2>
            <p className="text-xs text-[#5A6B89]">Switch navigation and core labels between English and Somali.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={() => setLanguage('en')}
            className={`p-3.5 rounded-xl border text-left text-xs font-semibold ${
              language === 'en' ? 'bg-[#0B5FFF]/20 border-[#0B5FFF] text-[#0F172A]' : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#5A6B89]'
            }`}
          >
            English (EN)
          </button>
          <button
            onClick={() => setLanguage('so')}
            className={`p-3.5 rounded-xl border text-left text-xs font-semibold ${
              language === 'so' ? 'bg-[#0B5FFF]/20 border-[#0B5FFF] text-[#0F172A]' : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#5A6B89]'
            }`}
          >
            Af-Soomaali (SO)
          </button>
        </div>
      </div>

      {/* Account Info */}
      <form onSubmit={handleSave} className="cyber-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#0E9F6E]" />
            Account Settings
          </h2>
          {!firebaseUser ? (
            <button
              type="button"
              onClick={() => navigate('auth-login')}
              className="px-3.5 py-1.5 rounded-xl bg-[#EFF4FD] border border-[#0B5FFF]/30 text-xs font-bold text-[#0B5FFF]"
            >
              Sign In with Firebase
            </button>
          ) : (
            <span className="text-xs font-semibold text-[#0E9F6E]">
              Firebase Connected ({firebaseUser.email || firebaseUser.uid.slice(0, 8)})
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#5A6B89] mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] text-xs text-[#0F172A]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#5A6B89] mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] text-xs text-[#0F172A]"
            />
          </div>
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-xl cyber-gradient-btn text-white text-xs font-semibold">
          {t(language, 'saveChanges')}
        </button>
      </form>

      {/* Notifications & Privacy */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="cyber-card p-6 space-y-3">
          <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#0B5FFF]" />
            Notification Preferences
          </h2>
          <label className="flex items-center justify-between text-xs text-[#5A6B89] cursor-pointer">
            <span>Course & Lab updates</span>
            <input type="checkbox" checked={notifEmail} onChange={(e) => setNotifEmail(e.target.checked)} />
          </label>
          <label className="flex items-center justify-between text-xs text-[#5A6B89] cursor-pointer">
            <span>Community replies & likes</span>
            <input type="checkbox" checked={notifCommunity} onChange={(e) => setNotifCommunity(e.target.checked)} />
          </label>
        </div>

        <div className="cyber-card p-6 space-y-3">
          <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#D97706]" />
            Privacy & Accent Theme
          </h2>
          <label className="flex items-center justify-between text-xs text-[#5A6B89] cursor-pointer">
            <span>Show profile in Community Directory</span>
            <input type="checkbox" checked={publicProfile} onChange={(e) => setPublicProfile(e.target.checked)} />
          </label>
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={() => setAccentTheme('purple-blue')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium ${accentTheme === 'purple-blue' ? 'bg-[#0B5FFF] text-white' : 'bg-[#F8FAFC] text-[#5A6B89]'}`}
            >
              Purple / Electric Blue
            </button>
            <button
              onClick={() => setAccentTheme('cyan-blue')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium ${accentTheme === 'cyan-blue' ? 'bg-[#0B5FFF] text-white' : 'bg-[#F8FAFC] text-[#5A6B89]'}`}
            >
              Cyan Highlight
            </button>
          </div>
        </div>
      </div>

      {/* Subscription & Danger Zone */}
      <div className="cyber-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-sm font-bold text-[#0F172A]">Membership & Account Actions</div>
          <div className="text-xs text-[#5A6B89] mt-0.5">Current plan: {user.membership}</div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => navigate('pricing')}
            className="px-4 py-2 rounded-xl bg-[#EFF4FD] text-xs font-semibold text-[#0F172A]"
          >
            Manage Subscription
          </button>
          <button
            onClick={() => setDeleteOpen(true)}
            className="px-4 py-2 rounded-xl bg-[#D97706]/15 border border-[#D97706]/40 text-xs font-semibold text-[#D97706] flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Confirm Account Reset">
        <div className="space-y-4 text-xs text-[#5A6B89]">
          <p>In this frontend preview, confirming will sign out of the demo session and return to the landing page.</p>
          <div className="flex justify-end gap-2">
            <button onClick={() => setDeleteOpen(false)} className="px-4 py-2 rounded-xl bg-[#EFF4FD] text-[#0F172A]">
              Cancel
            </button>
            <button
              onClick={() => {
                setDeleteOpen(false);
                logoutDemo();
              }}
              className="px-4 py-2 rounded-xl bg-[#D97706] text-white font-bold"
            >
              Confirm Demo Sign Out
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
