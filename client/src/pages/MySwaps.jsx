import React, { useEffect, useState, useRef } from 'react';
import { useStore, api } from '../store';
import { useNavigate } from 'react-router-dom';
import {
  Loader2, Check, X, Clock, GripVertical, Users, Zap,
  CheckCircle2, MessageSquare, Send, ArrowLeft, Layout,
} from 'lucide-react';

export default function MySwaps() {
  const { currentUser, chatMessages, fetchMessages, sendMessage } = useStore();
  const navigate = useNavigate();
  const [matches,  setMatches]  = useState([]);
  const [requests, setRequests] = useState({ incoming: [], outgoing: [] });
  const [loading,  setLoading]  = useState(true);
  const [dragOverCol, setDragOverCol] = useState(null);
  const [activeChat, setActiveChat]   = useState(null);
  const [msgInput,   setMsgInput]     = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => { if (currentUser) fetchAll(); }, [currentUser]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (activeChat) {
      fetchMessages(activeChat);
    }
  }, [activeChat]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatMessages[activeChat]]);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [boardRes, matchRes] = await Promise.all([
        api.get('/dashboard'),
        api.get('/matches'),
      ]);
      setRequests({ incoming: boardRes.data.incoming, outgoing: boardRes.data.outgoing });
      setMatches(matchRes.data);
    } catch (_e) { /* silent */ } finally { setLoading(false); }
  };

  const updateStatus = async (id, status) => {
    setRequests(p => ({ ...p, incoming: p.incoming.map(r => r._id === id ? { ...r, status } : r) }));
    try { await api.patch(`/request/${id}`, { status }); }
    catch { fetchAll(); }
  };

  const createSwap = async (receiverId) => {
    setMatches(p => p.filter(m => m._id !== receiverId));
    try {
      // senderId comes from JWT on server — not sent from frontend
      await api.post('/request', {
        receiverId,
        message: 'Hi! I dragged you into my swap board — would love to exchange skills!',
      });
      fetchAll();
    } catch { fetchAll(); }
  };

  const cancelSwap = async (id) => {
    try { await api.delete(`/request/${id}`); fetchAll(); }
    catch (_e) { alert('Failed to cancel'); }
  };

  const handleDragStart = (e, id, type) => {
    e.dataTransfer.setData('text/plain', JSON.stringify({ id, type }));
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => { if (e.target?.style) e.target.style.opacity = '0.4'; }, 0);
  };
  const handleDragEnd  = (e) => { if (e.target?.style) e.target.style.opacity = '1'; setDragOverCol(null); };
  const handleDragOver = (e, col) => { e.preventDefault(); setDragOverCol(col); };
  const handleDrop     = (e, col) => {
    e.preventDefault(); setDragOverCol(null);
    try {
      const { id, type } = JSON.parse(e.dataTransfer.getData('text/plain'));
      if (type === 'user' && col === 'Proposed') createSwap(id);
      else if (type === 'request') {
        const req = requests.incoming.find(r => r._id === id);
        if (req && req.status !== col && ['Accepted','Declined'].includes(col)) updateStatus(id, col);
      }
    } catch {}
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!msgInput.trim() || !activeChat) return;
    await sendMessage(activeChat, msgInput.trim());
    setMsgInput('');
  };

  if (loading) return (
    <div className="flex justify-center py-32">
      <Loader2 className="w-8 h-8 animate-spin text-brand-400" />
    </div>
  );

  const acceptedExchanges = [
    ...requests.incoming.filter(r => r.status === 'Accepted'),
    ...requests.outgoing.filter(r => r.status === 'Accepted'),
  ];

  // ── Chat panel ──────────────────────────────────────────────────────────────
  if (activeChat) {
    const exchange = acceptedExchanges.find(e => e._id === activeChat);
    const partner  = exchange?.senderId?._id === currentUser._id
      ? exchange?.receiverId : exchange?.senderId;
    const msgs = chatMessages[activeChat] || [];

    return (
      <div className="page h-[80vh] flex flex-col">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => setActiveChat(null)} className="btn-ghost p-2">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-violet-500 flex items-center justify-center text-white text-sm font-bold">
            {partner?.name?.charAt(0)}
          </div>
          <div className="flex-1">
            <h2 className="font-bold text-[var(--text-primary)]">{partner?.name}</h2>
            <p className="text-xs text-[var(--text-muted)]">Skill Exchange Chat</p>
          </div>
          <button
            onClick={() => navigate(`/workspace/${activeChat}`)}
            className="btn-secondary !py-1.5 !px-3 !text-xs flex items-center gap-1.5"
          >
            <Layout className="w-3.5 h-3.5" /> Workspace
          </button>
        </div>

        <div className="flex-1 card p-4 overflow-y-auto space-y-3 min-h-0">
          {msgs.length === 0 && (
            <p className="text-center text-sm text-[var(--text-muted)] py-8">No messages yet. Say hello!</p>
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
          <input
            value={msgInput}
            onChange={e => setMsgInput(e.target.value)}
            placeholder="Type a message..."
            className="input flex-1 py-2.5"
          />
          <button type="submit" className="btn-primary px-4 py-2.5">
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    );
  }

  // ── Kanban board ────────────────────────────────────────────────────────────
  return (
    <div className="page">
      <div className="flex justify-between items-end mb-2">
        <div>
          <h1 className="section-title">Swap Board</h1>
          <p className="section-subtitle">Drag matches to propose · Drag inbox cards to accept/decline</p>
        </div>
        {acceptedExchanges.length > 0 && (
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-brand-400" />
            <span className="text-xs text-[var(--text-muted)]">
              {acceptedExchanges.length} active exchange{acceptedExchanges.length > 1 ? 's' : ''}
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 min-h-[60vh]">

        {/* Col 1: Matches */}
        <div className="kanban-col">
          <div className="kanban-col-header">
            <h3 className="font-bold text-sm text-brand-400 flex items-center gap-2">
              <Users className="w-4 h-4" /> Matches
            </h3>
            <span className="badge-brand text-[10px]">{matches.length}</span>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto">
            {matches.map(m => (
              <div key={m._id} draggable
                onDragStart={e => handleDragStart(e, m._id, 'user')}
                onDragEnd={handleDragEnd}
                className="card p-3 cursor-grab active:cursor-grabbing border-l-4 border-l-brand-500 hover:shadow-glow-sm group">
                <div className="flex items-center gap-2 mb-1">
                  <GripVertical className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-brand-400 transition-colors" />
                  <span className="font-semibold text-sm text-[var(--text-primary)]">{m.name}</span>
                  {m.matchData?.score && (
                    <span className="ml-auto text-[10px] font-bold text-brand-400">{m.matchData.score}%</span>
                  )}
                </div>
                <p className="text-xs text-[var(--text-muted)] ml-5 truncate">
                  {m.offeredSkills?.[0]?.name || 'No skills listed'}
                </p>
              </div>
            ))}
            {matches.length === 0 && (
              <p className="text-xs text-center text-[var(--text-muted)] p-4 border border-dashed border-[var(--card-border)] rounded-xl">
                No matches yet. Add skills to your profile.
              </p>
            )}
          </div>
        </div>

        {/* Col 2: Outgoing */}
        <div className={`kanban-col transition-all ${dragOverCol === 'Proposed' ? 'drag-over' : ''}`}
          onDragOver={e => handleDragOver(e, 'Proposed')}
          onDrop={e => handleDrop(e, 'Proposed')}>
          <div className="kanban-col-header">
            <h3 className="font-bold text-sm text-violet-400 flex items-center gap-2">
              <Zap className="w-4 h-4" /> Outgoing
            </h3>
          </div>
          {dragOverCol === 'Proposed' && (
            <div className="h-16 mb-3 flex items-center justify-center border-2 border-dashed border-brand-500 rounded-xl text-brand-400 text-xs font-bold">
              Drop to propose!
            </div>
          )}
          <div className="flex-1 space-y-3 overflow-y-auto">
            {requests.outgoing.map(req => {
              const partner   = req.receiverId;
              const isAccepted = req.status === 'Accepted';
              return (
                <div key={req._id} className={`card p-3 border-dashed border-2 ${
                  isAccepted ? 'border-emerald-500/40' : 'border-[var(--card-border)]'
                }`}>
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-semibold text-sm text-[var(--text-primary)]">→ {partner?.name}</span>
                    {isAccepted  && <span className="badge-green text-[10px]">Accepted!</span>}
                    {req.status === 'Pending'  && <span className="badge-amber text-[10px]">Pending</span>}
                    {req.status === 'Declined' && <span className="badge-red text-[10px]">Declined</span>}
                  </div>
                  <div className="flex gap-2 mt-2">
                    {isAccepted && (
                      <>
                        <button onClick={() => setActiveChat(req._id)}
                          className="flex-1 btn-primary !py-1 !text-xs flex items-center justify-center gap-1">
                          <MessageSquare className="w-3 h-3" /> Chat
                        </button>
                        <button onClick={() => navigate(`/workspace/${req._id}`)}
                          className="btn-secondary !py-1 !px-2 !text-xs flex items-center gap-1">
                          <Layout className="w-3 h-3" />
                        </button>
                      </>
                    )}
                    <button onClick={() => cancelSwap(req._id)}
                      className="flex-1 btn-secondary !py-1 !text-xs text-rose-400 border-rose-500/20 hover:bg-rose-500/10">
                      {req.status === 'Declined' ? 'Dismiss' : 'Cancel'}
                    </button>
                  </div>
                </div>
              );
            })}
            {requests.outgoing.length === 0 && dragOverCol !== 'Proposed' && (
              <p className="text-xs text-center text-[var(--text-muted)] p-4 border border-dashed border-[var(--card-border)] rounded-xl">
                Drag a match here to invite them.
              </p>
            )}
          </div>
        </div>

        {/* Col 3: Inbox */}
        <div className="kanban-col">
          <div className="kanban-col-header">
            <h3 className="font-bold text-sm text-amber-400 flex items-center gap-2">
              <Clock className="w-4 h-4" /> Inbox
            </h3>
            <span className="badge-amber text-[10px]">
              {requests.incoming.filter(r => r.status === 'Pending').length}
            </span>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto">
            {requests.incoming.filter(r => r.status === 'Pending').map(req => (
              <div key={req._id} draggable
                onDragStart={e => handleDragStart(e, req._id, 'request')}
                onDragEnd={handleDragEnd}
                className="card p-3 cursor-grab active:cursor-grabbing border-l-4 border-l-amber-400 group">
                <div className="flex items-center gap-2 mb-1">
                  <GripVertical className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-amber-400 transition-colors" />
                  <span className="font-semibold text-sm text-[var(--text-primary)]">{req.senderId?.name}</span>
                </div>
                <p className="text-xs text-[var(--text-muted)] ml-5 line-clamp-2 italic">"{req.message}"</p>
                <div className="flex gap-2 mt-3 ml-5">
                  <button onClick={() => updateStatus(req._id, 'Accepted')}
                    className="flex-1 btn-primary !py-1 !text-xs bg-emerald-500 hover:bg-emerald-600 flex items-center justify-center gap-1">
                    <Check className="w-3 h-3" /> Accept
                  </button>
                  <button onClick={() => updateStatus(req._id, 'Declined')}
                    className="flex-1 btn-secondary !py-1 !text-xs text-rose-400 border-rose-500/20 hover:bg-rose-500/10 flex items-center justify-center gap-1">
                    <X className="w-3 h-3" /> Decline
                  </button>
                </div>
              </div>
            ))}
            {requests.incoming.filter(r => r.status === 'Pending').length === 0 && (
              <p className="text-xs text-center text-[var(--text-muted)] p-4 border border-dashed border-[var(--card-border)] rounded-xl">
                Inbox empty.
              </p>
            )}
          </div>
        </div>

        {/* Col 4: Active + Decline zone */}
        <div className="flex flex-col gap-4">
          <div className={`kanban-col flex-1 transition-all ${dragOverCol === 'Accepted' ? 'drag-over' : ''}`}
            onDragOver={e => handleDragOver(e, 'Accepted')}
            onDrop={e => handleDrop(e, 'Accepted')}>
            <div className="kanban-col-header">
              <h3 className="font-bold text-sm text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Active
              </h3>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto">
              {requests.incoming.filter(r => r.status === 'Accepted').map(req => (
                <div key={req._id} className="card p-3 border-l-4 border-l-emerald-400">
                  <span className="font-semibold text-sm text-[var(--text-primary)]">{req.senderId?.name}</span>
                  <div className="flex gap-2 mt-2">
                    <button onClick={() => setActiveChat(req._id)}
                      className="flex-1 btn-primary !py-1 !text-xs flex items-center justify-center gap-1">
                      <MessageSquare className="w-3 h-3" /> Chat
                    </button>
                    <button onClick={() => navigate(`/workspace/${req._id}`)}
                      className="btn-secondary !py-1 !px-2 !text-xs flex items-center gap-1">
                      <Layout className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`h-24 flex flex-col items-center justify-center border-2 border-dashed rounded-2xl transition-all ${
            dragOverCol === 'Declined'
              ? 'border-rose-500 bg-rose-500/10'
              : 'border-[var(--card-border)] opacity-60'
          }`}
            onDragOver={e => handleDragOver(e, 'Declined')}
            onDrop={e => handleDrop(e, 'Declined')}>
            <X className={`w-6 h-6 mb-1 ${dragOverCol === 'Declined' ? 'text-rose-400' : 'text-[var(--text-muted)]'}`} />
            <span className="text-xs font-semibold text-[var(--text-muted)]">Drag to decline</span>
          </div>
        </div>

      </div>
    </div>
  );
}
