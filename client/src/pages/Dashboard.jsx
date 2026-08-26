import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, api } from '../store';
import {
  Zap, BookOpen, Users, Calendar, Target,
  CheckSquare, TrendingUp, ArrowRight, Loader2,
  Brain, Clock, Star,
} from 'lucide-react';

function StatCard({ icon: StatIcon, label, value, sub, color = 'text-brand-400' }) {
  return (
    <div className="stat-card">
      <StatIcon className={`w-5 h-5 ${color} mb-1`} />
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
      {sub && <span className="text-xs text-[var(--text-muted)]">{sub}</span>}
    </div>
  );
}

export default function Dashboard() {
  const { currentUser, sessions, fetchSessions, progress, fetchProgress } = useStore();
  const navigate = useNavigate();
  const [exchanges, setExchanges] = useState([]);
  const [topMatches, setTopMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const load = async () => {
      await Promise.all([fetchSessions(), fetchProgress()]);
      try {
        const [boardRes, matchRes] = await Promise.all([
          api.get('/dashboard'),
          api.get('/matches'),
        ]);
        setExchanges([
          ...boardRes.data.incoming.filter(e => e.status === 'Accepted'),
          ...boardRes.data.outgoing.filter(e => e.status === 'Accepted'),
        ]);
        setTopMatches(matchRes.data.slice(0, 3));
      } catch (_e) { /* silent */ }
      setLoading(false);
    };
    load();
  }, []);

  const now = new Date();
  const upcoming = sessions
    .filter(s => new Date(s.date) >= now && ['Confirmed','Pending'].includes(s.status))
    .slice(0, 3);

  if (loading) return (
    <div className="flex justify-center py-32">
      <Loader2 className="w-8 h-8 animate-spin text-brand-400" />
    </div>
  );

  return (
    <div className="page">
      {/* Welcome */}
      <div>
        <h1 className="section-title text-3xl">
          Welcome back, <span className="text-gradient-brand">{currentUser.name.split(' ')[0]}</span>
        </h1>
        <p className="section-subtitle">Here's your learning overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard icon={BookOpen}    label="Learning Hrs"   value={progress?.learningHours ?? 0}  color="text-cyan-400" />
        <StatCard icon={Zap}         label="Teaching Hrs"   value={progress?.teachingHours ?? 0}  color="text-brand-400" />
        <StatCard icon={Calendar}    label="Sessions Done"  value={progress?.sessionsCompleted ?? 0} color="text-violet-400" />
        <StatCard icon={CheckSquare} label="Tasks Done"     value={progress?.tasksCompleted ?? 0} color="text-emerald-400" />
        <StatCard icon={Target}      label="Goals Done"     value={progress?.goalsCompleted ?? 0} color="text-amber-400" />
        <StatCard icon={Users}       label="Workspaces"     value={progress?.activeWorkspaces ?? 0} color="text-rose-400" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Upcoming sessions */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-brand-400" /> Upcoming Sessions
            </h2>
            <button onClick={() => navigate('/calendar')}
              className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {upcoming.length === 0 ? (
            <div className="card p-8 text-center">
              <Calendar className="w-8 h-8 mx-auto mb-2 text-[var(--text-muted)] opacity-40" />
              <p className="text-sm text-[var(--text-secondary)]">No upcoming sessions.</p>
              <button onClick={() => navigate('/calendar')} className="btn-primary mt-3 !text-xs !py-1.5">
                Schedule one
              </button>
            </div>
          ) : upcoming.map(s => {
            const partner = s.teacherId?._id === currentUser._id ? s.learnerId : s.teacherId;
            return (
              <div key={s._id} onClick={() => navigate('/calendar')}
                className="card-hover p-4 flex items-center gap-4 cursor-pointer">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500/20 to-violet-500/20 border border-brand-500/20 flex flex-col items-center justify-center shrink-0">
                  <span className="text-[10px] font-bold text-brand-400 uppercase">
                    {new Date(s.date).toLocaleString('default', { month: 'short' })}
                  </span>
                  <span className="text-lg font-bold text-[var(--text-primary)] leading-none">
                    {new Date(s.date).getDate()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-[var(--text-primary)] truncate">{s.title}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {s.startTime} · {s.duration}min · {partner?.name}
                  </p>
                </div>
                <span className="badge badge-brand text-[10px] shrink-0">{s.skill}</span>
              </div>
            );
          })}

          {/* Active exchanges */}
          {exchanges.length > 0 && (
            <>
              <div className="flex items-center justify-between pt-2">
                <h2 className="font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-400" /> Active Exchanges
                </h2>
                <button onClick={() => navigate('/swaps')}
                  className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1">
                  View all <ArrowRight className="w-3 h-3" />
                </button>
              </div>
              {exchanges.slice(0, 3).map(ex => {
                const partner = ex.senderId?._id === currentUser._id ? ex.receiverId : ex.senderId;
                return (
                  <div key={ex._id} onClick={() => navigate(`/workspace/${ex._id}`)}
                    className="card-hover p-3 flex items-center gap-3 cursor-pointer">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-violet-500 flex items-center justify-center text-white text-sm font-bold shrink-0">
                      {partner?.name?.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[var(--text-primary)]">{partner?.name}</p>
                      <p className="text-xs text-[var(--text-muted)] truncate">
                        {partner?.offeredSkills?.[0]?.name} ↔ {currentUser.offeredSkills?.[0]?.name}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Top matches */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-[var(--text-primary)] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-violet-400" /> Top Matches
            </h2>
            <button onClick={() => navigate('/')}
              className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1">
              Discover <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {topMatches.length === 0 ? (
            <div className="card p-8 text-center">
              <Zap className="w-8 h-8 mx-auto mb-2 text-[var(--text-muted)] opacity-40" />
              <p className="text-sm text-[var(--text-secondary)]">Add skills to see matches.</p>
            </div>
          ) : topMatches.map(m => (
            <div key={m._id} onClick={() => navigate('/')}
              className="card-hover p-3 flex items-center gap-3 cursor-pointer">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-600 to-violet-600 flex items-center justify-center text-white font-bold shrink-0">
                {m.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{m.name}</p>
                <p className="text-xs text-[var(--text-muted)] truncate">
                  {m.offeredSkills?.[0]?.name}
                </p>
              </div>
              <span className="text-xs font-bold text-brand-400 shrink-0">
                {m.matchData?.score}%
              </span>
            </div>
          ))}

          {/* Skills progress */}
          {(progress?.skillsLearned?.length > 0 || progress?.skillsTaught?.length > 0) && (
            <div className="card p-4 space-y-3 mt-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Your Skills</h3>
              {progress.skillsTaught.length > 0 && (
                <div>
                  <p className="text-[10px] text-[var(--text-muted)] mb-1.5">Teaching</p>
                  <div className="flex flex-wrap gap-1.5">
                    {progress.skillsTaught.map(s => (
                      <span key={s} className="skill-tag-offer">{s}</span>
                    ))}
                  </div>
                </div>
              )}
              {progress.skillsLearned.length > 0 && (
                <div>
                  <p className="text-[10px] text-[var(--text-muted)] mb-1.5">Learning</p>
                  <div className="flex flex-wrap gap-1.5">
                    {progress.skillsLearned.map(s => (
                      <span key={s} className="skill-tag-desire">{s}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* AI Learning Plan prompt */}
          <AiLearningPlanCard currentUser={currentUser} />
        </div>
      </div>
    </div>
  );
}

function AiLearningPlanCard({ currentUser }) {
  const [goal, setGoal]     = useState('');
  const [skill, setSkill]   = useState('');
  const [plan, setPlan]     = useState(null);
  const [loading, setLoading] = useState(false);

  const skills = currentUser?.desiredSkills?.map(s => s.name) || [];

  const generate = async (e) => {
    e.preventDefault();
    if (!goal.trim() || !skill) return;
    setLoading(true);
    try {
      const { data } = await api.post('/ai/learning-plan', {
        goal, skill,
        currentLevel: currentUser?.desiredSkills?.find(s => s.name === skill)?.level || 'Beginner',
        targetLevel: 'Intermediate',
        weeks: 4,
      });
      setPlan(data);
    } catch (_e) { /* silent */ }
    finally { setLoading(false); }
  };

  return (
    <div className="card p-4 space-y-3 mt-2">
      <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
        <Brain className="w-3.5 h-3.5 text-violet-400" /> AI Learning Plan
      </h3>
      {!plan ? (
        <form onSubmit={generate} className="space-y-2">
          <select value={skill} onChange={e => setSkill(e.target.value)}
            className="select py-2 text-xs" required>
            <option value="">Select a skill to learn...</option>
            {skills.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <input value={goal} onChange={e => setGoal(e.target.value)}
            placeholder="What do you want to achieve?" className="input py-2 text-xs" required />
          <button type="submit" disabled={loading}
            className="btn-primary w-full !py-1.5 !text-xs flex items-center justify-center gap-1.5">
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Brain className="w-3.5 h-3.5" />}
            Generate Plan
          </button>
        </form>
      ) : (
        <div className="space-y-2">
          {plan.plan.map(w => (
            <div key={w.week} className="flex gap-2">
              <span className="text-[10px] font-bold text-brand-400 w-12 shrink-0 pt-0.5">Week {w.week}</span>
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)]">{w.topic}</p>
                <p className="text-[10px] text-[var(--text-muted)]">{w.description}</p>
              </div>
            </div>
          ))}
          <button onClick={() => setPlan(null)}
            className="text-[10px] text-[var(--text-muted)] hover:text-[var(--text-secondary)] pt-1">
            Generate another
          </button>
        </div>
      )}
    </div>
  );
}
