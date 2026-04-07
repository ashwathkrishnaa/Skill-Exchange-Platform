import React, { useState } from 'react';
import axios from 'axios';
import { useStore } from '../store';
import { Loader2, Briefcase, Lock, User as UserIcon } from 'lucide-react';

export default function Login() {
  const { setCurrentUser } = useStore();
  const [email, setEmail] = useState('alice@example.com');
  const [password, setPassword] = useState('password');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      const res = await axios.post('http://localhost:5000/login', { email, password });
      setCurrentUser(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-main)] p-4">
      <div className="w-full max-w-md relative">
        <div className="absolute inset-0 bg-gradient-to-r from-brand-500 to-brand-300 blur-xl opacity-20 -z-10 rounded-full dark:from-brand-600 dark:to-brand-800"></div>
        <div className="card p-8 sm:p-10 !rounded-3xl shadow-2xl border-[var(--card-border)] bg-[var(--card-bg)]/80 backdrop-blur-xl">
          <div className="flex flex-col items-center mb-8">
            <div className="bg-brand-500 p-3 rounded-2xl shadow-lg shadow-brand-500/30 mb-4">
              <Briefcase className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-extrabold text-[var(--text-primary)]">SkillSwap</h1>
            <p className="text-[var(--text-secondary)] mt-2">Log in to your account</p>
          </div>

          {error && <div className="bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 p-3 rounded-xl text-sm mb-6 border border-rose-200 dark:border-rose-800/50 text-center font-medium">{error}</div>}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2">Email</label>
              <div className="relative">
                <UserIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-[var(--bg-main)] border border-[var(--card-border)] rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none text-[var(--text-primary)]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <Lock className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="password" 
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-[var(--bg-main)] border border-[var(--card-border)] rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all outline-none text-[var(--text-primary)]"
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full btn-primary py-3.5 text-base shadow-brand-500/30 font-bold mt-2">
              {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Log In'}
            </button>
          </form>

          <div className="mt-8 text-center text-xs text-slate-400 border-t border-[var(--card-border)] pt-6">
            <p className="mb-2 uppercase tracking-wide font-bold">Demo Accounts:</p>
            <div className="space-y-1 text-[var(--text-secondary)]">
              <p>User: <span className="font-semibold text-[var(--text-primary)]">alice@example.com</span> / password</p>
              <p>Admin: <span className="font-semibold text-[var(--text-primary)]">admin@skill.ex</span> / admin</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
