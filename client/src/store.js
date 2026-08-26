import { create } from 'zustand';
import axios from 'axios';
import { io } from 'socket.io-client';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Axios instance — always attaches JWT from localStorage
const api = axios.create({ baseURL: BASE });
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

export { api };

// ── Socket.IO singleton ──────────────────────────────────────────────────────
let socket = null;

export function getSocket() {
  return socket;
}

export function connectSocket(token) {
  if (socket?.connected) return socket;
  socket = io(BASE, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 10,
  });

  socket.on('connect', () => {
    console.log('[Socket] Connected:', socket.id);
  });

  socket.on('new_message', (msg) => {
    const exchangeId = msg.exchangeId;
    if (!exchangeId) return;
    const state = useStore.getState();
    const existing = state.chatMessages[exchangeId] || [];
    // Avoid duplicates (in case sender gets the HTTP response + socket emit)
    if (existing.some(m => m._id === msg._id)) return;
    useStore.setState({
      chatMessages: {
        ...state.chatMessages,
        [exchangeId]: [...existing, msg],
      },
    });
  });

  socket.on('disconnect', (reason) => {
    console.log('[Socket] Disconnected:', reason);
  });

  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export const useStore = create((set, get) => ({
  currentUser: null,
  token: localStorage.getItem('token') || null,

  // Restore session from localStorage on app load
  initAuth: async () => {
    const token = localStorage.getItem('token');
    const user  = localStorage.getItem('user');
    if (token && user) {
      try {
        const parsed = JSON.parse(user);
        set({ currentUser: parsed, token });
        connectSocket(token);
        // Verify token is still valid — auto-logout if expired
        try {
          await api.get(`/users/${parsed._id}`);
        } catch (err) {
          if (err.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            disconnectSocket();
            set({ currentUser: null, token: null });
          }
        }
      }
      catch { localStorage.removeItem('user'); }
    }
  },

  setCurrentUser: (user, token) => {
    if (token) {
      localStorage.setItem('token', token);
      // Never store password in localStorage
      const safe = { ...user };
      delete safe.password;
      localStorage.setItem('user', JSON.stringify(safe));
      connectSocket(token);
    } else {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      disconnectSocket();
    }
    const safeUser = { ...user };
    delete safeUser.password;
    set({ currentUser: safeUser, token: token || null });
  },

  logout: () => {
    disconnectSocket();
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ currentUser: null, token: null, notifications: [], sessions: [], chatMessages: {} });
  },

  theme: localStorage.getItem('theme') || 'dark',
  toggleTheme: () => set(state => {
    const next = state.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', next);
    if (next === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    return { theme: next };
  }),

  // ── Notifications ──────────────────────────────────────────────────────────
  notifications: [],
  fetchNotifications: async () => {
    const { currentUser } = get();
    if (!currentUser) return;
    try {
      const { data } = await api.get(`/users/${currentUser._id}/notifications`);
      set({ notifications: data });
    } catch (_e) { /* silent */ }
  },
  markNotificationRead: async (nid) => {
    const { currentUser } = get();
    try {
      await api.patch(`/users/${currentUser._id}/notifications/${nid}/read`);
      set(s => ({
        notifications: s.notifications.map(n => n._id === nid ? { ...n, read: true } : n),
      }));
    } catch (_e) { /* silent */ }
  },
  markAllRead: async () => {
    const { currentUser } = get();
    try {
      await api.patch(`/users/${currentUser._id}/notifications/read-all`);
      set(s => ({ notifications: s.notifications.map(n => ({ ...n, read: true })) }));
    } catch (_e) { /* silent */ }
  },

  // ── Sessions ───────────────────────────────────────────────────────────────
  sessions: [],
  fetchSessions: async () => {
    const { currentUser } = get();
    if (!currentUser) return;
    try {
      const { data } = await api.get('/sessions');
      set({ sessions: data });
    } catch (_e) { /* silent */ }
  },

  // ── Chat messages keyed by exchangeId ──────────────────────────────────────
  chatMessages: {},
  fetchMessages: async (exchangeId) => {
    try {
      const { data } = await api.get(`/exchanges/${exchangeId}/messages`);
      set(s => ({ chatMessages: { ...s.chatMessages, [exchangeId]: data } }));
    } catch (_e) { /* silent */ }
  },
  sendMessage: async (exchangeId, content) => {
    try {
      const { data } = await api.post(`/exchanges/${exchangeId}/messages`, { content });
      // The message will also arrive via socket — but we add it immediately for the sender
      set(s => {
        const existing = s.chatMessages[exchangeId] || [];
        if (existing.some(m => m._id === data._id)) return s;
        return {
          chatMessages: {
            ...s.chatMessages,
            [exchangeId]: [...existing, data],
          },
        };
      });
      return data;
    } catch (_e) { /* silent */ }
  },

  // ── Progress ───────────────────────────────────────────────────────────────
  progress: null,
  fetchProgress: async () => {
    try {
      const { data } = await api.get('/progress');
      set({ progress: data });
    } catch (_e) { /* silent */ }
  },
}));
