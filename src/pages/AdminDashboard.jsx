import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useStore } from '../store';
import { Loader2, Users, Repeat, ShieldAlert, Trash2 } from 'lucide-react';

export default function AdminDashboard() {
  const { currentUser } = useStore();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalUsers: 0, totalSkills: 0 });

  useEffect(() => {
    fetchAdminData();
  }, [currentUser]);

  const fetchAdminData = async () => {
    try {
      const res = await axios.get('http://localhost:5000/users');
      const allUsers = res.data;
      setUsers(allUsers);
      
      const skillCount = allUsers.reduce((acc, user) => acc + user.offeredSkills.length, 0);
      setStats({ totalUsers: allUsers.length, totalSkills: skillCount });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to permanently delete this user? This cannot be undone.')) {
      try {
        await axios.delete(`http://localhost:5000/users/${id}`);
        fetchAdminData();
      } catch(err) {
        alert('Failed to delete user.');
      }
    }
  };

  if (loading) {
    return <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-yellow-500" /></div>;
  }

  return (
    <div className="animate-in fade-in duration-500 space-y-8">
      <div className="flex justify-between items-center bg-[var(--card-bg)] border border-[var(--card-border)] p-6 rounded-2xl shadow-lg relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-yellow-400 to-yellow-600"></div>
        <div>
          <h2 className="text-3xl font-extrabold text-[var(--text-primary)] flex items-center">
            <ShieldAlert className="w-8 h-8 mr-3 text-yellow-500" />
            System Administration
          </h2>
          <p className="text-[var(--text-secondary)] mt-2">Manage users, oversee categories, and control the Skill Exchange Platform platform.</p>
        </div>
        <div className="flex space-x-4">
          <div className="text-center p-4 bg-[var(--hover-bg)] rounded-xl border border-[var(--card-border)]">
            <p className="text-3xl font-bold text-yellow-500">{stats.totalUsers}</p>
            <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wider mt-1">Total Users</p>
          </div>
          <div className="text-center p-4 bg-[var(--hover-bg)] rounded-xl border border-[var(--card-border)]">
            <p className="text-3xl font-bold text-yellow-500">{stats.totalSkills}</p>
            <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wider mt-1">Active Skills</p>
          </div>
        </div>
      </div>

      <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-[var(--card-border)] bg-[var(--hover-bg)]/50">
          <h3 className="font-bold text-lg text-[var(--text-primary)] flex items-center">
            <Users className="w-5 h-5 mr-2 text-slate-400" /> User Directory
          </h3>
        </div>
        <div className="divide-y divide-[var(--card-border)]">
          {users.map(user => (
            <div key={user._id} className="p-6 flex items-center justify-between hover:bg-[var(--hover-bg)]/50 transition-colors">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center font-bold text-white shadow-inner">
                  {user.name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-bold text-[var(--text-primary)] flex items-center">
                    {user.name} 
                    {user.role === 'admin' && <span className="ml-3 bg-yellow-500/20 text-yellow-500 text-[10px] uppercase px-2 py-0.5 rounded-full border border-yellow-500/30">Admin</span>}
                  </h4>
                  <p className="text-sm text-[var(--text-secondary)]">{user.email}</p>
                </div>
              </div>
              <div className="flex items-center space-x-6">
                <div className="text-right hidden md:block">
                  <p className="text-xs font-bold text-[var(--text-secondary)] uppercase">Offers</p>
                  <p className="text-sm text-[var(--text-primary)]">{user.offeredSkills.map(s => s.name).join(', ') || 'None'}</p>
                </div>
                {user.role !== 'admin' && (
                  <button onClick={() => handleDeleteUser(user._id)} className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
