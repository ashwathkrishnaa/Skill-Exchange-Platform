import React, { useState } from 'react';
import axios from 'axios';
import { useStore } from '../store';
import { Save, User as UserIcon, Plus, X, Loader2 } from 'lucide-react';

export default function Profile() {
  const { currentUser, setCurrentUser } = useStore();
  const [formData, setFormData] = useState({
    bio: currentUser.bio || '',
    offeredSkills: currentUser.offeredSkills || [],
    desiredSkills: currentUser.desiredSkills || []
  });
  const [saving, setSaving] = useState(false);

  const handleUpdateBio = (val) => setFormData(p => ({ ...p, bio: val }));

  const addSkill = (type) => {
    setFormData(p => ({
      ...p,
      [type]: [...p[type], { name: 'New Skill', category: 'Programming', level: 'Beginner' }]
    }));
  };

  const updateSkill = (type, index, field, value) => {
    const updated = [...formData[type]];
    updated[index][field] = value;
    setFormData(p => ({ ...p, [type]: updated }));
  };

  const removeSkill = (type, index) => {
    const updated = formData[type].filter((_, i) => i !== index);
    setFormData(p => ({ ...p, [type]: updated }));
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      const res = await axios.patch(`http://localhost:5000/users/${currentUser._id}`, formData);
      setCurrentUser(res.data);
      alert('Profile successfully updated!');
    } catch (err) {
      alert('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const renderSkillBlock = (title, type, colorSchema) => (
    <div className="card p-6 mt-6 border-t-4" style={{ borderTopColor: colorSchema }}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-lg text-[var(--text-primary)]">{title}</h3>
        <button onClick={() => addSkill(type)} className="btn-secondary !py-1.5 !px-3 !text-xs hover:bg-[var(--hover-bg)] active:scale-95 transition-transform flex items-center">
          <Plus className="w-3 h-3 mr-1" /> Add
        </button>
      </div>
      {formData[type].length === 0 ? <p className="text-[var(--text-secondary)] text-sm">No skills added yet.</p> : null}
      <div className="space-y-3">
        {formData[type].map((skill, index) => (
          <div key={index} className="flex flex-col md:flex-row gap-3 items-center bg-[var(--hover-bg)]/50 p-3 rounded-xl border border-[var(--card-border)] relative group">
            <input 
              value={skill.name} 
              onChange={e => updateSkill(type, index, 'name', e.target.value)}
              className="flex-1 bg-[var(--bg-main)] border border-[var(--card-border)] text-sm rounded-lg py-2 px-3 text-[var(--text-primary)] focus:ring-2 focus:ring-brand-500 outline-none w-full"
              placeholder="Skill Name (e.g., Python)"
            />
            <select 
              value={skill.category} 
              onChange={e => updateSkill(type, index, 'category', e.target.value)}
              className="bg-[var(--bg-main)] border border-[var(--card-border)] text-sm rounded-lg py-2 px-3 text-[var(--text-primary)] outline-none min-w-[120px] w-full md:w-auto focus:ring-2 focus:ring-brand-500"
            >
              <option>Programming</option>
              <option>Design</option>
              <option>Business</option>
              <option>Art</option>
            </select>
            <select 
              value={skill.level} 
              onChange={e => updateSkill(type, index, 'level', e.target.value)}
              className="bg-[var(--bg-main)] border border-[var(--card-border)] text-sm rounded-lg py-2 px-3 text-[var(--text-primary)] outline-none min-w-[120px] w-full md:w-auto focus:ring-2 focus:ring-brand-500"
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Expert</option>
            </select>
            <button onClick={() => removeSkill(type, index)} className="p-2 text-slate-400 hover:text-rose-500 transition-colors w-full md:w-auto flex justify-center mt-2 md:mt-0 bg-[var(--bg-main)] md:bg-transparent rounded border md:border-none border-[var(--card-border)]">
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="animate-in fade-in duration-500 max-w-3xl mx-auto pb-20">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">Your Profile</h2>
          <p className="text-[var(--text-secondary)] mt-1">Manage what you teach and what you want to learn.</p>
        </div>
        <button onClick={saveProfile} disabled={saving} className="btn-primary hover:shadow-lg transition-all active:scale-95 group flex items-center">
          {saving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />}
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>

      <div className="card p-6 md:p-8">
        <div className="flex items-center space-x-6 mb-8">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-brand-500 to-brand-400 flex items-center justify-center text-3xl font-bold text-white shadow-lg">
            {currentUser.name.charAt(0)}
          </div>
          <div>
            <h3 className="text-2xl font-bold text-[var(--text-primary)]">{currentUser.name}</h3>
            <p className="text-[var(--text-secondary)]">{currentUser.email}</p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2">Short Bio</label>
          <textarea 
            value={formData.bio}
            onChange={e => handleUpdateBio(e.target.value)}
            rows={3}
            className="w-full bg-[var(--bg-main)] border border-[var(--card-border)] rounded-xl py-3 px-4 text-[var(--text-primary)] focus:ring-2 focus:ring-brand-500 outline-none transition-all resize-none shadow-inner"
            placeholder="Tell others what makes you an awesome swap partner!"
          />
        </div>
      </div>

      {renderSkillBlock("I offer these skills", 'offeredSkills', '#3b82f6')}
      {renderSkillBlock("I want to learn", 'desiredSkills', '#f59e0b')}
      
    </div>
  );
}
