import React, { useState } from 'react';
import { useStore, api } from '../store';
import { Loader2, Zap, Lock, Mail, User, ArrowRight } from 'lucide-react';

export default function Login() {
  const { setCurrentUser } = useStore();
  const [mode, setMode]       = useState('login'); // 'login' | 'register'
  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(null);
    try {
      if (mode === 'login') {
        const { data } = await api.post('/login', { email, password });
        setCurrentUser(data.user, data.token);
      } else {
        if (!name.trim()) { setError('Name is required'); setLoading(false); return; }
        const { data } = await api.post('/register', { name: name.trim(), email, password });
        setCurrentUser(data.user, data.token);
      }
    } catch (err) {
      setError(err.response?.data?.error || (mode === 'login' ? 'Login failed.' : 'Registration failed.'));
    } finally { setLoading(false); }
  };

  const demos = [
    { label: 'Alex Rivera',   email: 'alex@demo.com',    note: 'Full-stack dev · Main demo' },
    { label: 'Charlie Davis', email: 'charlie@demo.com', note: 'Designer · Figma expert' },
    { label: 'Maya Patel',    email: 'maya@demo.com',    note: 'Data scientist · Python' },
    { label: 'Sara Khan',     email: 'sara@demo.com',    note: 'Marketer · SEO expert' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-main)] bg-grid p-4 dark">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl animate-pulse-glow" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: '1.2s' }} />
      </div>

      <div className="w-full max-w-sm relative z-10 animate-fade-in-up">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center shadow-glow-brand mb-4">
            <Zap className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-3xl font-bold font-display text-gradient-brand">SkillSwap</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">AI-Powered Collaborative Learning</p>
        </div>

        {/* Mode toggle */}
        <div className="flex rounded-xl border border-[var(--card-border)] p-1 mb-6 bg-[var(--card-bg)]">
          {['login','register'].map(m => (
            <button key={m} onClick={() => { setMode(m); setError(null); }}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all capitalize ${
                mode === m ? 'bg-brand-500 text-white shadow-glow-sm' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}>
              {m === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          ))}
        </div>

        <div className="card-glass border border-white/10 p-8 rounded-3xl shadow-2xl">
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm p-3 rounded-xl mb-5 text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type="text" required value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Your full name"
                    className="input pl-10"
                  />
                </div>
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1.5">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="email" required value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="input pl-10"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="password" required value={password}
                  onChange={e => setPassword(e.target.value)}
                  minLength={mode === 'register' ? 6 : undefined}
                  placeholder={mode === 'register' ? 'At least 6 characters' : ''}
                  className="input pl-10"
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base mt-2 flex items-center justify-center gap-2">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                <>
                  {mode === 'login' ? 'Sign In' : 'Create Account'}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {mode === 'login' && (
            <div className="mt-6 pt-5 border-t border-white/10">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] text-center mb-3">
                Demo Accounts — password: <span className="text-brand-400">demo</span>
              </p>
              <div className="space-y-2">
                {demos.map(d => (
                  <button key={d.label}
                    onClick={() => { setEmail(d.email); setPassword('demo'); }}
                    className="w-full text-left px-3 py-2 rounded-lg bg-[var(--hover-bg)] hover:bg-brand-500/10 hover:border-brand-500/30 border border-transparent transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[var(--text-primary)]">{d.label}</span>
                      <span className="text-[10px] text-[var(--text-muted)]">{d.note}</span>
                    </div>
                    <span className="text-[10px] text-[var(--text-muted)]">{d.email}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
