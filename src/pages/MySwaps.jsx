import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useStore } from '../store';
import { Loader2, Check, X, Clock, GripVertical, Users, Zap, CheckCircle2 } from 'lucide-react';

export default function MySwaps() {
  const { currentUser } = useStore();
  const [matches, setMatches] = useState([]);
  const [requests, setRequests] = useState({ incoming: [], outgoing: [] });
  const [loading, setLoading] = useState(true);
  
  // Drag State Tracker
  const [dragInfo, setDragInfo] = useState({ id: null, type: null }); // type: 'user' or 'request'
  const [dragOverColumn, setDragOverColumn] = useState(null);

  useEffect(() => {
    if (currentUser) {
      fetchEverything();
    }
  }, [currentUser]);

  const fetchEverything = async () => {
    try {
      setLoading(true);
      const [boardRes, matchRes] = await Promise.all([
        axios.get(`http://localhost:5000/dashboard?userId=${currentUser._id}`),
        axios.get(`http://localhost:5000/matches?userId=${currentUser._id}`)
      ]);
      setRequests({ incoming: boardRes.data.incoming, outgoing: boardRes.data.outgoing });
      setMatches(matchRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateRequestStatus = async (id, status) => {
    try {
      // Optimistic
      setRequests(prev => ({
        ...prev,
        incoming: prev.incoming.map(r => r._id === id ? { ...r, status } : r)
      }));
      await axios.patch(`http://localhost:5000/request/${id}`, { status });
    } catch (err) {
      alert('Update failed');
      fetchEverything();
    }
  };

  const createNewSwap = async (receiverId) => {
    try {
      // Optimistically remove from matches
      setMatches(prev => prev.filter(m => m._id !== receiverId));
      await axios.post('http://localhost:5000/request', {
        senderId: currentUser._id,
        receiverId,
        message: 'Hi, I saw your profile and dragged you into my swap invites!'
      });
      fetchEverything(); // Re-sync to get the new outgoing request
    } catch (err) {
      alert('Failed to send swap proposal.');
      fetchEverything();
    }
  };

  const cancelSwapRequest = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/request/${id}`);
      fetchEverything();
    } catch (err) {
      alert('Failed to delete request.');
    }
  };

  // --- Drag Operations ---
  const handleDragStart = (e, id, type) => {
    // Crucial for Firefox & Safari: you MUST set data to trigger the drag event actively.
    e.dataTransfer.setData('text/plain', JSON.stringify({ id, type }));
    e.dataTransfer.effectAllowed = 'move';
    
    // Slight visual indication during drag
    setTimeout(() => { 
      if (e.target && e.target.style) {
        e.target.style.opacity = '0.4'; 
      }
    }, 0);
  };

  const handleDragEnd = (e) => {
    if (e.target && e.target.style) {
      e.target.style.opacity = '1';
    }
    setDragOverColumn(null);
  };

  const handleDragOver = (e, column) => {
    e.preventDefault(); // MANDATORY: Required to allow drops
    e.stopPropagation();
    if (dragOverColumn !== column) setDragOverColumn(column);
  };

  const handleDragEnter = (e, column) => {
    e.preventDefault();
  };

  const handleDrop = (e, targetColumn) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverColumn(null);

    try {
      const dataStr = e.dataTransfer.getData('text/plain');
      if (!dataStr) return;
      
      const { id, type } = JSON.parse(dataStr);

      if (type === 'user' && targetColumn === 'Proposed') {
        createNewSwap(id);
      } else if (type === 'request') {
        const req = requests.incoming.find(r => r._id === id);
        if (req && req.status !== targetColumn && (targetColumn === 'Accepted' || targetColumn === 'Declined')) {
          updateRequestStatus(id, targetColumn);
        }
      }
    } catch (err) {
      console.error('Drag parser error:', err);
    }
  };

  if (loading) {
    return <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-brand-500" /></div>;
  }

  // --- Render Helpers ---
  const MatchCard = ({ user }) => (
    <div 
      draggable
      onDragStart={(e) => handleDragStart(e, user._id, 'user')}
      onDragEnd={handleDragEnd}
      className={`card p-4 cursor-grab active:cursor-grabbing border-l-4 border-l-blue-400 hover:shadow-lg dark:bg-slate-800/80 mb-4 group`}
    >
      <div className="flex justify-between items-start">
        <div className="flex items-center mb-1">
          <GripVertical className="w-4 h-4 text-slate-400 mr-2 group-hover:text-blue-500 transition-colors" />
          <h4 className="font-bold text-[var(--text-primary)]">{user.name}</h4>
        </div>
        <span className="bg-blue-100 text-blue-700 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full">Match</span>
      </div>
      <p className="text-xs text-[var(--text-secondary)] line-clamp-1 italic ml-6 border-l-2 pl-2 border-slate-200 mt-2">"{user.bio}"</p>
      <div className="mt-3 text-xs ml-6"><span className="text-[10px] font-bold text-slate-400">OFFERS:</span> <span className="font-medium text-brand-500">{user.offeredSkills[0]?.name}</span></div>
    </div>
  );

  const RequestCard = ({ req }) => (
    <div 
      draggable
      onDragStart={(e) => handleDragStart(e, req._id, 'request')}
      onDragEnd={handleDragEnd}
      className={`card p-4 cursor-grab active:cursor-grabbing border-l-4 ${
        req.status === 'Pending' ? 'border-l-amber-400' : 
        req.status === 'Accepted' ? 'border-l-emerald-400' : 'border-l-rose-400'
      } hover:shadow-lg dark:bg-slate-800/80 mb-4 group`}
    >
      <div className="flex justify-between items-start">
        <div className="flex items-center mb-1">
          <GripVertical className="w-4 h-4 text-slate-400 mr-2 group-hover:text-amber-500 transition-colors" />
          <h4 className="font-bold text-[var(--text-primary)]">{req.senderId.name}</h4>
        </div>
        {req.status === 'Pending' && <span className="bg-amber-100 text-amber-700 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full shadow-sm">Invite</span>}
        {req.status === 'Accepted' && <span className="bg-emerald-100 text-emerald-700 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full shadow-sm">Active Swap</span>}
      </div>
      <p className="text-xs text-[var(--text-secondary)] mt-2 line-clamp-2 italic ml-6 bg-[var(--hover-bg)] p-2 rounded border border-[var(--card-border)]">"{req.message}"</p>
      
      {req.status === 'Pending' && (
        <div className="flex space-x-2 mt-4 ml-6">
          <button 
            onClick={() => updateRequestStatus(req._id, 'Accepted')}
            className="flex-1 btn-primary !py-1.5 !px-2 !text-xs bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center font-bold"
          >
            Accept
          </button>
          <button 
            onClick={() => updateRequestStatus(req._id, 'Declined')}
            className="flex-1 btn-secondary !py-1.5 !px-2 !text-xs !bg-rose-50 text-rose-600 border border-rose-200 hover:!bg-rose-100 flex items-center justify-center font-bold"
          >
            Decline
          </button>
        </div>
      )}
    </div>
  );

  const OutgoingCard = ({ req }) => {
    const isAccepted = req.status === 'Accepted';
    const isDeclined = req.status === 'Declined';
    const isPending = req.status === 'Pending';
    
    return (
      <div className={`card p-4 transition-all mb-4 border-dashed border-2 group ${
        isAccepted ? 'border-emerald-400 bg-emerald-50/10 dark:bg-emerald-900/10' :
        isDeclined ? 'border-rose-400 bg-rose-50/10 dark:bg-rose-900/10' :
        'border-[var(--card-border)] bg-[var(--card-bg)] opacity-80'
      }`}>
        <div className="flex justify-between items-start mb-1">
          <div className="flex items-center">
            <Zap className={`w-4 h-4 mr-2 ${isAccepted ? 'text-emerald-500' : isDeclined ? 'text-rose-500' : 'text-slate-400'}`} />
            <h4 className="font-bold text-[var(--text-primary)]">To: {req.receiverId?.name || 'Unknown'}</h4>
          </div>
          {isAccepted && <span className="text-[10px] bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded-full">ACCEPTED!</span>}
          {isDeclined && <span className="text-[10px] bg-rose-100 text-rose-700 font-bold px-2 py-0.5 rounded-full">DECLINED</span>}
        </div>
        
        <div className="mt-2 ml-6">
          <p className={`text-xs font-medium ${isAccepted ? 'text-emerald-600' : isDeclined ? 'text-rose-600' : 'text-amber-600'}`}>
            {isPending ? 'Awaiting Response...' : isAccepted ? 'Swap Approved! Contact them.' : 'This swap proposal was rejected.'}
          </p>
          
          <div className="mt-4 flex space-x-2">
            {isAccepted ? (
              <button className="flex-1 btn-primary !py-1 bg-emerald-500 hover:bg-emerald-600 text-xs text-white shadow-sm">
                Open Chat
              </button>
            ) : null}
            <button 
              onClick={() => cancelSwapRequest(req._id)}
              className="px-3 py-1 btn-secondary !bg-[var(--hover-bg)] text-xs border border-[var(--card-border)] hover:bg-rose-500 hover:text-white hover:border-rose-500 transition-colors"
            >
              {isDeclined ? 'Dismiss' : 'Cancel Request'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="animate-in fade-in duration-500 flex flex-col h-[85vh]">
      <div className="mb-6 flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">Unified Action Board</h2>
          <p className="text-[var(--text-secondary)] mt-1.5 text-sm md:text-base">Experience multiple datasets in one place. Drag <span className="font-bold text-blue-500">Matches</span> into Proposals. Drag <span className="font-bold text-amber-500">Inbox</span> into Accepted.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 flex-1 min-h-0">
        
        {/* Dataset 1: Discover / Matches */}
        <div className="flex flex-col bg-[var(--hover-bg)]/30 border border-[var(--card-border)] rounded-2xl p-4">
          <div className="flex justify-between items-center mb-4 px-2">
            <h3 className="font-bold text-base text-blue-600 dark:text-blue-400 flex items-center">
              <Users className="w-5 h-5 mr-2" /> Discover Matches
            </h3>
            <span className="bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400 font-bold px-2 py-0.5 rounded-full text-xs">
              {matches.length}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto pr-1 pb-10">
            {matches.map(m => <MatchCard key={m._id} user={m} />)}
            {matches.length === 0 && <p className="text-xs text-center text-slate-400 p-4 border border-dashed rounded-xl border-[var(--card-border)]">No matches left.</p>}
          </div>
        </div>

        {/* Dataset 2: Send Proposals & Sent */}
        <div 
          className={`flex flex-col bg-[var(--hover-bg)]/30 border border-[var(--card-border)] rounded-2xl p-4 transition-colors ${dragOverColumn === 'Proposed' ? 'ring-2 ring-brand-500 bg-brand-50/20' : ''}`}
          onDragOver={(e) => handleDragOver(e, 'Proposed')}
          onDragEnter={(e) => handleDragEnter(e, 'Proposed')}
          onDrop={(e) => handleDrop(e, 'Proposed')}
        >
          <div className="flex justify-between items-center mb-4 px-2">
            <h3 className="font-bold text-base text-brand-600 dark:text-brand-400 flex items-center">
              <Zap className="w-5 h-5 mr-2" /> Outgoing Swaps
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto pr-1 pb-10">
            {dragOverColumn === 'Proposed' && dragInfo.type === 'user' && (
              <div className="h-24 mb-4 flex items-center justify-center border-2 border-dashed border-brand-500 bg-brand-50 rounded-xl text-brand-600 font-bold scale-105 transition-transform text-sm">Drop to propose swap!</div>
            )}
            {requests.outgoing.map(req => <OutgoingCard key={req._id} req={req} />)}
            {requests.outgoing.length === 0 && dragOverColumn !== 'Proposed' && <p className="text-xs text-center text-slate-400 p-4 border border-dashed rounded-xl border-[var(--card-border)] bg-slate-50/50">Drag a match here to invite them.</p>}
          </div>
        </div>

        {/* Dataset 3: Inbox */}
        <div className="flex flex-col bg-[var(--hover-bg)]/30 border border-[var(--card-border)] rounded-2xl p-4">
          <div className="flex justify-between items-center mb-4 px-2">
            <h3 className="font-bold text-base text-amber-600 dark:text-amber-500 flex items-center">
              <Clock className="w-5 h-5 mr-2" /> inbox
            </h3>
            <span className="bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 font-bold px-2 py-0.5 rounded-full text-xs">
              {requests.incoming.filter(r => r.status === 'Pending').length}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto pr-1 pb-10">
            {requests.incoming.filter(r => r.status === 'Pending').length === 0 ? (
              <p className="text-xs text-center text-slate-400 p-4 border border-dashed rounded-xl border-[var(--card-border)]">Inbox empty.</p>
            ) : (
              requests.incoming.filter(r => r.status === 'Pending').map(req => <RequestCard key={req._id} req={req} />)
            )}
          </div>
        </div>

        {/* Dataset 4: Accepted/Declined */}
        <div className="flex flex-col gap-4 flex-1">
          {/* Accepted Drop Zone */}
          <div 
            className={`flex-1 flex flex-col bg-[var(--hover-bg)]/30 border border-[var(--card-border)] rounded-2xl p-4 transition-colors ${dragOverColumn === 'Accepted' ? 'ring-2 ring-emerald-500 bg-emerald-50/20' : ''}`}
            onDragOver={(e) => handleDragOver(e, 'Accepted')}
            onDragEnter={(e) => handleDragEnter(e, 'Accepted')}
            onDrop={(e) => handleDrop(e, 'Accepted')}
          >
            <h3 className="font-bold text-base text-emerald-600 dark:text-emerald-500 flex items-center mb-3">
              <CheckCircle2 className="w-5 h-5 mr-2" /> Accepted
            </h3>
            <div className="flex-1 overflow-y-auto pb-6">
              {requests.incoming.filter(r => r.status === 'Accepted').map(req => <RequestCard key={req._id} req={req} />)}
            </div>
          </div>
          
          {/* Declined Drop Zone */}
          <div 
            className={`h-32 flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-4 transition-colors ${dragOverColumn === 'Declined' ? 'border-rose-500 bg-rose-50/20' : 'border-[var(--card-border)] bg-[var(--card-bg)] opacity-70'}`}
            onDragOver={(e) => handleDragOver(e, 'Declined')}
            onDragEnter={(e) => handleDragEnter(e, 'Declined')}
            onDrop={(e) => handleDrop(e, 'Declined')}
          >
            <X className={`w-8 h-8 mb-1 ${dragOverColumn === 'Declined' ? 'text-rose-500' : 'text-slate-400'}`} />
            <span className={`font-bold text-sm ${dragOverColumn === 'Declined' ? 'text-rose-600' : 'text-slate-500'}`}>Drag here to decline</span>
          </div>
        </div>

      </div>
    </div>
  );
}
