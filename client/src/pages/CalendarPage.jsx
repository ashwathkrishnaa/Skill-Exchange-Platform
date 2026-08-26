import React, { useEffect, useState } from 'react';
import { useStore, api } from '../store';
import {
  ChevronRight, Plus, X, Loader2, Calendar, Clock,
  Video, MapPin, CheckCircle, XCircle, RefreshCw, Zap,
  ChevronLeft, ChevronDown,
} from 'lucide-react';

const STATUS_STYLES = {
  Confirmed:              'badge-brand',
  Pending:                'badge-amber',
  Completed:              'badge-green',
  Cancelled:              'badge-red',
  'In Progress':          'badge-cyan',
  'Reschedule Requested': 'badge-violet',
};

function SessionModal({ session, onClose, onUpdate }) {
  const { currentUser } = useStore();
  const [loading, setLoading] = useState(false);
  const [rescheduleForm, setRescheduleForm] = useState(null);

  const action = async (type) => {
    setLoading(true);
    try {
      if (type === 'complete') await api.patch(`/sessions/${session._id}`, { status: 'Completed' });
      if (type === 'cancel')   await api.post(`/sessions/${session._id}/cancel`);
      onUpdate(); onClose();
    } catch (err) { alert(err.response?.data?.error || 'Action failed'); }
    finally { setLoading(false); }
  };

  const submitReschedule = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post(`/sessions/${session._id}/reschedule`, rescheduleForm);
      onUpdate(); onClose();
    } catch (err) { alert(err.response?.data?.error || 'Reschedule failed'); }
    finally { setLoading(false); }
  };

  const acceptReschedule = async () => {
    setLoading(true);
    try {
      await api.post(`/sessions/${session._id}/reschedule/accept`);
      onUpdate(); onClose();
    } catch (err) { alert(err.response?.data?.error || 'Failed'); }
    finally { setLoading(false); }
  };

  const partner = session.teacherId?._id === currentUser._id
    ? session.learnerId : session.teacherId;

  const canReschedule = ['Confirmed','Pending'].includes(session.status);
  const isRescheduleProposer = session.rescheduleProposedBy === currentUser._id;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="card w-full max-w-md p-6 space-y-4 animate-fade-in-up max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="font-bold text-lg text-[var(--text-primary)]">{session.title}</h2>
            <p className="text-sm text-[var(--text-muted)]">{session.skill}</p>
          </div>
          <button onClick={onClose} className="btn-ghost p-1"><X className="w-4 h-4" /></button>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <Calendar className="w-4 h-4 text-brand-400" />
            {new Date(session.date).toDateString()}
          </div>
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <Clock className="w-4 h-4 text-cyan-400" />
            {session.startTime} – {session.endTime} ({session.duration} min)
          </div>
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            {session.meetingMode === 'Online'
              ? <Video className="w-4 h-4 text-violet-400" />
              : <MapPin className="w-4 h-4 text-emerald-400" />}
            {session.meetingMode}
            {session.meetingLink && (
              <a href={session.meetingLink} target="_blank" rel="noreferrer"
                className="text-brand-400 hover:underline ml-1 truncate max-w-[180px]">
                Join Link
              </a>
            )}
          </div>
          {partner && (
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-brand-500 to-violet-500 flex items-center justify-center text-white text-[10px] font-bold">
                {partner.name?.charAt(0)}
              </div>
              {partner.name}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className={`badge ${STATUS_STYLES[session.status] || 'badge-brand'}`}>{session.status}</span>
        </div>

        {session.objective && (
          <p className="text-xs text-[var(--text-secondary)] bg-[var(--hover-bg)] p-3 rounded-xl">{session.objective}</p>
        )}

        {session.status === 'Reschedule Requested' && !isRescheduleProposer && (
          <div className="bg-violet-500/10 border border-violet-500/20 rounded-xl p-3 space-y-2">
            <p className="text-xs font-semibold text-violet-400">Reschedule proposed:</p>
            <p className="text-xs text-[var(--text-secondary)]">
              {new Date(session.rescheduleDate).toDateString()} at {session.rescheduleStartTime}–{session.rescheduleEndTime}
            </p>
            <button onClick={acceptReschedule} disabled={loading}
              className="btn-primary w-full !py-1.5 !text-xs flex items-center justify-center gap-1">
              <CheckCircle className="w-3.5 h-3.5" /> Accept Reschedule
            </button>
          </div>
        )}

        {canReschedule && !rescheduleForm && (
          <button onClick={() => setRescheduleForm({ date: '', startTime: '', endTime: '' })}
            className="btn-secondary w-full !py-1.5 !text-xs flex items-center justify-center gap-1">
            <RefreshCw className="w-3.5 h-3.5" /> Propose Reschedule
          </button>
        )}

        {rescheduleForm && (
          <form onSubmit={submitReschedule} className="space-y-2 bg-[var(--hover-bg)] p-3 rounded-xl">
            <p className="text-xs font-semibold text-[var(--text-muted)]">New time</p>
            <input type="date" required value={rescheduleForm.date}
              onChange={e => setRescheduleForm(p => ({ ...p, date: e.target.value }))}
              className="input py-2 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <input type="time" required value={rescheduleForm.startTime}
                onChange={e => setRescheduleForm(p => ({ ...p, startTime: e.target.value }))}
                className="input py-2 text-sm" />
              <input type="time" required value={rescheduleForm.endTime}
                onChange={e => setRescheduleForm(p => ({ ...p, endTime: e.target.value }))}
                className="input py-2 text-sm" />
            </div>
            <div className="flex gap-2">
              <button type="submit" disabled={loading}
                className="btn-primary flex-1 !py-1.5 !text-xs flex items-center justify-center gap-1">
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                Send Proposal
              </button>
              <button type="button" onClick={() => setRescheduleForm(null)}
                className="btn-secondary !py-1.5 !px-3 !text-xs">Cancel</button>
            </div>
          </form>
        )}

        {['Confirmed','Pending'].includes(session.status) && (
          <div className="flex gap-2 pt-2">
            <button onClick={() => action('complete')} disabled={loading}
              className="btn-primary flex-1 flex items-center justify-center gap-2 text-sm py-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
              Complete
            </button>
            <button onClick={() => action('cancel')} disabled={loading}
              className="btn-secondary flex-1 flex items-center justify-center gap-2 text-sm py-2 text-rose-400 border-rose-500/30 hover:bg-rose-500/10">
              <XCircle className="w-4 h-4" /> Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function NewSessionModal({ exchanges, onClose, onCreated }) {
  const { currentUser } = useStore();
  const [form, setForm] = useState({
    exchangeId: '', skill: '', title: '', objective: '',
    date: '', startTime: '10:00', endTime: '11:00',
    duration: 60, meetingMode: 'Online', meetingLink: '',
    role: 'teacher', // 'teacher' | 'learner'
  });
  const [loading, setLoading] = useState(false);
  const [slots, setSlots]     = useState([]);

  const selectedExchange = exchanges.find(e => e._id === form.exchangeId);

  useEffect(() => {
    if (!selectedExchange) return;
    const partnerId = selectedExchange.senderId?._id === currentUser._id
      ? selectedExchange.receiverId?._id
      : selectedExchange.senderId?._id;
    if (!partnerId) return;
    api.get(`/sessions/suggest-slots?userBId=${partnerId}&duration=${form.duration}`)
      .then(r => setSlots(r.data)).catch(() => {});
  }, [form.exchangeId, form.duration]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.exchangeId || !form.date) return;
    setLoading(true);
    try {
      const partner = selectedExchange.senderId?._id === currentUser._id
        ? selectedExchange.receiverId : selectedExchange.senderId;
      // If user is learner, pass their own id as learnerId so server assigns partner as teacher
      const learnerId = form.role === 'teacher' ? partner._id : currentUser._id;
      await api.post('/sessions', { ...form, learnerId });
      onCreated(); onClose();
    } catch (err) { alert(err.response?.data?.error || 'Failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="card w-full max-w-lg p-6 space-y-4 animate-fade-in-up max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center">
          <h2 className="font-bold text-lg text-[var(--text-primary)]">Schedule Session</h2>
          <button onClick={onClose} className="btn-ghost p-1"><X className="w-4 h-4" /></button>
        </div>

        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Exchange</label>
            <select value={form.exchangeId}
              onChange={e => setForm(p => ({ ...p, exchangeId: e.target.value }))}
              className="select" required>
              <option value="">Select exchange...</option>
              {exchanges.map(ex => {
                const partner = ex.senderId?._id === currentUser._id ? ex.receiverId : ex.senderId;
                return <option key={ex._id} value={ex._id}>{partner?.name || 'Unknown'}</option>;
              })}
            </select>
          </div>

          {slots.length > 0 && (
            <div className="bg-brand-500/5 border border-brand-500/20 rounded-xl p-3">
              <p className="text-xs font-semibold text-brand-400 mb-2 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5" /> Suggested common slots
              </p>
              <div className="flex flex-wrap gap-2">
                {slots.map((s, i) => (
                  <button key={i} type="button"
                    onClick={() => setForm(p => ({ ...p, startTime: s.start, endTime: s.end }))}
                    className="text-xs px-2.5 py-1 rounded-lg bg-brand-500/15 text-brand-300 hover:bg-brand-500/30 transition-colors">
                    {s.day} {s.start}–{s.end}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Your Role</label>
            <div className="flex gap-2">
              {['teacher','learner'].map(r => (
                <button key={r} type="button"
                  onClick={() => setForm(p => ({ ...p, role: r }))}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold capitalize transition-all ${
                    form.role === r ? 'bg-brand-500 text-white' : 'btn-secondary'
                  }`}>{r}</button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Skill</label>
              <input value={form.skill} onChange={e => setForm(p => ({ ...p, skill: e.target.value }))}
                className="input py-2 text-sm" placeholder="e.g. React" required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Title</label>
              <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                className="input py-2 text-sm" placeholder="Session title" required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Date</label>
              <input type="date" value={form.date}
                onChange={e => setForm(p => ({ ...p, date: e.target.value }))}
                className="input py-2 text-sm" required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Duration (min)</label>
              <select value={form.duration}
                onChange={e => setForm(p => ({ ...p, duration: Number(e.target.value) }))}
                className="select py-2 text-sm">
                {[15,30,45,60,90].map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Start</label>
              <input type="time" value={form.startTime}
                onChange={e => setForm(p => ({ ...p, startTime: e.target.value }))}
                className="input py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">End</label>
              <input type="time" value={form.endTime}
                onChange={e => setForm(p => ({ ...p, endTime: e.target.value }))}
                className="input py-2 text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Mode</label>
              <select value={form.meetingMode}
                onChange={e => setForm(p => ({ ...p, meetingMode: e.target.value }))}
                className="select py-2 text-sm">
                {['Online','In-person','Either'].map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Meeting Link</label>
              <input value={form.meetingLink}
                onChange={e => setForm(p => ({ ...p, meetingLink: e.target.value }))}
                className="input py-2 text-sm" placeholder="https://..." />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Objective</label>
            <textarea value={form.objective}
              onChange={e => setForm(p => ({ ...p, objective: e.target.value }))}
              className="input resize-none text-sm" rows={2} placeholder="What will be learned?" />
          </div>

          <button type="submit" disabled={loading}
            className="btn-primary w-full py-2.5 flex items-center justify-center gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Calendar className="w-4 h-4" />}
            Schedule Session
          </button>
        </form>
      </div>
    </div>
  );
}

export default function CalendarPage() {
  const { currentUser, sessions, fetchSessions } = useStore();
  const [exchanges, setExchanges] = useState([]);
  const [selected, setSelected]   = useState(null);
  const [showNew, setShowNew]     = useState(false);
  const [view, setView]           = useState('upcoming');

  useEffect(() => {
    fetchSessions();
    // JWT sent automatically — no userId in query
    api.get('/dashboard')
      .then(r => setExchanges([
        ...r.data.incoming.filter(e => e.status === 'Accepted'),
        ...r.data.outgoing.filter(e => e.status === 'Accepted'),
      ])).catch(() => {});
  }, []);

  const now = new Date();
  const filtered = sessions.filter(s => {
    const d = new Date(s.date);
    if (view === 'upcoming')  return d >= now && s.status !== 'Cancelled';
    if (view === 'completed') return s.status === 'Completed';
    if (view === 'cancelled') return s.status === 'Cancelled';
    return true;
  });

  return (
    <div className="page">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="section-title">Calendar</h1>
          <p className="section-subtitle">{sessions.length} total sessions</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {['upcoming','completed','cancelled','all'].map(v => (
            <button key={v} onClick={() => setView(v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                view === v ? 'bg-brand-500 text-white shadow-glow-sm' : 'btn-secondary'
              }`}>
              {v}
            </button>
          ))}
          <button onClick={() => setShowNew(true)} className="btn-primary flex items-center gap-2 text-sm py-2">
            <Plus className="w-4 h-4" /> Schedule
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card p-16 text-center">
          <Calendar className="w-12 h-12 mx-auto mb-4 text-[var(--text-muted)] opacity-40" />
          <p className="text-[var(--text-secondary)]">No sessions found.</p>
          <button onClick={() => setShowNew(true)} className="btn-primary mt-4 mx-auto flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" /> Schedule your first session
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(s => {
            const partner = s.teacherId?._id === currentUser._id ? s.learnerId : s.teacherId;
            return (
              <div key={s._id}
                onClick={() => setSelected(s)}
                className="card-hover p-4 flex items-center gap-4 cursor-pointer">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500/20 to-violet-500/20 border border-brand-500/20 flex flex-col items-center justify-center text-center flex-shrink-0">
                  <span className="text-[10px] font-bold text-brand-400 uppercase">
                    {new Date(s.date).toLocaleString('default', { month: 'short' })}
                  </span>
                  <span className="text-lg font-bold text-[var(--text-primary)] leading-none">
                    {new Date(s.date).getDate()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-[var(--text-primary)] truncate">{s.title}</h3>
                    <span className={`badge ${STATUS_STYLES[s.status] || 'badge-brand'}`}>{s.status}</span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    {s.startTime} – {s.endTime} · {s.duration}min · {s.meetingMode}
                    {partner?.name && ` · with ${partner.name}`}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)] flex-shrink-0" />
              </div>
            );
          })}
        </div>
      )}

      {selected && (
        <SessionModal
          session={selected}
          onClose={() => setSelected(null)}
          onUpdate={() => { fetchSessions(); setSelected(null); }}
        />
      )}
      {showNew && (
        <NewSessionModal
          exchanges={exchanges}
          onClose={() => setShowNew(false)}
          onCreated={fetchSessions}
        />
      )}
    </div>
  );
}
