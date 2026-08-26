require('dotenv').config();
const express   = require('express');
const http      = require('http');
const { Server } = require('socket.io');
const mongoose  = require('mongoose');
const cors      = require('cors');
const jwt       = require('jsonwebtoken');

const app    = express();
const server = http.createServer(app);

// ── CORS ──────────────────────────────────────────────────────────────────────
const allowedOrigins = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(',').map(s => s.trim())
  : ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000', 'http://localhost:4173'];

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());

// ── Socket.IO ─────────────────────────────────────────────────────────────────
const io = new Server(server, {
  cors: { origin: allowedOrigins, methods: ['GET', 'POST'], credentials: true },
});

// Authenticate socket connections using JWT
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error('Authentication error'));
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    socket.user = decoded;
    next();
  } catch {
    next(new Error('Authentication error'));
  }
});

io.on('connection', (socket) => {
  const userId = socket.user.id;

  // Join a personal room (for notifications) and exchange rooms (for chat)
  socket.join(`user:${userId}`);

  // Join an exchange room — verify user is a participant before joining
  socket.on('join_exchange', async (exchangeId) => {
    try {
      const ExchangeRequest = require('./models/ExchangeRequest');
      const ex = await ExchangeRequest.findById(exchangeId).select('senderId receiverId');
      if (!ex) return;
      const isParticipant = ex.senderId.toString() === userId || ex.receiverId.toString() === userId;
      if (isParticipant) socket.join(`exchange:${exchangeId}`);
    } catch { /* ignore invalid ids */ }
  });

  socket.on('leave_exchange', (exchangeId) => {
    socket.leave(`exchange:${exchangeId}`);
  });

  // Typing indicator
  socket.on('typing', ({ exchangeId, isTyping }) => {
    socket.to(`exchange:${exchangeId}`).emit('typing', {
      userId,
      name: socket.user.name,
      isTyping,
    });
  });

  socket.on('disconnect', () => {
    // Emit offline status to all rooms this user was in
  });
});

// Make io available to route handlers
app.set('io', io);

// ── MongoDB ───────────────────────────────────────────────────────────────────
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/skill-exchange')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB error:', err));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/', require('./routes/users'));
app.use('/', require('./routes/matches'));
app.use('/', require('./routes/exchanges'));
app.use('/', require('./routes/messages'));
app.use('/', require('./routes/sessions'));
app.use('/', require('./routes/workspaces'));
app.use('/', require('./routes/progress'));
app.use('/', require('./routes/ai'));
// Note: attendance routes removed — replaced by session-based participation tracking

// ── Seed ──────────────────────────────────────────────────────────────────────
const User            = require('./models/User');
const ExchangeRequest = require('./models/ExchangeRequest');
const Message         = require('./models/Message');
const Session         = require('./models/Session');
const Workspace       = require('./models/Workspace');
const { USERS }         = require('./seedData');
const { seedRelations } = require('./seedRelations');

app.post('/seed', async (req, res) => {
  // Protect seed endpoint with a secret header — never expose in production
  if (process.env.NODE_ENV === 'production')
    return res.status(403).json({ error: 'Seed disabled in production' });
  const seedSecret = process.env.SEED_SECRET;
  if (seedSecret && req.headers['x-seed-secret'] !== seedSecret)
    return res.status(403).json({ error: 'Forbidden' });
  try {
    await User.deleteMany({});
    await ExchangeRequest.deleteMany({});
    await Message.deleteMany({});
    await Session.deleteMany({});
    await Workspace.deleteMany({});

    // Hash all seed passwords before inserting
    const bcrypt = require('bcryptjs');
    const usersWithHashedPasswords = await Promise.all(
      USERS.map(async (u) => ({
        ...u,
        password: await bcrypt.hash(u.password, 12),
      }))
    );

    const users = await User.insertMany(usersWithHashedPasswords);
    const { exchanges, sessions } = await seedRelations(users, ExchangeRequest, Message, Session);

    // Auto-create workspaces for accepted exchanges
    const accepted = exchanges.filter(e => e.status === 'Accepted');
    for (const ex of accepted) {
      const sender   = users.find(u => u._id.equals(ex.senderId));
      const receiver = users.find(u => u._id.equals(ex.receiverId));
      if (!sender || !receiver) continue;
      await Workspace.create({
        exchangeId: ex._id,
        memberA:    ex.senderId,
        memberB:    ex.receiverId,
        title:      `${sender.name} × ${receiver.name}`,
        skillA:     sender.offeredSkills?.[0]?.name || '',
        skillB:     receiver.offeredSkills?.[0]?.name || '',
        goals: [
          {
            title: `Learn ${receiver.offeredSkills?.[0]?.name || 'new skill'}`,
            description: `Master the fundamentals and build a real project.`,
            skill: receiver.offeredSkills?.[0]?.name || '',
            targetLevel: 'Intermediate',
            status: 'In Progress',
            progress: 25,
          },
        ],
        tasks: [
          { title: 'Complete first session', status: 'Done',        assignedTo: ex.senderId },
          { title: 'Share learning resources', status: 'In Progress', assignedTo: ex.receiverId },
          { title: 'Build a mini project together', status: 'Todo', assignedTo: ex.senderId },
        ],
        notes: [
          { content: 'Great first session! Focus on fundamentals before moving to advanced topics.', createdBy: ex.senderId },
        ],
        resources: [
          { title: 'Official Documentation', url: 'https://developer.mozilla.org', type: 'link', addedBy: ex.senderId },
        ],
      });
    }

    res.json({
      message: 'Seeded successfully',
      users: users.length,
      exchanges: exchanges.length,
      sessions: sessions.length,
      workspaces: accepted.length,

    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

const PORT = process.env.PORT || 5000;
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} in use. Kill it with: npx kill-port ${PORT}`);
    process.exit(1);
  } else throw err;
});
server.listen(PORT, () => console.log(`Server running on port ${PORT} with Socket.IO`));
