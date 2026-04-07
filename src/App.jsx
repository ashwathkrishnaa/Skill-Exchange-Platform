import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { useStore } from './store';
import { Compass, Repeat, User as UserIcon, Moon, Sun, ShieldAlert, LogOut } from 'lucide-react';
import Discovery from './pages/Discovery';
import MySwaps from './pages/MySwaps';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';

function App() {
  const { currentUser, setCurrentUser, theme, toggleTheme } = useStore();

  // Initialize and React to themes
  useEffect(() => {
    // Standard Dark Mode
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    
    // Inject Admin Theme Override if the logged-in user is an admin
    if (currentUser && currentUser.role === 'admin') {
      document.body.classList.add('theme-admin');
    } else {
      document.body.classList.remove('theme-admin');
    }
  }, [theme, currentUser]);

  const handleLogout = () => {
    setCurrentUser(null);
  };

  // If there's no logged-in user, present the Login screen.
  if (!currentUser) {
    return <Login />;
  }

  const isAdmin = currentUser.role === 'admin';

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <nav className="glass-nav sticky top-0 z-10 transition-colors duration-300">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-20 items-center">
              <div className="flex items-center">
                <div className="btn-primary p-2 rounded-xl shadow-lg shadow-brand-500/30">
                  {isAdmin ? <ShieldAlert className="w-6 h-6 text-black" /> : <Repeat className="w-6 h-6 text-white" />}
                </div>
                <span className="ml-3 text-2xl font-bold tracking-tight bg-gradient-to-r from-brand-600 to-brand-400 bg-clip-text text-transparent">
                  {isAdmin ? 'SystemAdmin' : 'SkillSwap'}
                </span>
              </div>
              
              <div className="flex space-x-6 items-center text-sm font-medium">
                {!isAdmin ? (
                  <>
                    <Link to="/" className="text-[var(--text-secondary)] hover:text-brand-500 flex items-center space-x-2 transition-colors">
                      <Compass className="w-4 h-4" />
                      <span className="hidden sm:inline">Discovery</span>
                    </Link>
                    <Link to="/swaps" className="text-[var(--text-secondary)] hover:text-brand-500 flex items-center space-x-2 transition-colors">
                      <Repeat className="w-4 h-4" />
                      <span className="hidden sm:inline">Swap Board</span>
                    </Link>
                  </>
                ) : (
                  <Link to="/" className="text-[var(--text-secondary)] hover:text-brand-500 flex items-center space-x-2 transition-colors">
                    <ShieldAlert className="w-4 h-4" />
                    <span className="hidden sm:inline">Dashboard</span>
                  </Link>
                )}
                
                <button 
                  onClick={toggleTheme} 
                  className="p-2 rounded-full hover:bg-[var(--hover-bg)] text-[var(--text-secondary)] transition-colors"
                  title="Toggle Light/Dark Theme"
                >
                  {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>

                <Link to="/profile" className="flex items-center space-x-3 text-[var(--text-primary)] hover:bg-[var(--hover-bg)] border border-transparent hover:border-[var(--card-border)] px-4 py-2 rounded-full transition-all group">
                  <UserIcon className="w-4 h-4 text-[var(--text-secondary)] group-hover:text-brand-500 transition-colors" />
                  <span className="font-semibold">{currentUser.name}</span>
                </Link>
                <button onClick={handleLogout} className="p-2 ml-1 text-rose-500 hover:text-white hover:bg-rose-500 hover:shadow-lg hover:shadow-rose-500/30 rounded-full transition-all active:scale-95" title="Log Out">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </nav>

        <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 lg:p-8">
          <Routes>
            {isAdmin ? (
              <>
                <Route path="/" element={<AdminDashboard />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </>
            ) : (
              <>
                <Route path="/" element={<Discovery />} />
                <Route path="/swaps" element={<MySwaps />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </>
            )}
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
