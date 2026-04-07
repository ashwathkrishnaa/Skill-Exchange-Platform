import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useStore } from '../store';
import { Loader2, Zap, Palette, Briefcase, ChevronRight, Search, CheckCircle2 } from 'lucide-react';

export default function Discovery() {
  const { currentUser } = useStore();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sentRequests, setSentRequests] = useState({});

  useEffect(() => {
    if (currentUser) fetchUsers();
  }, [currentUser]);

  const fetchUsers = async () => {
    try {
      // Fetch all users to populate the discovery page heavily
      const res = await axios.get(`http://localhost:5000/users`);
      // Filter out admins and the current user
      const discoverable = res.data.filter(u => u._id !== currentUser._id && u.role !== 'admin');
      setUsers(discoverable);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleProposeSwap = async (receiverId) => {
    try {
      setSentRequests(prev => ({ ...prev, [receiverId]: 'loading' }));
      await axios.post('http://localhost:5000/request', {
        senderId: currentUser._id,
        receiverId,
        message: 'Hi! I found you on the Discovery page and would love to swap skills!'
      });
      setSentRequests(prev => ({ ...prev, [receiverId]: 'sent' }));
    } catch (err) {
      if (err.response && err.response.status === 400) {
        setSentRequests(prev => ({ ...prev, [receiverId]: 'sent' })); // Already sent
      } else {
        alert('Failed to send request');
        setSentRequests(prev => ({ ...prev, [receiverId]: null }));
      }
    }
  };

  if (loading) {
    return <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-brand-500" /></div>;
  }

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) || 
    u.offeredSkills.some(s => s.name.toLowerCase().includes(search.toLowerCase()))
  );

  const getCategoryTheme = (category) => {
    const cat = category?.toLowerCase() || '';
    if (cat.includes('program') || cat.includes('tech')) return 'theme-tech';
    if (cat.includes('design') || cat.includes('art')) return 'theme-design';
    if (cat.includes('business') || cat.includes('market')) return 'theme-business';
    return '';
  };

  const getCategoryIcon = (category) => {
    const cat = category?.toLowerCase() || '';
    if (cat.includes('program') || cat.includes('tech')) return <Zap className="w-5 h-5" />;
    if (cat.includes('design') || cat.includes('art')) return <Palette className="w-5 h-5" />;
    if (cat.includes('business') || cat.includes('market')) return <Briefcase className="w-5 h-5" />;
    return <Zap className="w-5 h-5" />;
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">Discover Members</h2>
          <p className="text-[var(--text-secondary)] mt-1 text-sm md:text-base">Connect with {users.length} active platform members and instantly request skill swaps.</p>
        </div>
        <div className="relative">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search matching skills or names..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full md:w-72 pl-10 pr-4 py-2 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-full focus:ring-2 focus:ring-brand-500 outline-none text-[var(--text-primary)] shadow-sm"
          />
        </div>
      </div>

      {filteredUsers.length === 0 ? (
        <div className="text-center p-12 bg-[var(--card-bg)] rounded-2xl border border-[var(--card-border)] shadow-sm">
          <p className="text-[var(--text-secondary)]">No members found matching your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers.map(user => {
            const mainSkill = user.offeredSkills[0] || {};
            const themeClass = getCategoryTheme(mainSkill.category);

            return (
              <div key={user._id} className={`card overflow-hidden hover:shadow-xl transition-all duration-300 group flex flex-col ${themeClass}`}>
                <div className="h-2 bg-brand-500 w-full"></div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 rounded-xl bg-brand-100 dark:bg-brand-900/40 border border-brand-200 dark:border-brand-800 flex items-center justify-center text-brand-600 dark:text-brand-400 font-bold text-xl shadow-inner">
                      {user.name.charAt(0)}
                    </div>
                    <div className="bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 p-2 rounded-lg border border-brand-100 dark:border-brand-800/50">
                      {getCategoryIcon(mainSkill.category)}
                    </div>
                  </div>
                  
                  <h3 className="text-xl font-bold text-[var(--text-primary)] group-hover:text-brand-500 transition-colors mb-1">{user.name}</h3>
                  <p className="text-sm text-[var(--text-secondary)] line-clamp-2 mb-4 flex-1">"{user.bio || 'Eager to exchange skills on the platform.'}"</p>
                  
                  <div className="space-y-3 mt-auto">
                    <div>
                      <p className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1">Expertise offered</p>
                      <div className="flex flex-wrap gap-2">
                        {user.offeredSkills.map((skill, idx) => (
                          <span key={idx} className="text-xs font-semibold px-2.5 py-1 bg-[var(--hover-bg)] text-[var(--text-primary)] rounded-md border border-[var(--card-border)]">
                            {skill.name}
                          </span>
                        ))}
                        {user.offeredSkills.length === 0 && <span className="text-xs text-slate-400 italic">None listed</span>}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1">Looking to learn</p>
                      <p className="text-sm font-medium text-[var(--text-primary)]">
                        {user.desiredSkills.map(s => s.name).join(', ') || 'Open to anything!'}
                      </p>
                    </div>
                  </div>

                  {sentRequests[user._id] === 'sent' ? (
                    <div className="mt-5 w-full btn-secondary bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-800 hover:bg-emerald-50 flex items-center justify-center py-2.5 !cursor-default">
                      <CheckCircle2 className="w-5 h-5 mr-2" /> Request Sent!
                    </div>
                  ) : (
                    <button 
                      className="mt-5 w-full btn-primary py-2.5 flex items-center justify-center font-bold relative overflow-hidden group/btn"
                      onClick={() => handleProposeSwap(user._id)}
                      disabled={sentRequests[user._id] === 'loading'}
                    >
                      {sentRequests[user._id] === 'loading' ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <>
                          <span className="relative z-10 transition-transform group-hover/btn:-translate-x-2">Request Swap</span>
                          <ChevronRight className="w-5 h-5 opacity-0 absolute right-1/4 group-hover/btn:opacity-100 group-hover/btn:translate-x-4 transition-all z-10" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
