import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sun, Moon, Bell, CheckCheck, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';

const Navbar = ({ title = 'Dashboard' }) => {
  const { user } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const loadNotifications = async () => {
    try {
      const response = await api.get('/notifications');
      setNotifications(response.data.notifications || []);
    } catch {
      setNotifications([]);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const hasUnreadNotifications = notifications.some((notification) => !notification.is_read);

  const resolveNotificationPath = (link) => {
    if (!link || typeof link !== 'string') return '/dashboard';
    const trimmed = link.trim();
    if (!trimmed || trimmed.startsWith('http://') || trimmed.startsWith('https://')) return '/dashboard';
    return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  };

  const openNotification = async (notification) => {
    if (!notification.is_read) {
      try {
        await api.put(`/notifications/${notification.id}/read`);
        setNotifications((items) => items.map((item) => item.id === notification.id ? { ...item, is_read: true } : item));
      } catch {
        // Navigation remains available if marking an alert as read fails.
      }
    }
    setNotificationsOpen(false);
    navigate(resolveNotificationPath(notification.link));
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((items) => items.map((item) => ({ ...item, is_read: true })));
    } catch {
      // Keep the current unread state when the request cannot be completed.
    }
  };

  return (
    <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-30 px-6 flex items-center justify-between">
      <div>
        <h2 className="text-lg font-bold text-slate-800 dark:text-white">{title}</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">Speech-to-Text & Gemini LLM Corporate Intelligence</p>
      </div>

      <div className="flex items-center space-x-4">
        {/* Dark Mode Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Toggle Theme"
        >
          {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-600" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              const nextOpen = !notificationsOpen;
              setNotificationsOpen(nextOpen);
              if (nextOpen) loadNotifications();
            }}
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Notifications"
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
          >
            <Bell className="w-5 h-5" />
            {hasUnreadNotifications && <>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-600 rounded-full animate-ping"></span>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-600 rounded-full"></span>
            </>}
          </button>
          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl overflow-hidden z-50">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
                <div><p className="text-sm font-bold text-slate-800 dark:text-white">Notifications</p><p className="text-[11px] text-slate-500">Completed work and meeting updates</p></div>
                {hasUnreadNotifications && <button type="button" onClick={markAllRead} className="text-[11px] text-blue-600 hover:text-blue-500 font-semibold flex items-center gap-1"><CheckCheck className="w-3.5 h-3.5" />Mark all read</button>}
              </div>
              <div className="py-1">
                {notifications.length === 0 ? (
                  <p className="px-4 py-6 text-center text-xs text-slate-500">No notifications yet.</p>
                ) : notifications.map((notification) => (
                  <button key={notification.id} type="button" onClick={() => openNotification(notification)} className={`w-full text-left flex gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors ${notification.is_read ? '' : 'bg-blue-50/60 dark:bg-blue-500/5'}`}>
                    <span className="shrink-0 mt-0.5 w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600 flex items-center justify-center"><FileText className="w-4 h-4" /></span>
                    <span><span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">{notification.title}</span><span className="block text-[11px] text-slate-500 mt-0.5">{notification.message}</span><span className="block text-[10px] text-slate-400 mt-1">{notification.created_at}</span></span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Badge */}
        <button
          type="button"
          onClick={() => navigate('/settings')}
          className="flex items-center space-x-3 pl-3 border-l border-slate-200 dark:border-slate-800 rounded-lg text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          title="Open account settings"
          aria-label="Open account settings"
        >
          <div className="w-9 h-9 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-sm shadow-md shadow-blue-500/20">
            {user?.username ? user.username.charAt(0).toUpperCase() : 'A'}
          </div>
          <div className="hidden sm:block">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              {user?.username || 'Administrator'}
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400">
              {user?.email || 'admin@corporate.com'}
            </div>
          </div>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
