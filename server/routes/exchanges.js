const router          = require('express').Router();
const ExchangeRequest = require('../models/ExchangeRequest');
const Message         = require('../models/Message');
const Workspace       = require('../models/Workspace');
const User            = require('../models/User');
const auth            = require('../middleware/auth');
const { pushNotif }   = require('../utils/notify');

// Dashboard — own exchanges only
router.get('/dashboard', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const incoming = await ExchangeRequest.find({ receiverId: userId })
      .populate('senderId', 'name offeredSkills desiredSkills bio reputation availability learningStyle meetingMode');
    const outgoing = await ExchangeRequest.find({ senderId: userId })
      .populate('receiverId', 'name offeredSkills desiredSkills bio reputation availability learningStyle meetingMode');
    res.json({ incoming, outgoing });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Send exchange request
router.post('/request', auth, async (req, res) => {
  try {
    const senderId   = req.user.id; // from JWT — never from client
    const { receiverId, message } = req.body;
    if (!receiverId) return res.status(400).json({ error: 'receiverId required' });
    if (senderId === receiverId) return res.status(400).json({ error: 'Cannot request yourself' });

    // Check for existing pending or accepted exchange in either direction
    const existing = await ExchangeRequest.findOne({
      $or: [
        { senderId, receiverId, status: 'Pending' },
        { senderId: receiverId, receiverId: senderId, status: 'Pending' },
        { senderId, receiverId, status: 'Accepted' },
        { senderId: receiverId, receiverId: senderId, status: 'Accepted' },
      ],
    });
    if (existing) return res.status(400).json({ error: 'An active or pending exchange already exists' });

    const exchange = await ExchangeRequest.create({ senderId, receiverId, message });
    await pushNotif(receiverId, 'exchange_request',
      `${req.user.name} sent you a skill exchange request!`, exchange._id);
    await Message.create({
      exchangeId: exchange._id, type: 'system',
      content: `🎉 Exchange request sent by ${req.user.name}. Waiting for acceptance...`,
    });
    res.status(201).json(exchange);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Accept / Decline — only the receiver can do this
router.patch('/request/:id', auth, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Accepted', 'Declined'].includes(status))
      return res.status(400).json({ error: 'Invalid status' });

    const exchange = await ExchangeRequest.findById(req.params.id)
      .populate('senderId receiverId', 'name offeredSkills');
    if (!exchange) return res.status(404).json({ error: 'Request not found' });
    if (exchange.receiverId._id.toString() !== req.user.id)
      return res.status(403).json({ error: 'Only the receiver can accept or decline' });

    exchange.status = status;
    await exchange.save();

    const msg = status === 'Accepted'
      ? `✅ ${exchange.receiverId.name} accepted your exchange! You can now chat and schedule sessions.`
      : `❌ ${exchange.receiverId.name} declined your exchange request.`;
    await pushNotif(exchange.senderId._id, 'exchange_' + status.toLowerCase(), msg, exchange._id);

    if (status === 'Accepted') {
      await Message.create({
        exchangeId: exchange._id, type: 'system',
        content: `🎉 You and ${exchange.receiverId.name} matched! Start planning your first session.`,
      });

      // Auto-create workspace if it doesn't exist
      const existingWs = await Workspace.findOne({ exchangeId: exchange._id });
      if (!existingWs) {
        const skillA = exchange.senderId.offeredSkills?.[0]?.name || '';
        const skillB = exchange.receiverId.offeredSkills?.[0]?.name || '';
        await Workspace.create({
          exchangeId: exchange._id,
          memberA:    exchange.senderId._id,
          memberB:    exchange.receiverId._id,
          title:      `${exchange.senderId.name} × ${exchange.receiverId.name}`,
          skillA,
          skillB,
        });
      }
    }
    res.json(exchange);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Cancel — only sender can cancel their own pending request
router.delete('/request/:id', auth, async (req, res) => {
  try {
    const exchange = await ExchangeRequest.findById(req.params.id);
    if (!exchange) return res.status(404).json({ error: 'Request not found' });
    if (exchange.senderId.toString() !== req.user.id)
      return res.status(403).json({ error: 'Only the sender can cancel' });
    if (exchange.status !== 'Pending')
      return res.status(400).json({ error: 'Can only cancel pending requests' });
    await exchange.deleteOne();
    res.json({ message: 'Request cancelled' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
