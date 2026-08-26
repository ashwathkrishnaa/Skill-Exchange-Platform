import React, { useState } from 'react';
import { useStore, api } from '../store';
import { Save, Plus, X, Loader2, Clock, Globe, Star, Zap, BookOpen, Award } from 'lucide-react';
const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const LEVELS = ['Beginner','Intermediate','Advanced','Expert'];
const STYLES = ['Project-based','Theory-first','Hands-on','Discussion','Visual'];
const DURATIONS = [15,30,45,60,90];
const MODES = ['Online','In-person','Either'];

function SkillBlock({ title, type, skills, onChange, accentClass }) {
  const add = () => onChange([...skills, { name: '', category: 'Programming', level: 'Beginner', description: '', yearsExp: 0 }]);
  const remove = (i) => onChange(skills.filter((_, idx) => idx !== i));
  const update = (i, field, val) => {
    const next = [...skills];
    next[i] = { ...next[i], [field]: val };
    onChange(next);
  };

  return (
    <div className="card p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className={`font-bold text-base ${accentClass}`}>{title}</h3>
        <button onClick={add} className="btn-secondary !py-1.5 !px-3 !text-xs flex items-center gap-1">
          <Plus className="w-3 h-3" /> Add
        </button>
      </div>
      {skills.length === 0 && <p className="text-sm text-[var(--text-muted)]">No skills added yet.</p>}
      <div className="space-y-3">
        {skills.map((skill, i) => (
          <div key={i} className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center bg-[var(--hover-bg)] p-3 rounded-xl border border-[var(--card-border)]">
            <input
              value={skill.name}
              onChange={e => update(i, 'name', e.target.value)}
              placeholder="Skill name"
              className="input py-2 text-sm sm:col-span-1"
            />
            <select value={skill.level} onChange={e => update(i, 'level', e.target.value)} className="select py-2 text-sm">
              {LEVELS.map(l => <option key={l}>{l}</option>)}
            </select>
            <select value={skill.category} onChange={e => update(i, 'category', e.target.value)} className="select py-2 text-sm">
              {['Programming','Design','Business','Art','Science','Engineering','Tech','Other'].map(c => <option key={c}>{c}</option>)}
            </select>
            <button onClick={() => remove(i)} className="btn-ghost p-2 text-rose-400 hover:text-rose-300 justify-self-end">
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function AvailabilityGrid({ availability, onChange }) {
  const toggle = (day, start, end) => {
    const exists = availability.find(a => a.day === day && a.startTime === start);
    if (exists) onChange(availability.filter(a => !(a.day === day && a.startTime === start)));
    else onChange([...availability, { day, startTime: start, endTime: end }]);
  };

  const slots = [
    { label: 'Morning', start: '08:00', end: '12:00' },
    { label: 'Afternoon', start: '12:00', end: '17:00' },
    { label: 'Evening', start: '17:00', end: '21:00' },
  ];

  return (
    <div className="card p-6">
      <h3 className="font-bold text-base text-[var(--text-primary)] mb-4 flex items-center gap-2">
        <Clock className="w-4 h-4 text-cyan-400" /> Weekly Availability
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr>
              <th className="text-left py-2 pr-4 text-[var(--text-muted)] font-semibold w-24">Day</th>
              {slots.map(s => (
                <th key={s.label} className="text-center py-2 px-2 text-[var(--text-muted)] font-semibold">{s.label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--card-border)]">
            {DAYS.map(day => (
              <tr key={day}>
                <td className="py-2 pr-4 font-medium text-[var(--text-secondary)]">{day.slice(0,3)}</td>
                {slots.map(s => {
                  const active = availability.some(a => a.day === day && a.startTime === s.start);
                  return (
                    <td key={s.label} className="py-2 px-2 text-center">
                      <button
                        onClick={() => toggle(day, s.start, s.end)}
                        className={`w-full py-1.5 rounded-lg text-xs font-semibold transition-all ${
                          active
                            ? 'bg-brand-500 text-white shadow-glow-sm'
                            : 'bg-[var(--hover-bg)] text-[var(--text-muted)] hover:bg-brand-500/20 hover:text-brand-400'
                        }`}
                      >
                        {active ? '✓' : '+'}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ReputationDisplay({ reputation }) {
  if (!reputation || reputation.reviewCount === 0) return (
    <div className="card p-6">
      <h3 className="font-bold text-base text-[var(--text-primary)] mb-2 flex items-center gap-2">
        <Star className="w-4 h-4 text-amber-400" /> Reputation
      </h3>
      <p className="text-sm text-[var(--text-muted)]">No reviews yet. Complete sessions to build your reputation.</p>
    </div>
  );

  const dims = [
    { key: 'teaching', label: 'Teaching' },
    { key: 'communication', label: 'Communication' },
    { key: 'reliability', label: 'Reliability' },
    { key: 'knowledge', label: 'Knowledge' },
    { key: 'collaboration', label: 'Collaboration' },
  ];

  return (
    <div className="card p-6">
      <h3 className="font-bold text-base text-[var(--text-primary)] mb-4 flex items-center gap-2">
        <Star className="w-4 h-4 text-amber-400" /> Reputation · {reputation.reviewCount} reviews
      </h3>
      <div className="space-y-3">
        {dims.map(d => (
          <div key={d.key} className="flex items-center gap-3">
            <span className="text-xs text-[var(--text-secondary)] w-28">{d.label}</span>
            <div className="flex-1 h-1.5 bg-[var(--hover-bg)] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-brand-500 to-violet-500 rounded-full transition-all"
                style={{ width: `${(reputation[d.key] / 5) * 100}%` }}
              />
            </div>
            <span className="text-xs font-bold text-[var(--text-primary)] w-8 text-right">
              {reputation[d.key]?.toFixed(1)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Profile() {
  const { currentUser, setCurrentUser } = useStore();
  const [form, setForm] = useState({
    bio:            currentUser.bio || '',
    offeredSkills:  currentUser.offeredSkills || [],
    desiredSkills:  currentUser.desiredSkills || [],
    learningStyle:  currentUser.learningStyle || 'Hands-on',
    sessionDuration:currentUser.sessionDuration || 60,
    meetingMode:    currentUser.meetingMode || 'Either',
    timezone:       currentUser.timezone || 'UTC',
    availability:   currentUser.availability || [],
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const { data } = await api.patch(`/users/${currentUser._id}`, form);
      // Pass existing token — omitting it would log the user out
      setCurrentUser(data, localStorage.getItem('token'));
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch { alert('Failed to save profile'); }
    finally { setSaving(false); }
  };

  return (
    <div className="page max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">Your Profile</h1>
          <p className="section-subtitle">Manage your skills, availability, and learning preferences</p>
        </div>
        <button onClick={save} disabled={saving} className="btn-primary flex items-center gap-2">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saved ? '✓ Saved!' : saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>

      {/* Identity */}
      <div className="card p-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center text-white text-2xl font-bold shadow-glow-brand">
          {currentUser.name.charAt(0)}
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-bold text-[var(--text-primary)]">{currentUser.name}</h2>
          <p className="text-sm text-[var(--text-muted)]">{currentUser.email}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="badge-brand">
              <Zap className="w-3 h-3 mr-1" />{currentUser.timeCredits?.toFixed(1) ?? 0} credits
            </span>
            {currentUser.badges?.map(b => (
              <span key={b} className="badge-violet">{b}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Bio */}
      <div className="card p-6">
        <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">Bio</label>
        <textarea
          value={form.bio}
          onChange={e => setForm(p => ({ ...p, bio: e.target.value }))}
          rows={3}
          placeholder="Tell others what makes you a great swap partner..."
          className="input resize-none"
        />
      </div>

      {/* Learning Preferences */}
      <div className="card p-6">
        <h3 className="font-bold text-base text-[var(--text-primary)] mb-4 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-brand-400" /> Learning Preferences
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">Learning Style</label>
            <select value={form.learningStyle} onChange={e => setForm(p => ({ ...p, learningStyle: e.target.value }))} className="select">
              {STYLES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">Session Duration</label>
            <select value={form.sessionDuration} onChange={e => setForm(p => ({ ...p, sessionDuration: Number(e.target.value) }))} className="select">
              {DURATIONS.map(d => <option key={d} value={d}>{d} min</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">Meeting Mode</label>
            <select value={form.meetingMode} onChange={e => setForm(p => ({ ...p, meetingMode: e.target.value }))} className="select">
              {MODES.map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5 flex items-center gap-1">
              <Globe className="w-3 h-3" /> Timezone
            </label>
            <input
              value={form.timezone}
              onChange={e => setForm(p => ({ ...p, timezone: e.target.value }))}
              placeholder="e.g. Asia/Kolkata"
              className="input"
            />
          </div>
        </div>
      </div>

      {/* Skills */}
      <SkillBlock
        title="Skills I Can Teach"
        type="offered"
        skills={form.offeredSkills}
        onChange={v => setForm(p => ({ ...p, offeredSkills: v }))}
        accentClass="text-brand-400"
      />
      <SkillBlock
        title="Skills I Want to Learn"
        type="desired"
        skills={form.desiredSkills}
        onChange={v => setForm(p => ({ ...p, desiredSkills: v }))}
        accentClass="text-cyan-400"
      />

      {/* Availability */}
      <AvailabilityGrid
        availability={form.availability}
        onChange={v => setForm(p => ({ ...p, availability: v }))}
      />

      {/* Reputation */}
      <ReputationDisplay reputation={currentUser.reputation} />
    </div>
  );
}
