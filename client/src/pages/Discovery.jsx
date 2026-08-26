import React, { useEffect, useState } from 'react';
import { useStore, api } from '../store';
import {
  Loader2, Search, Zap, Users, ChevronRight, CheckCircle2,
  Info, Clock, BarChart2, X,
} from 'lucide-react';

function MatchRing({ score }) {
  const r = 28, circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const color = score >= 80 ? '#6366f1' : score >= 60 ? '#22d3ee' : '#a78bfa';
  return (
    <div className="relative w-16 h-16 flex items-center justify-center flex-shrink-0">
      <svg className="absolute inset-0 -rotate-90" width="64" height="64">
        <circle cx="32" cy="32" r={r} fill="none" stroke="rgba(99,102,241,0.12)" strokeWidth="4" />
        <circle
          cx="32" cy="32" r={r} fill="none"
          stroke={color} strokeWidth="4"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 6px ${color})`, transition: 'stroke-dasharray 1s ease' }}
        />
      </svg>
      <span className="text-xs font-bold" style={{ color }}>{score}%</span>
    </div>
  );
}

function BreakdownBar({ label, value }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[10px] text-[var(--text-muted)] w-24 shrink-0">{label}</span>
      <div className="flex-1 h-1 bg-[var(--hover-bg)] rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-brand-500 to-violet-500 rounded-full"
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="text-[10px] font-bold text-[var(--text-muted)] w-6 text-right">{value}</span>
    </div>
  );
}

function MatchCard({ user, matchData, onRequest, sent }) {
  const [expanded, setExpanded] = useState(false);
  const score = matchData?.score ?? 0;

  return (
    <div className={`card-hover p-5 flex flex-col gap-4 animate-fade-in-up
      ${score >= 80 ? 'border-brand-500/30' : score >= 60 ? 'border-cyan-500/20' : ''}`}>

      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-600 to-violet-600
              flex items-center justify-center text-white font-bold text-lg shadow-glow-sm">
              {user.name.charAt(0)}
            </div>
            {score >= 80 && (
              <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-brand-500 rounded-full border-2 border-[var(--card-bg)]
                flex items-center justify-center">
                <Zap className="w-2.5 h-2.5 text-white" />
              </span>
            )}
          </div>
          <div>
            <h3 className="font-bold text-[var(--text-primary)]">{user.name}</h3>
            <p className="text-xs text-[var(--text-muted)]">{user.learningStyle} · {user.meetingMode}</p>
          </div>
        </div>
        <MatchRing score={score} />
      </div>

      <p className="text-xs text-[var(--text-secondary)] line-clamp-2 italic">
        "{user.bio || 'Eager to exchange skills.'}"
      </p>

      <div className="space-y-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">Teaches</p>
          <div className="flex flex-wrap gap-1.5">
            {user.offeredSkills.map((s, i) => (
              <span key={i} className="skill-tag-offer">{s.name}</span>
            ))}
          </div>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">Wants to learn</p>
          <div className="flex flex-wrap gap-1.5">
            {user.desiredSkills.map((s, i) => (
              <span key={i} className="skill-tag-desire">{s.name}</span>
            ))}
          </div>
        </div>
      </div>

      {matchData?.commonSlots?.length > 0 && (
        <div className="flex items-center gap-1.5 text-xs text-cyan-400">
          <Clock className="w-3.5 h-3.5" />
          Common: {matchData.commonSlots[0].day} {matchData.commonSlots[0].start}–{matchData.commonSlots[0].end}
        </div>
      )}

      {matchData?.explanation && (
        <button
          onClick={() => setExpanded(v => !v)}
          className="flex items-center gap-1.5 text-xs text-brand-400 hover:text-brand-300 transition-colors"
        >
          {expanded ? <X className="w-3.5 h-3.5" /> : <Info className="w-3.5 h-3.5" />}
          {expanded ? 'Hide details' : 'Why this match?'}
        </button>
      )}

      {expanded && matchData && (
        <div className="space-y-3 bg-brand-500/5 border border-brand-500/20 rounded-xl p-3">
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{matchData.explanation}</p>
          {matchData.breakdown && (
            <div className="space-y-1.5 pt-1 border-t border-brand-500/10">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1 mb-2">
                <BarChart2 className="w-3 h-3" /> Score Breakdown
              </p>
              <BreakdownBar label="Skill match"    value={matchData.breakdown.skillCompat} />
              <BreakdownBar label="Availability"   value={matchData.breakdown.availability} />
              <BreakdownBar label="Level fit"      value={matchData.breakdown.levelCompat} />
              <BreakdownBar label="Learning style" value={matchData.breakdown.learningStyle} />
              <BreakdownBar label="Meeting mode"   value={matchData.breakdown.meetingMode} />
              <BreakdownBar label="Reputation"     value={matchData.breakdown.reputation} />
            </div>
          )}
        </div>
      )}

      {sent === 'sent' ? (
        <div className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-sm font-semibold">
          <CheckCircle2 className="w-4 h-4" /> Request Sent
        </div>
      ) : (
        <button
          onClick={() => onRequest(user._id)}
          disabled={sent === 'loading'}
          className="btn-primary w-full py-2.5 text-sm flex items-center justify-center gap-2 group"
        >
          {sent === 'loading' ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <Zap className="w-4 h-4" />
              <span>Start Exchange</span>
              <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 -ml-1 transition-all" />
            </>
          )}
        </button>
      )}
    </div>
  );
}

export default function Discovery() {
  const { currentUser } = useStore();
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [sent, setSent]       = useState({});
  const [filter, setFilter]   = useState('all');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (currentUser) fetchMatches(); }, [currentUser]);

  const fetchMatches = async () => {
    setLoading(true);
    try {
      // JWT is sent automatically via api interceptor — no userId in query
      const { data } = await api.get('/matches');
      setUsers(data);
    } catch (_e) {
      try {
        const { data } = await api.get('/users');
        setUsers(data.filter(u => u._id !== currentUser._id));
      } catch (_e2) { /* silent */ }
    } finally { setLoading(false); }
  };

  const handleRequest = async (receiverId) => {
    setSent(p => ({ ...p, [receiverId]: 'loading' }));
    try {
      // senderId comes from JWT on the server — never sent from frontend
      await api.post('/request', {
        receiverId,
        message: 'Hi! I found you on the Discovery page and would love to swap skills!',
      });
      setSent(p => ({ ...p, [receiverId]: 'sent' }));
    } catch (err) {
      if (err.response?.status === 400) setSent(p => ({ ...p, [receiverId]: 'sent' }));
      else { alert('Failed to send request'); setSent(p => ({ ...p, [receiverId]: null })); }
    }
  };

  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    const matchesSearch = !q ||
      u.name.toLowerCase().includes(q) ||
      u.offeredSkills?.some(s => s.name.toLowerCase().includes(q)) ||
      u.desiredSkills?.some(s => s.name.toLowerCase().includes(q));
    const matchesFilter = filter === 'all' ||
      (filter === 'top'    && (u.matchData?.score ?? 0) >= 70) ||
      (filter === 'online' && u.meetingMode !== 'In-person');
    return matchesSearch && matchesFilter;
  });

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-32 gap-4">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full border-2 border-brand-500/20 animate-ping" />
        <div className="absolute inset-2 rounded-full border-2 border-brand-500/40 animate-spin-slow" />
        <Zap className="absolute inset-0 m-auto w-6 h-6 text-brand-400" />
      </div>
      <p className="text-sm text-[var(--text-muted)]">Finding your best matches...</p>
    </div>
  );

  return (
    <div className="page">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="section-title text-3xl">
            <span className="text-gradient-brand">Intelligent</span> Skill Matching
          </h1>
          <p className="section-subtitle mt-1">
            {users.length} members ranked by compatibility score
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {['all', 'top', 'online'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filter === f ? 'bg-brand-500 text-white shadow-glow-sm' : 'btn-secondary'
              }`}
            >
              {f === 'all' ? 'All' : f === 'top' ? '⚡ Top Matches' : '🖥 Online Only'}
            </button>
          ))}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Search skills or names..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input pl-9 py-2 text-sm w-52"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card p-16 text-center">
          <Users className="w-12 h-12 mx-auto mb-4 text-[var(--text-muted)] opacity-40" />
          <p className="text-[var(--text-secondary)]">
            No members found. Try adjusting your search or add more skills to your profile.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(user => (
            <MatchCard
              key={user._id}
              user={user}
              matchData={user.matchData}
              onRequest={handleRequest}
              sent={sent[user._id]}
            />
          ))}
        </div>
      )}
    </div>
  );
}
