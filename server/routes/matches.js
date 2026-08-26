const router = require('express').Router();
const User   = require('../models/User');
const auth   = require('../middleware/auth');
const { computeMatch } = require('../matchEngine');

router.get('/matches', auth, async (req, res) => {
  try {
    const userId = req.user.id; // from JWT — never trust frontend
    const currentUser = await User.findById(userId);
    if (!currentUser) return res.status(404).json({ error: 'User not found' });

    const desiredNames = currentUser.desiredSkills.map(s => s.name.toLowerCase());
    const offeredNames = currentUser.offeredSkills.map(s => s.name.toLowerCase());

    const escapeRegex = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const candidates = await User.find({
      _id: { $ne: currentUser._id },
      $or: [
        { 'offeredSkills.name': { $in: desiredNames.map(n => new RegExp(`^${escapeRegex(n)}$`, 'i')) } },
        { 'desiredSkills.name': { $in: offeredNames.map(n => new RegExp(`^${escapeRegex(n)}$`, 'i')) } },
      ],
    }).select('-password -notifications -attendance');

    const scored = candidates
      .map(c => ({ user: c, match: computeMatch(currentUser, c) }))
      .filter(r => r.match.score > 0)
      .sort((a, b) => b.match.score - a.match.score);

    res.json(scored.map(r => ({ ...r.user.toObject(), matchData: r.match })));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
