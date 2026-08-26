import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { useStore } from './store';
import {
  Compass, Repeat, Moon, Sun, LogOut, Bell, Calendar,
  Zap, X, CheckCheck, LayoutDashboard, User,
} from 'lucide-react';
import Discovery    from './pages/Discovery';
import Login        from './pages/Login';
import Profile      from './pages/Profile';
import CalendarPage from './pages/CalendarPage';
import MySwaps      from './pages/MySwaps';
import WorkspacePage from './pages/WorkspacePage';
import Dashboard    from './pages/Dashboard';

function NavLink({ to, icon: NavIcon, label }) {
  const loc = useLocation();
  const active = loc.pathname === to;
  return (
    <Link to={to} className={`nav-link ${active ? 'active' : ''}`}>
      <NavIcon className="w-4 h-4" />
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );
}

function NotificationPanel({ onClose }) {
  const { notifications, markNotificationRead, markAllRead } = useStore();
  const unread = notifications.filter(n => !n.read);
  return (
    <div className="absolute right-0 top-12 w-96 rounded-2xl shadow-2xl z-50 overflow-hidden"
      style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)' }}>

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3"
        style={{ borderBottom: '1px solid var(--card-border)' }}>
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-brand-400" />
          <span className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>Notifications</span>
          {unread.length > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-500 text-white">
              {unread.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {unread.length > 0 && (
            <button onClick={() => markAllRead()}
              className="text-[10px] font-semibold text-brand-400 hover:text-brand-300 flex items-center gap-1 transition-colors">
              <CheckCheck className="w-3 h-3" /> All read
            </button>
          )}
          <button onClick={onClose}
            className="p-1 rounded-lg hover:bg-[var(--hover-bg)] transition-colors"
            style={{ color: 'var(--text-muted)' }}>
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* List */}
      <div className="max-h-96 overflow-y-auto">
        {notifications.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 gap-2">
            <Bell className="w-8 h-8" style={{ color: 'var(--text-muted)', opacity: 0.4 }} />
            <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>All caught up!</p>
          </div>
        )}
        {notifications.slice(0, 20).map(n => (
          <div key={n._id} onClick={() => markNotificationRead(n._id)}
            className="px-4 py-3 cursor-pointer transition-colors"
            style={{
              background: !n.read ? 'rgba(99,102,241,0.08)' : 'transparent',
              borderBottom: '1px solid var(--card-border)',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--hover-bg)'}
            onMouseLeave={e => e.currentTarget.style.background = !n.read ? 'rgba(99,102,241,0.08)' : 'transparent'}
          >
            <div className="flex items-start gap-3">
              {/* Unread dot */}
              <div className="mt-1.5 flex-shrink-0">
                {!n.read
                  ? <div className="w-2 h-2 rounded-full bg-brand-500" />
                  : <div className="w-2 h-2 rounded-full" style={{ background: 'var(--card-border)' }} />
                }
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm leading-relaxed"
                  style={{ color: n.read ? 'var(--text-secondary)' : 'var(--text-primary)', fontWeight: n.read ? 400 : 500 }}>
                  {n.message}
                </p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AppShell() {
  const {
    currentUser, logout, theme, toggleTheme,
    notifications, fetchNotifications, initAuth,
  } = useStore();
  const [showNotifs, setShowNotifs] = useState(false);

  // Restore auth from localStorage on first load
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { initAuth(); }, []);

  useEffect(() => {
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    document.body.classList.remove('theme-admin');
  }, [theme]);

  useEffect(() => {
    if (currentUser) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  if (!currentUser) return <Login />;

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] bg-grid">
      <nav className="glass-nav">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-3">
              <div className="btn-primary p-2 rounded-xl !px-2.5">
                <Zap className="w-5 h-5" />
              </div>
              <span className="text-lg font-bold font-display text-gradient-brand">SkillSwap</span>
            </div>

            <div className="flex items-center gap-1">
              <NavLink to="/dashboard" icon={LayoutDashboard} label="Dashboard" />
              <NavLink to="/"          icon={Compass}         label="Discover" />
              <NavLink to="/swaps"     icon={Repeat}          label="Swaps" />
              <NavLink to="/calendar"  icon={Calendar}        label="Calendar" />

              <button onClick={toggleTheme} className="btn-ghost p-2 rounded-lg ml-1">
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <div className="relative ml-1">
                <button onClick={() => setShowNotifs(v => !v)} className="btn-ghost p-2 rounded-lg relative">
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-brand-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>
                {showNotifs && <NotificationPanel onClose={() => setShowNotifs(false)} />}
              </div>

              <Link to="/profile" className="flex items-center gap-2 ml-1 px-3 py-1.5 rounded-xl border border-transparent hover:border-[var(--card-border)] hover:bg-[var(--hover-bg)] transition-all">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-500 to-violet-500 flex items-center justify-center text-white text-xs font-bold">
                  {currentUser.name.charAt(0)}
                </div>
                <span className="text-sm font-medium hidden md:inline">{currentUser.name.split(' ')[0]}</span>
              </Link>

              <button
                onClick={() => logout()}
                className="btn-ghost p-2 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 ml-1"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 pb-20 sm:pb-6">
        <Routes>
          <Route path="/dashboard"          element={<Dashboard />} />
          <Route path="/"                   element={<Discovery />} />
          <Route path="/swaps"              element={<MySwaps />} />
          <Route path="/calendar"           element={<CalendarPage />} />
          <Route path="/profile"            element={<Profile />} />
          <Route path="/workspace/:exchangeId" element={<WorkspacePage />} />
          <Route path="*"                   element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>

      {/* Mobile bottom navigation */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-[var(--card-border)] bg-[var(--nav-bg)] backdrop-blur-xl">
        <div className="flex justify-around items-center h-16 px-2">
          <MobileNavLink to="/dashboard" icon={LayoutDashboard} label="Home" />
          <MobileNavLink to="/"          icon={Compass}         label="Discover" />
          <MobileNavLink to="/swaps"     icon={Repeat}          label="Swaps" />
          <MobileNavLink to="/calendar"  icon={Calendar}        label="Calendar" />
          <MobileNavLink to="/profile"   icon={User}            label="Profile" />
        </div>
      </nav>
    </div>
  );
}

function MobileNavLink({ to, icon: NavIcon, label }) {
  const loc = useLocation();
  const active = loc.pathname === to;
  return (
    <Link to={to} className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all ${
      active ? 'text-brand-400' : 'text-[var(--text-muted)]'
    }`}>
      <NavIcon className="w-5 h-5" />
      <span className="text-[10px] font-semibold">{label}</span>
    </Link>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
