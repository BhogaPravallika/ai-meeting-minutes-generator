import React, { useState } from 'react';
import {
  Settings as SettingsIcon, User, ShieldCheck, Bell, Moon, Sun,
  Save, LogOut, Camera, Info, Key
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Toast from '../components/Toast';
import api from '../services/api';

const Toggle = ({ enabled, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={enabled}
    aria-label={label}
    onClick={() => onChange(!enabled)}
    className={`relative h-6 w-11 rounded-full transition-colors ${enabled ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'}`}
  >
    <span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-transform ${enabled ? 'translate-x-6' : 'translate-x-1'}`} />
  </button>
);

const CardTitle = ({ icon: Icon, children }) => (
  <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center">
    <Icon className="w-4 h-4 text-blue-500 mr-2" />
    {children}
  </h2>
);

const Settings = () => {
  const { user, logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobile, setMobile] = useState(() => localStorage.getItem('account_mobile') || '');
  const [twoFactor, setTwoFactor] = useState(() => localStorage.getItem('two_factor_enabled') === 'true');
  const [emailAlerts, setEmailAlerts] = useState(() => localStorage.getItem('email_alerts') !== 'false');
  const [geminiKey, setGeminiKey] = useState('');
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const handleSave = (event) => {
    event.preventDefault();
    localStorage.setItem('account_mobile', mobile.trim());
    localStorage.setItem('two_factor_enabled', String(twoFactor));
    localStorage.setItem('email_alerts', String(emailAlerts));
    setToast({ message: 'Account preferences saved.', type: 'success' });
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();
    try {
      const response = await api.post('/auth/change-password', {
        current_password: currentPassword,
        new_password: newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setShowPasswordForm(false);
      setToast({ message: response.data.message, type: 'success' });
    } catch (error) {
      setToast({ message: error.response?.data?.error || 'Unable to update the password.', type: 'error' });
    }
  };

  return (
    <form onSubmit={handleSave} className="p-8 max-w-4xl mx-auto space-y-6">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />

      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center">
          <SettingsIcon className="w-6 h-6 text-blue-600 mr-2" />
          Account Settings
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Manage your profile, account security, notifications, and appearance.</p>
      </div>

      <section className="glass-card p-6 rounded-2xl space-y-5 border border-slate-200 dark:border-slate-800">
        <CardTitle icon={User}>Profile</CardTitle>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xl shadow-md shadow-blue-500/20">
            {user?.username?.charAt(0).toUpperCase() || 'A'}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Profile Photo</p>
            <p className="text-xs text-slate-500">Your account avatar is shown in the navigation bar.</p>
          </div>
          <Camera className="w-4 h-4 text-slate-400 ml-auto" aria-hidden="true" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="text-xs font-semibold text-slate-500">Full Name
            <input value={user?.username || ''} readOnly className="mt-1.5 w-full p-3 bg-slate-100 dark:bg-slate-900 rounded-xl text-slate-800 dark:text-slate-200" />
          </label>
          <label className="text-xs font-semibold text-slate-500">Email Address
            <input value={user?.email || ''} readOnly className="mt-1.5 w-full p-3 bg-slate-100 dark:bg-slate-900 rounded-xl text-slate-800 dark:text-slate-200" />
          </label>
          <label className="text-xs font-semibold text-slate-500 sm:col-span-2">Mobile Number
            <input value={mobile} onChange={(event) => setMobile(event.target.value)} placeholder="Add mobile number" className="mt-1.5 w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-500" />
          </label>
        </div>
      </section>

      <section className="glass-card p-6 rounded-2xl space-y-4 border border-slate-200 dark:border-slate-800">
        <CardTitle icon={ShieldCheck}>Security</CardTitle>
        <div className="flex items-center justify-between gap-4">
          <div><p className="text-sm font-semibold">Change Password</p><p className="text-xs text-slate-500">Confirm your current password and choose a new one.</p></div>
          <button type="button" onClick={() => setShowPasswordForm((visible) => !visible)} className="text-xs font-semibold text-blue-600 hover:text-blue-500">{showPasswordForm ? 'Cancel' : 'Reset Password'}</button>
        </div>
        {showPasswordForm && (
          <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <label className="text-xs font-semibold text-slate-500">Current Password
                <input type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required className="mt-1.5 w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-blue-500" />
              </label>
              <label className="text-xs font-semibold text-slate-500">New Password
                <input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} minLength="8" required className="mt-1.5 w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-blue-500" />
              </label>
              <button type="button" onClick={handleChangePassword} className="px-4 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl">Update Password</button>
            </div>
          </div>
        )}
        <div className="flex items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800 pt-4">
          <div><p className="text-sm font-semibold">Two-Factor Authentication</p><p className="text-xs text-slate-500">Require an additional verification step at sign-in.</p></div>
          <Toggle enabled={twoFactor} onChange={setTwoFactor} label="Toggle two-factor authentication" />
        </div>
      </section>

      <section className="glass-card p-6 rounded-2xl space-y-4 border border-slate-200 dark:border-slate-800">
        <CardTitle icon={Bell}>Notifications</CardTitle>
        <div className="flex items-center justify-between gap-4">
          <div><p className="text-sm font-semibold">Email Alerts</p><p className="text-xs text-slate-500">Receive updates about your meeting reports and account.</p></div>
          <Toggle enabled={emailAlerts} onChange={setEmailAlerts} label="Toggle email alerts" />
        </div>
      </section>

      <section className="glass-card p-6 rounded-2xl space-y-4 border border-slate-200 dark:border-slate-800">
        <CardTitle icon={darkMode ? Moon : Sun}>Appearance</CardTitle>
        <div className="flex items-center justify-between gap-4">
          <div><p className="text-sm font-semibold">{darkMode ? 'Dark Mode' : 'Light Mode'}</p><p className="text-xs text-slate-500">Choose the appearance of your workspace.</p></div>
          <button type="button" onClick={toggleTheme} className="px-4 py-2.5 bg-slate-200 dark:bg-slate-800 rounded-xl text-xs font-semibold flex items-center gap-2">
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            Switch to {darkMode ? 'Light' : 'Dark'} Mode
          </button>
        </div>
      </section>

      <section className="glass-card p-6 rounded-2xl space-y-4 border border-slate-200 dark:border-slate-800">
        <CardTitle icon={Info}>Account Information</CardTitle>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div><p className="text-slate-500 font-semibold">Username</p><p className="mt-1 text-slate-800 dark:text-slate-200">{user?.username || 'Not available'}</p></div>
          <div><p className="text-slate-500 font-semibold">Last Login</p><p className="mt-1 text-slate-800 dark:text-slate-200">Current session</p></div>
          <div><p className="text-slate-500 font-semibold">Account Status</p><p className="mt-1 text-emerald-600 font-semibold">Active</p></div>
        </div>
      </section>

      <section className="glass-card p-6 rounded-2xl space-y-4 border border-slate-200 dark:border-slate-800">
        <CardTitle icon={Key}>AI Configuration</CardTitle>
        <label className="text-xs font-semibold text-slate-500">Google Gemini API Key
          <input type="password" value={geminiKey} onChange={(event) => setGeminiKey(event.target.value)} placeholder="AIzaSy... (optional)" className="mt-1.5 w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-mono focus:outline-none focus:border-blue-500" />
        </label>
      </section>

      <div className="flex flex-wrap justify-between gap-3 pb-4">
        <button type="submit" className="px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm rounded-xl shadow-md shadow-blue-600/30 flex items-center gap-2"><Save className="w-4 h-4" />Save Changes</button>
        <button type="button" onClick={handleLogout} className="px-5 py-3 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 font-semibold text-sm rounded-xl flex items-center gap-2"><LogOut className="w-4 h-4" />Logout</button>
      </div>
    </form>
  );
};

export default Settings;
