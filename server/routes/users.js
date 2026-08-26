const router  = require('express').Router();
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const User    = require('../models/User');
const Session = require('../models/Session');
const auth    = require('../middleware/auth');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many attempts, please try again later' },
});

const sign = (user) =>
  jwt.sign({ id: user._id, name: user.name, email: user.email },
            process.env.JWT_SECRET, { expiresIn: '7d', algorithm: 'HS256' });

// ── Auth ──────────────────────────────────────────────────────────────────────

// Register
router.post('/register', authLimiter, async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ error: 'name, email and password required' });
    if (!EMAIL_RE.test(email))
      return res.status(400).json({ error: 'Invalid email format' });
    if (password.length < 6)
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    if (await User.findOne({ email }))
      return res.status(409).json({ error: 'Email already registered' });
    const hashed = await bcrypt.hash(password, 12);
    const user   = await User.create({ name, email, password: hashed });
    const token  = sign(user);
    const safe   = user.toObject({ versionKey: false });
    delete safe.password;
    res.status(201).json({ token, user: safe });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Login — bcrypt only, no plaintext fallback
router.post('/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    const token = sign(user);
    const safe  = user.toObject({ versionKey: false });
    delete safe.password;
    res.json({ token, user: safe });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Users ─────────────────────────────────────────────────────────────────────

// Get all users (authenticated — for discovery)
router.get('/users', auth, async (req, res) => {
  try {
    const users = await User.find().select('-password -notifications');
    res.json(users);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Get single user
router.get('/users/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -notifications');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Update own profile only
router.patch('/users/:id', auth, async (req, res) => {
  try {
    if (req.user.id !== req.params.id)
      return res.status(403).json({ error: 'Forbidden' });
    const allowed = ['name','bio','offeredSkills','desiredSkills','learningStyle',
                     'sessionDuration','meetingMode','timezone','availability','avatar'];
    const update = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) update[k] = req.body[k]; });
    const user = await User.findByIdAndUpdate(req.params.id, update, { new: true })
      .select('-password -notifications');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Delete user — only the user themselves
router.delete('/users/:id', auth, async (req, res) => {
  try {
    if (req.user.id !== req.params.id)
      return res.status(403).json({ error: 'Forbidden — you can only delete your own account' });
    const ExchangeRequest = require('../models/ExchangeRequest');
    const Message         = require('../models/Message');
    const Session         = require('../models/Session');
    const Workspace       = require('../models/Workspace');
    const userId = req.params.id;
    // Cascade-delete all data owned by or referencing this user
    const exchanges = await ExchangeRequest.find({
      $or: [{ senderId: userId }, { receiverId: userId }],
    }).select('_id');
    const exchangeIds = exchanges.map(e => e._id);
    await Message.deleteMany({ exchangeId: { $in: exchangeIds } });
    await Session.deleteMany({ $or: [{ teacherId: userId }, { learnerId: userId }] });
    await Workspace.deleteMany({ $or: [{ memberA: userId }, { memberB: userId }] });
    await ExchangeRequest.deleteMany({ _id: { $in: exchangeIds } });
    // Remove notifications pointing to this user from other users
    await User.updateMany(
      { 'notifications.relatedId': userId },
      { $pull: { notifications: { relatedId: userId } } }
    );
    await User.findByIdAndDelete(userId);
    res.json({ message: 'Account deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

function reputation_avg(rep) {
  return (rep.teaching + rep.communication + rep.reliability + rep.knowledge + rep.collaboration) / 5;
}

// ── Reviews ───────────────────────────────────────────────────────────────────

/**
 * POST /users/:id/review
 * Submit a multi-dimension review for user :id.
 * Only the reviewer can submit; reviewer must not review themselves.
 * Scores are averaged into the existing reputation.
 */
router.post('/users/:id/review', auth, async (req, res) => {
  try {
    if (req.user.id === req.params.id)
      return res.status(400).json({ error: 'Cannot review yourself' });

    // Verify a completed session exists between reviewer and reviewee
    const hasSession = await Session.exists({
      status: 'Completed',
      $or: [
        { teacherId: req.user.id, learnerId: req.params.id },
        { teacherId: req.params.id, learnerId: req.user.id },
      ],
    });
    if (!hasSession)
      return res.status(403).json({ error: 'You can only review users you have completed a session with' });

    const { teaching, communication, reliability, knowledge, collaboration } = req.body;
    const dims = [teaching, communication, reliability, knowledge, collaboration];
    if (dims.some(v => typeof v !== 'number' || v < 1 || v > 5))
      return res.status(400).json({ error: 'Each dimension must be a number 1-5' });

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Prevent duplicate reviews from the same reviewer
    if (user.reviewers?.includes(req.user.id))
      return res.status(409).json({ error: 'You have already reviewed this user' });

    const rep   = user.reputation;
    const count = rep.reviewCount || 0;
    const avg   = (cur, val) => ((cur * count) + val) / (count + 1);

    user.reputation.teaching      = avg(rep.teaching, teaching);
    user.reputation.communication = avg(rep.communication, communication);
    user.reputation.reliability   = avg(rep.reliability, reliability);
    user.reputation.knowledge     = avg(rep.knowledge, knowledge);
    user.reputation.collaboration = avg(rep.collaboration, collaboration);
    user.reputation.reviewCount   = count + 1;
    user.reviewers = [...(user.reviewers || []), req.user.id];

    // Award badges based on review count and scores
    const newBadges = [...(user.badges || [])];
    if (count + 1 >= 5 && !newBadges.includes('Consistent Teacher'))
      newBadges.push('Consistent Teacher');
    if (reputation_avg(user.reputation) >= 4.5 && !newBadges.includes('Community Expert'))
      newBadges.push('Community Expert');
    user.badges = newBadges;

    await user.save();
    res.json({ message: 'Review submitted', reputation: user.reputation });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Notifications ─────────────────────────────────────────────────────────────

router.get('/users/:id/notifications', auth, async (req, res) => {
  try {
    if (req.user.id !== req.params.id)
      return res.status(403).json({ error: 'Forbidden' });
    const user = await User.findById(req.params.id).select('notifications');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user.notifications.sort((a, b) => b.createdAt - a.createdAt));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/users/:id/notifications/:nid/read', auth, async (req, res) => {
  try {
    if (req.user.id !== req.params.id)
      return res.status(403).json({ error: 'Forbidden' });
    await User.updateOne(
      { _id: req.params.id, 'notifications._id': req.params.nid },
      { $set: { 'notifications.$.read': true } }
    );
    res.json({ message: 'Marked read' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/users/:id/notifications/read-all', auth, async (req, res) => {
  try {
    if (req.user.id !== req.params.id)
      return res.status(403).json({ error: 'Forbidden' });
    await User.updateOne(
      { _id: req.params.id },
      { $set: { 'notifications.$[].read': true } }
    );
    res.json({ message: 'All marked read' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
