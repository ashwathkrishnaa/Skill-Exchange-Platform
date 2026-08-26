const router          = require('express').Router();
const Message         = require('../models/Message');
const ExchangeRequest = require('../models/ExchangeRequest');
const auth            = require('../middleware/auth');

async function assertParticipant(exchangeId, userId) {
  const ex = await ExchangeRequest.findById(exchangeId).select('senderId receiverId');
  if (!ex) return false;
  return ex.senderId.toString() === userId || ex.receiverId.toString() === userId;
}

router.get('/exchanges/:id/messages', auth, async (req, res) => {
  try {
    if (!await assertParticipant(req.params.id, req.user.id))
      return res.status(403).json({ error: 'Not a participant' });
    const messages = await Message.find({ exchangeId: req.params.id })
      .populate('senderId', 'name')
      .sort({ createdAt: 1 })
      .limit(300);
    res.json(messages);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/exchanges/:id/messages', auth, async (req, res) => {
  try {
    if (!await assertParticipant(req.params.id, req.user.id))
      return res.status(403).json({ error: 'Not a participant' });
    const { content, type, resourceUrl } = req.body;
    if (!content?.trim()) return res.status(400).json({ error: 'Content required' });
    if (content.length > 2000) return res.status(400).json({ error: 'Message too long (max 2000 chars)' });
    const msg = await Message.create({
      exchangeId: req.params.id,
      senderId:   req.user.id,
      content:    content.trim(),
      type:       type || 'text',
      resourceUrl: resourceUrl || '',
    });
    const populated = await msg.populate('senderId', 'name');

    // Emit real-time message to the exchange room via Socket.IO
    const io = req.app.get('io');
    if (io) {
      io.to(`exchange:${req.params.id}`).emit('new_message', populated);
    }

    res.status(201).json(populated);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
