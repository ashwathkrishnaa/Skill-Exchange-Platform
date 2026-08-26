import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore, api } from '../store';
import {
  ArrowLeft, Loader2, Plus, X, Check, Target, CheckSquare,
  FileText, Link2, MessageSquare, LayoutDashboard, Send,
  Trash2, Edit3, Save, Calendar, Clock, Video, MapPin,
  CheckCircle, XCircle, RefreshCw, Zap, Brain,
} from 'lucide-react';

const TABS = [
  { id: 'overview',  label: 'Overview',  icon: LayoutDashboard },
  { id: 'chat',      label: 'Chat',      icon: MessageSquare },
  { id: 'sessions',  label: 'Sessions',  icon: Calendar },
  { id: 'goals',     label: 'Goals',     icon: Target },
  { id: 'tasks',     label: 'Tasks',     icon: CheckSquare },
  { id: 'notes',     label: 'Notes',     icon: FileText },
  { id: 'resources', label: 'Resources', icon: Link2 },
];

const STATUS_COLORS = {
  'Not Started': 'badge-amber',
  'In Progress':  'badge-cyan',
  'Completed':    'badge-green',
  'Todo':         'badge-amber',
  'Done':         'badge-green',
};

export default function WorkspacePage() {
  const { exchangeId } = useParams();
  const navigate = useNavigate();
  const { currentUser, chatMessages, fetchMessages, sendMessage } = useStore();

  const [ws, setWs]         = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab]         = useState('overview');
  const [msgInput, setMsgInput] = useState('');
  const chatEndRef = React.useRef(null);

  // Forms
  const [newGoal, setNewGoal]         = useState(null);
  const [newTask, setNewTask]         = useState(null);
  const [newNote, setNewNote]         = useState('');
  const [newResource, setNewResource] = useState(null);
  const [saving, setSaving]           = useState(false);

  // Sessions
  const [wsSessions, setWsSessions]   = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [aiPlan, setAiPlan]           = useState(null);
  const [aiLoading, setAiLoading]     = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchWs(); }, [exchangeId]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (tab === 'chat') {
      fetchMessages(exchangeId);
    }
    if (tab === 'sessions') {
      fetchWsSessions();
    }
  }, [tab]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatMessages[exchangeId]]);

  const fetchWs = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/workspaces/exchange/${exchangeId}`);
      setWs(data);
    } catch (err) {
      if (err.response?.status === 403 || err.response?.status === 400) navigate('/swaps');
    } finally { setLoading(false); }
  };

  const fetchWsSessions = async () => {
    try {
      const { data } = await api.get('/sessions');
      setWsSessions(data.filter(s => s.exchangeId === exchangeId ||
        (s.exchangeId && s.exchangeId._id === exchangeId) ||
        s.exchangeId?.toString() === exchangeId));
    } catch (_e) { /* silent */ }
  };

  const generateAiPlan = async (session) => {
    setAiLoading(true);
    try {
      const { data } = await api.post('/ai/session-plan', {
        objective: session.objective || session.title,
        durationMins: session.duration,
        skill: session.skill,
      });
      setAiPlan({ sessionId: session._id, agenda: data.agenda, generatedBy: data.generatedBy });
    } catch (_e) { /* silent */ }
    finally { setAiLoading(false); }
  };

  const partner = ws
    ? (ws.memberA._id.toString() === currentUser._id ? ws.memberB : ws.memberA)
    : null;

  // ── Chat ──────────────────────────────────────────────────────────────────
  const handleSend = async (e) => {
    e.preventDefault();
    if (!msgInput.trim()) return;
    await sendMessage(exchangeId, msgInput.trim());
    setMsgInput('');
  };

  // ── Goals ─────────────────────────────────────────────────────────────────
  const addGoal = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post(`/workspaces/${ws._id}/goals`, newGoal);
      setNewGoal(null);
      fetchWs();
    } catch (err) { alert(err.response?.data?.error || 'Failed'); }
    finally { setSaving(false); }
  };

  const updateGoal = async (goalId, patch) => {
    try {
      await api.patch(`/workspaces/${ws._id}/goals/${goalId}`, patch);
      fetchWs();
    } catch (_e) { /* silent */ }
  };

  // ── Tasks ─────────────────────────────────────────────────────────────────
  const addTask = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post(`/workspaces/${ws._id}/tasks`, newTask);
      setNewTask(null);
      fetchWs();
    } catch (err) { alert(err.response?.data?.error || 'Failed'); }
    finally { setSaving(false); }
  };

  const updateTask = async (taskId, patch) => {
    try {
      await api.patch(`/workspaces/${ws._id}/tasks/${taskId}`, patch);
      fetchWs();
    } catch (_e) { /* silent */ }
  };

  const deleteTask = async (taskId) => {
    try {
      await api.delete(`/workspaces/${ws._id}/tasks/${taskId}`);
      fetchWs();
    } catch (_e) { /* silent */ }
  };

  // ── Notes ─────────────────────────────────────────────────────────────────
  const addNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    setSaving(true);
    try {
      await api.post(`/workspaces/${ws._id}/notes`, { content: newNote });
      setNewNote('');
      fetchWs();
    } catch (_e) { /* silent */ } finally { setSaving(false); }
  };

  const deleteNote = async (noteId) => {
    try {
      await api.delete(`/workspaces/${ws._id}/notes/${noteId}`);
      fetchWs();
    } catch (_e) { /* silent */ }
  };

  // ── Resources ─────────────────────────────────────────────────────────────
  const addResource = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post(`/workspaces/${ws._id}/resources`, newResource);
      setNewResource(null);
      fetchWs();
    } catch (_e) { /* silent */ } finally { setSaving(false); }
  };

  if (loading) return (
    <div className="flex justify-center py-32">
      <Loader2 className="w-8 h-8 animate-spin text-brand-400" />
    </div>
  );

  if (!ws) return null;

  const msgs = chatMessages[exchangeId] || [];

  return (
    <div className="page">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/swaps')} className="btn-ghost p-2">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex-1">
          <h1 className="section-title">{ws.title}</h1>
          <p className="section-subtitle">
            {ws.skillA} ↔ {ws.skillB}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-violet-500 flex items-center justify-center text-white text-sm font-bold">
            {partner?.name?.charAt(0)}
          </div>
          <span className="text-sm font-medium text-[var(--text-secondary)] hidden sm:inline">{partner?.name}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1 border-b border-[var(--card-border)]">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-t-lg text-xs font-semibold whitespace-nowrap transition-all ${
              tab === t.id
                ? 'text-brand-400 border-b-2 border-brand-500 bg-brand-500/5'
                : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
            }`}>
            <t.icon className="w-3.5 h-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Overview ── */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="stat-card">
            <span className="stat-label">Goals</span>
            <span className="stat-value">{ws.goals.length}</span>
            <span className="text-xs text-emerald-400">{ws.goals.filter(g => g.status === 'Completed').length} completed</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Tasks</span>
            <span className="stat-value">{ws.tasks.length}</span>
            <span className="text-xs text-emerald-400">{ws.tasks.filter(t => t.status === 'Done').length} done</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Notes</span>
            <span className="stat-value">{ws.notes.length}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Resources</span>
            <span className="stat-value">{ws.resources.length}</span>
          </div>

          {ws.goals.length > 0 && (
            <div className="card p-4 sm:col-span-2 lg:col-span-4 space-y-3">
              <h3 className="font-semibold text-sm text-[var(--text-primary)]">Learning Goals</h3>
              {ws.goals.map(g => (
                <div key={g._id} className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-[var(--text-primary)]">{g.title}</span>
                      <span className={`badge ${STATUS_COLORS[g.status] || 'badge-brand'} text-[10px]`}>{g.status}</span>
                    </div>
                    <div className="h-1.5 bg-[var(--hover-bg)] rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-brand-500 to-violet-500 rounded-full transition-all"
                        style={{ width: `${g.progress}%` }} />
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[var(--text-muted)] w-8 text-right">{g.progress}%</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Chat ── */}
      {tab === 'chat' && (
        <div className="flex flex-col h-[60vh]">
          <div className="flex-1 card p-4 overflow-y-auto space-y-3 min-h-0">
            {msgs.length === 0 && (
              <p className="text-center text-sm text-[var(--text-muted)] py-8">No messages yet.</p>
            )}
            {msgs.map(m => {
              const isSystem = m.type === 'system';
              const isMe     = m.senderId?._id === currentUser._id;
              if (isSystem) return (
                <div key={m._id} className="flex justify-center">
                  <span className="text-xs text-[var(--text-muted)] bg-[var(--hover-bg)] px-3 py-1 rounded-full border border-[var(--card-border)]">
                    {m.content}
                  </span>
                </div>
              );
              return (
                <div key={m._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${
                    isMe
                      ? 'bg-brand-500 text-white rounded-br-sm'
                      : 'bg-[var(--hover-bg)] text-[var(--text-primary)] rounded-bl-sm border border-[var(--card-border)]'
                  }`}>
                    <p>{m.content}</p>
                    <p className={`text-[10px] mt-1 ${isMe ? 'text-brand-200' : 'text-[var(--text-muted)]'}`}>
                      {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={chatEndRef} />
          </div>
          <form onSubmit={handleSend} className="flex gap-2 mt-3">
            <input value={msgInput} onChange={e => setMsgInput(e.target.value)}
              placeholder="Type a message..." className="input flex-1 py-2.5" />
            <button type="submit" className="btn-primary px-4 py-2.5">
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* ── Sessions ── */}
      {tab === 'sessions' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-semibold text-[var(--text-primary)]">Sessions</h2>
            <button onClick={() => navigate('/calendar')}
              className="btn-secondary !py-1.5 !px-3 !text-xs flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Schedule
            </button>
          </div>

          {wsSessions.length === 0 && (
            <div className="card p-12 text-center">
              <Calendar className="w-10 h-10 mx-auto mb-3 text-[var(--text-muted)] opacity-40" />
              <p className="text-sm text-[var(--text-secondary)]">No sessions yet. Schedule your first session.</p>
              <button onClick={() => navigate('/calendar')} className="btn-primary mt-3 !text-xs !py-1.5">
                Go to Calendar
              </button>
            </div>
          )}

          <div className="space-y-3">
            {wsSessions.map(s => {
              const isTeacher = s.teacherId?._id === currentUser._id || s.teacherId === currentUser._id;
              const partner = isTeacher ? s.learnerId : s.teacherId;
              const statusColors = {
                Confirmed: 'badge-brand', Pending: 'badge-amber',
                Completed: 'badge-green', Cancelled: 'badge-red',
                'In Progress': 'badge-cyan', 'Reschedule Requested': 'badge-violet',
              };
              return (
                <div key={s._id} className="card p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-[var(--text-primary)]">{s.title}</h3>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        {new Date(s.date).toDateString()} · {s.startTime}–{s.endTime} · {s.duration}min
                      </p>
                    </div>
                    <span className={`badge ${statusColors[s.status] || 'badge-brand'} text-[10px] shrink-0`}>{s.status}</span>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
                    <span className="flex items-center gap-1">
                      {s.meetingMode === 'Online'
                        ? <Video className="w-3.5 h-3.5 text-violet-400" />
                        : <MapPin className="w-3.5 h-3.5 text-emerald-400" />}
                      {s.meetingMode}
                    </span>
                    <span className="skill-tag-offer text-[10px]">{s.skill}</span>
                    <span className="text-[var(--text-muted)]">{isTeacher ? 'Teaching' : 'Learning'}</span>
                  </div>

                  {s.objective && (
                    <p className="text-xs text-[var(--text-secondary)] bg-[var(--hover-bg)] p-2 rounded-lg">{s.objective}</p>
                  )}

                  {['Confirmed','Pending'].includes(s.status) && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => { setSelectedSession(s); generateAiPlan(s); }}
                        className="btn-secondary !py-1.5 !px-3 !text-xs flex items-center gap-1.5">
                        <Brain className="w-3.5 h-3.5 text-violet-400" />
                        AI Session Plan
                      </button>
                      {s.meetingLink && (
                        <a href={s.meetingLink} target="_blank" rel="noreferrer"
                          className="btn-primary !py-1.5 !px-3 !text-xs flex items-center gap-1.5">
                          <Video className="w-3.5 h-3.5" /> Join
                        </a>
                      )}
                    </div>
                  )}

                  {selectedSession?._id === s._id && (
                    <div className="bg-violet-500/5 border border-violet-500/20 rounded-xl p-3 space-y-2">
                      <p className="text-xs font-bold text-violet-400 flex items-center gap-1.5">
                        <Brain className="w-3.5 h-3.5" />
                        AI Session Plan
                        {aiPlan?.generatedBy === 'rule-based' && (
                          <span className="text-[10px] text-[var(--text-muted)] font-normal">(rule-based)</span>
                        )}
                      </p>
                      {aiLoading ? (
                        <div className="flex items-center gap-2 py-2">
                          <Loader2 className="w-4 h-4 animate-spin text-violet-400" />
                          <span className="text-xs text-[var(--text-muted)]">Generating plan...</span>
                        </div>
                      ) : aiPlan?.agenda ? (
                        <div className="space-y-1.5">
                          {aiPlan.agenda.map((item, i) => (
                            <div key={i} className="flex items-center gap-2 text-xs">
                              <span className="w-8 text-right font-bold text-violet-400 shrink-0">{item.minutes}m</span>
                              <span className="text-[var(--text-secondary)]">{item.label}</span>
                            </div>
                          ))}
                        </div>
                      ) : null}
                      <button onClick={() => { setSelectedSession(null); setAiPlan(null); }}
                        className="text-[10px] text-[var(--text-muted)] hover:text-[var(--text-secondary)]">
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Goals ── */}
      {tab === 'goals' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-semibold text-[var(--text-primary)]">Learning Goals</h2>
            <button onClick={() => setNewGoal({ title: '', description: '', skill: '', targetLevel: 'Intermediate', deadline: '' })}
              className="btn-secondary !py-1.5 !px-3 !text-xs flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Add Goal
            </button>
          </div>

          {newGoal && (
            <form onSubmit={addGoal} className="card p-4 space-y-3">
              <input value={newGoal.title} onChange={e => setNewGoal(p => ({ ...p, title: e.target.value }))}
                placeholder="Goal title" className="input py-2 text-sm" required />
              <textarea value={newGoal.description} onChange={e => setNewGoal(p => ({ ...p, description: e.target.value }))}
                placeholder="Description" className="input resize-none text-sm" rows={2} />
              <div className="grid grid-cols-2 gap-2">
                <input value={newGoal.skill} onChange={e => setNewGoal(p => ({ ...p, skill: e.target.value }))}
                  placeholder="Skill" className="input py-2 text-sm" />
                <select value={newGoal.targetLevel} onChange={e => setNewGoal(p => ({ ...p, targetLevel: e.target.value }))}
                  className="select py-2 text-sm">
                  {['Beginner','Intermediate','Advanced','Expert'].map(l => <option key={l}>{l}</option>)}
                </select>
              </div>
              <input type="date" value={newGoal.deadline} onChange={e => setNewGoal(p => ({ ...p, deadline: e.target.value }))}
                className="input py-2 text-sm" />
              <div className="flex gap-2">
                <button type="submit" disabled={saving} className="btn-primary !py-1.5 !text-xs flex items-center gap-1">
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} Save
                </button>
                <button type="button" onClick={() => setNewGoal(null)} className="btn-secondary !py-1.5 !text-xs">Cancel</button>
              </div>
            </form>
          )}

          {ws.goals.length === 0 && !newGoal && (
            <div className="card p-12 text-center">
              <Target className="w-10 h-10 mx-auto mb-3 text-[var(--text-muted)] opacity-40" />
              <p className="text-sm text-[var(--text-secondary)]">No goals yet. Add your first learning goal.</p>
            </div>
          )}

          {ws.goals.map(g => (
            <div key={g._id} className="card p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-[var(--text-primary)]">{g.title}</h3>
                  {g.description && <p className="text-xs text-[var(--text-secondary)] mt-0.5">{g.description}</p>}
                </div>
                <span className={`badge ${STATUS_COLORS[g.status] || 'badge-brand'} text-[10px] shrink-0`}>{g.status}</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-1.5 bg-[var(--hover-bg)] rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-brand-500 to-violet-500 rounded-full transition-all"
                    style={{ width: `${g.progress}%` }} />
                </div>
                <span className="text-xs font-bold text-[var(--text-muted)]">{g.progress}%</span>
              </div>
              <div className="flex gap-2 flex-wrap">
                {['Not Started','In Progress','Completed'].map(s => (
                  <button key={s} onClick={() => updateGoal(g._id, { status: s })}
                    className={`text-[10px] px-2 py-1 rounded-lg font-semibold transition-all ${
                      g.status === s ? 'bg-brand-500 text-white' : 'btn-secondary !py-1 !px-2'
                    }`}>{s}</button>
                ))}
                <input type="range" min="0" max="100" value={g.progress}
                  onChange={e => updateGoal(g._id, { progress: Number(e.target.value) })}
                  className="flex-1 min-w-[80px] accent-brand-500" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Tasks ── */}
      {tab === 'tasks' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-semibold text-[var(--text-primary)]">Tasks</h2>
            <button onClick={() => setNewTask({ title: '', description: '', assignedTo: currentUser._id, dueDate: '' })}
              className="btn-secondary !py-1.5 !px-3 !text-xs flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Add Task
            </button>
          </div>

          {newTask && (
            <form onSubmit={addTask} className="card p-4 space-y-3">
              <input value={newTask.title} onChange={e => setNewTask(p => ({ ...p, title: e.target.value }))}
                placeholder="Task title" className="input py-2 text-sm" required />
              <textarea value={newTask.description} onChange={e => setNewTask(p => ({ ...p, description: e.target.value }))}
                placeholder="Description" className="input resize-none text-sm" rows={2} />
              <div className="grid grid-cols-2 gap-2">
                <select value={newTask.assignedTo} onChange={e => setNewTask(p => ({ ...p, assignedTo: e.target.value }))}
                  className="select py-2 text-sm">
                  <option value={currentUser._id}>Me ({currentUser.name})</option>
                  {partner && <option value={partner._id}>{partner.name}</option>}
                </select>
                <input type="date" value={newTask.dueDate} onChange={e => setNewTask(p => ({ ...p, dueDate: e.target.value }))}
                  className="input py-2 text-sm" />
              </div>
              <div className="flex gap-2">
                <button type="submit" disabled={saving} className="btn-primary !py-1.5 !text-xs flex items-center gap-1">
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} Save
                </button>
                <button type="button" onClick={() => setNewTask(null)} className="btn-secondary !py-1.5 !text-xs">Cancel</button>
              </div>
            </form>
          )}

          {ws.tasks.length === 0 && !newTask && (
            <div className="card p-12 text-center">
              <CheckSquare className="w-10 h-10 mx-auto mb-3 text-[var(--text-muted)] opacity-40" />
              <p className="text-sm text-[var(--text-secondary)]">No tasks yet.</p>
            </div>
          )}

          <div className="space-y-2">
            {['Todo','In Progress','Done'].map(status => {
              const group = ws.tasks.filter(t => t.status === status);
              if (group.length === 0) return null;
              return (
                <div key={status}>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">{status}</p>
                  {group.map(t => (
                    <div key={t._id} className={`card p-3 flex items-center gap-3 mb-2 ${
                      t.status === 'Done' ? 'opacity-60' : ''
                    }`}>
                      <button onClick={() => updateTask(t._id, {
                        status: t.status === 'Done' ? 'Todo' : t.status === 'Todo' ? 'In Progress' : 'Done'
                      })}
                        className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-all ${
                          t.status === 'Done'
                            ? 'bg-emerald-500 border-emerald-500'
                            : t.status === 'In Progress'
                            ? 'border-brand-500'
                            : 'border-[var(--card-border)]'
                        }`}>
                        {t.status === 'Done' && <Check className="w-3 h-3 text-white" />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium ${t.status === 'Done' ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>
                          {t.title}
                        </p>
                        {t.assignedTo?.name && (
                          <p className="text-[10px] text-[var(--text-muted)]">→ {t.assignedTo.name}</p>
                        )}
                      </div>
                      {t.dueDate && (
                        <span className="text-[10px] text-[var(--text-muted)] shrink-0">
                          {new Date(t.dueDate).toLocaleDateString()}
                        </span>
                      )}
                      <button onClick={() => deleteTask(t._id)}
                        className="btn-ghost p-1 text-rose-400 hover:text-rose-300 shrink-0">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Notes ── */}
      {tab === 'notes' && (
        <div className="space-y-4">
          <form onSubmit={addNote} className="flex gap-2">
            <textarea value={newNote} onChange={e => setNewNote(e.target.value)}
              placeholder="Add a note..." className="input flex-1 resize-none text-sm" rows={2} />
            <button type="submit" disabled={saving || !newNote.trim()}
              className="btn-primary px-4 self-end flex items-center gap-1 !text-sm">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            </button>
          </form>

          {ws.notes.length === 0 && (
            <div className="card p-12 text-center">
              <FileText className="w-10 h-10 mx-auto mb-3 text-[var(--text-muted)] opacity-40" />
              <p className="text-sm text-[var(--text-secondary)]">No notes yet.</p>
            </div>
          )}

          <div className="space-y-3">
            {[...ws.notes].reverse().map(n => (
              <div key={n._id} className="card p-4 flex gap-3">
                <div className="flex-1">
                  <p className="text-sm text-[var(--text-primary)] whitespace-pre-wrap">{n.content}</p>
                  <p className="text-[10px] text-[var(--text-muted)] mt-2">
                    {n.createdBy?.name} · {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
                {n.createdBy?._id === currentUser._id && (
                  <button onClick={() => deleteNote(n._id)}
                    className="btn-ghost p-1 text-rose-400 hover:text-rose-300 self-start">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Resources ── */}
      {tab === 'resources' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-semibold text-[var(--text-primary)]">Resources</h2>
            <button onClick={() => setNewResource({ title: '', url: '', type: 'link' })}
              className="btn-secondary !py-1.5 !px-3 !text-xs flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Add Resource
            </button>
          </div>

          {newResource && (
            <form onSubmit={addResource} className="card p-4 space-y-3">
              <input value={newResource.title} onChange={e => setNewResource(p => ({ ...p, title: e.target.value }))}
                placeholder="Title" className="input py-2 text-sm" required />
              <input value={newResource.url} onChange={e => setNewResource(p => ({ ...p, url: e.target.value }))}
                placeholder="URL" className="input py-2 text-sm" type="url" />
              <select value={newResource.type} onChange={e => setNewResource(p => ({ ...p, type: e.target.value }))}
                className="select py-2 text-sm">
                {['link','video','article','file'].map(t => <option key={t}>{t}</option>)}
              </select>
              <div className="flex gap-2">
                <button type="submit" disabled={saving} className="btn-primary !py-1.5 !text-xs flex items-center gap-1">
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} Save
                </button>
                <button type="button" onClick={() => setNewResource(null)} className="btn-secondary !py-1.5 !text-xs">Cancel</button>
              </div>
            </form>
          )}

          {ws.resources.length === 0 && !newResource && (
            <div className="card p-12 text-center">
              <Link2 className="w-10 h-10 mx-auto mb-3 text-[var(--text-muted)] opacity-40" />
              <p className="text-sm text-[var(--text-secondary)]">No resources yet.</p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ws.resources.map(r => (
              <a key={r._id} href={r.url} target="_blank" rel="noreferrer"
                className="card-hover p-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center shrink-0">
                  <Link2 className="w-4 h-4 text-brand-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)] truncate">{r.title}</p>
                  <p className="text-[10px] text-[var(--text-muted)]">{r.type} · {r.addedBy?.name}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
