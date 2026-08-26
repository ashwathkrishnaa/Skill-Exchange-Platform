const router          = require('express').Router();
const Session         = require('../models/Session');
const User            = require('../models/User');
const Message         = require('../models/Message');
const ExchangeRequest = require('../models/ExchangeRequest');
const auth            = require('../middleware/auth');
const { pushNotif }   = require('../utils/notify');

function timeToMins(t) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

async function hasConflict(userId, date, startTime, endTime, excludeId) {
  const dayStart = new Date(date); dayStart.setHours(0,0,0,0);
  const dayEnd   = new Date(date); dayEnd.setHours(23,59,59,999);
  const query = {
    $or: [{ teacherId: userId }, { learnerId: userId }],
    date: { $gte: dayStart, $lte: dayEnd },
    status: { $in: ['Confirmed', 'Pending', 'In Progress'] },
  };
  if (excludeId) query._id = { $ne: excludeId };
  const existing = await Session.find(query);
  const newStart = timeToMins(startTime);
  const newEnd   = timeToMins(endTime);
  return existing.some(s => {
    const sStart = timeToMins(s.startTime);
    const sEnd   = timeToMins(s.endTime);
    return newStart < sEnd && newEnd > sStart;
  });
}

// Get sessions for authenticated user
router.get('/sessions', auth, async (req, res) => {
  try {
    const sessions = await Session.find({
      $or: [{ teacherId: req.user.id }, { learnerId: req.user.id }],
    }).populate('teacherId learnerId', 'name email').sort({ date: 1 });
    res.json(sessions);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Create session — must be participant of the exchange
router.post('/sessions', auth, async (req, res) => {
  try {
    const { exchangeId, skill, title, objective,
            date, startTime, endTime, duration, meetingMode, meetingLink, agenda } = req.body;

    if (!exchangeId || !skill || !title || !date || !startTime || !endTime)
      return res.status(400).json({ error: 'exchangeId, skill, title, date, startTime, endTime are required' });

    const exchange = await ExchangeRequest.findById(exchangeId);
    if (!exchange) return res.status(404).json({ error: 'Exchange not found' });
    const participants = [exchange.senderId.toString(), exchange.receiverId.toString()];
    if (!participants.includes(req.user.id))
      return res.status(403).json({ error: 'Not a participant of this exchange' });
    if (exchange.status !== 'Accepted')
      return res.status(400).json({ error: 'Exchange must be accepted first' });

    const teacherId = req.user.id;
    // Derive learnerId from the exchange — never trust client-supplied value
    const learnerId = participants.find(id => id !== req.user.id);

    // Allow the scheduling user to be either teacher or learner.
    // If client passes learnerId === req.user.id, swap roles so the other participant is teacher.
    const resolvedTeacherId = req.body.learnerId === req.user.id
      ? learnerId  // other participant becomes teacher
      : teacherId;
    const resolvedLearnerId = req.body.learnerId === req.user.id
      ? req.user.id
      : learnerId;

    // Conflict detection for both users
    if (await hasConflict(teacherId, date, startTime, endTime))
      return res.status(409).json({ error: 'You have a conflicting session at that time' });
    if (await hasConflict(learnerId, date, startTime, endTime))
      return res.status(409).json({ error: 'The other user has a conflicting session at that time' });

    const session = await Session.create({
      exchangeId,
      teacherId: resolvedTeacherId,
      learnerId: resolvedLearnerId,
      skill, title,
      objective: objective || '',
      date: new Date(date), startTime, endTime,
      duration: duration || 60,
      meetingMode: meetingMode || 'Online',
      meetingLink: meetingLink || '',
      agenda: agenda || '',
      status: 'Confirmed',
    });

    const learner = await User.findById(learnerId).select('name');
    await pushNotif(learnerId, 'session_scheduled',
      `📅 Session "${title}" scheduled with ${req.user.name}.`, session._id);
    await pushNotif(teacherId, 'session_scheduled',
      `📅 Session "${title}" scheduled with ${learner.name}.`, session._id);
    await Message.create({
      exchangeId, type: 'system',
      content: `📅 Session scheduled: "${title}" on ${new Date(date).toDateString()} at ${startTime}.`,
    });

    res.status(201).json(session);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Update session — only participants
router.patch('/sessions/:id', auth, async (req, res) => {
  try {
    if (req.body.status && !['Confirmed','Completed','Cancelled','In Progress','Pending','Reschedule Requested'].includes(req.body.status))
      return res.status(400).json({ error: 'Invalid status value' });

    const session = await Session.findById(req.params.id);
    if (!session) return res.status(404).json({ error: 'Session not found' });
    const isParticipant = [session.teacherId.toString(), session.learnerId.toString()]
      .includes(req.user.id);
    if (!isParticipant) return res.status(403).json({ error: 'Forbidden' });

    const allowed = ['status', 'notes', 'agenda', 'meetingLink'];
    const update  = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) update[k] = req.body[k]; });

    const updated = await Session.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('teacherId learnerId', 'name');

    if (update.status === 'Completed') {
      // Guard: learner must have enough credits
      const learnerDoc = await User.findById(updated.learnerId._id).select('timeCredits');
      const cost = updated.duration / 60;
      if (learnerDoc && learnerDoc.timeCredits < cost)
        return res.status(400).json({ error: 'Learner has insufficient time credits' });
      await User.findByIdAndUpdate(updated.teacherId._id, { $inc: { timeCredits:  cost } });
      await User.findByIdAndUpdate(updated.learnerId._id, { $inc: { timeCredits: -cost } });
      await Message.create({
        exchangeId: updated.exchangeId, type: 'system',
        content: `✅ Session "${updated.title}" completed! Great work.`,
      });
      // Notify both users to leave a review
      const otherId = updated.teacherId._id.toString() === req.user.id
        ? updated.learnerId._id : updated.teacherId._id;
      await pushNotif(otherId, 'session_completed',
        `✅ Session "${updated.title}" is complete. Leave a review for your partner!`, updated._id);
    }
    res.json(updated);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Propose reschedule
router.post('/sessions/:id/reschedule', auth, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id)
      .populate('teacherId learnerId', 'name');
    if (!session) return res.status(404).json({ error: 'Session not found' });
    const isParticipant = [session.teacherId._id.toString(), session.learnerId._id.toString()]
      .includes(req.user.id);
    if (!isParticipant) return res.status(403).json({ error: 'Forbidden' });

    const { date, startTime, endTime } = req.body;

    // Conflict check excluding this session
    if (await hasConflict(session.teacherId._id, date, startTime, endTime, req.params.id))
      return res.status(409).json({ error: 'Conflict with an existing session' });
    if (await hasConflict(session.learnerId._id, date, startTime, endTime, req.params.id))
      return res.status(409).json({ error: 'Other user has a conflict at that time' });

    session.status = 'Reschedule Requested';
    session.rescheduleProposedBy = req.user.id;
    session.rescheduleDate       = new Date(date);
    session.rescheduleStartTime  = startTime;
    session.rescheduleEndTime    = endTime;
    await session.save();

    const otherId = session.teacherId._id.toString() === req.user.id
      ? session.learnerId._id : session.teacherId._id;
    await pushNotif(otherId, 'session_reschedule',
      `🔄 ${req.user.name} proposed rescheduling "${session.title}" to ${new Date(date).toDateString()} at ${startTime}.`,
      session._id);

    res.json(session);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Accept reschedule — only the non-proposer
router.post('/sessions/:id/reschedule/accept', auth, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id)
      .populate('teacherId learnerId', 'name');
    if (!session) return res.status(404).json({ error: 'Session not found' });
    const isParticipant = [session.teacherId._id.toString(), session.learnerId._id.toString()]
      .includes(req.user.id);
    if (!isParticipant) return res.status(403).json({ error: 'Forbidden' });
    if (session.rescheduleProposedBy?.toString() === req.user.id)
      return res.status(403).json({ error: 'Cannot accept your own reschedule proposal' });

    session.date      = session.rescheduleDate;
    session.startTime = session.rescheduleStartTime;
    session.endTime   = session.rescheduleEndTime;
    session.status    = 'Confirmed';
    session.rescheduleDate = undefined;
    session.rescheduleStartTime = undefined;
    session.rescheduleEndTime   = undefined;
    session.rescheduleProposedBy = undefined;
    await session.save();

    // Notify the proposer
    const proposerId = session.teacherId._id.toString() === req.user.id
      ? session.learnerId._id : session.teacherId._id;
    await pushNotif(proposerId, 'session_reschedule_accepted',
      `✅ ${req.user.name} accepted your reschedule for "${session.title}".`, session._id);

    res.json(session);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Cancel
router.post('/sessions/:id/cancel', auth, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id)
      .populate('teacherId learnerId', 'name');
    if (!session) return res.status(404).json({ error: 'Session not found' });
    const isParticipant = [session.teacherId._id.toString(), session.learnerId._id.toString()]
      .includes(req.user.id);
    if (!isParticipant) return res.status(403).json({ error: 'Forbidden' });

    session.status = 'Cancelled';
    await session.save();

    // Notify the other user
    const otherId = session.teacherId._id.toString() === req.user.id
      ? session.learnerId._id : session.teacherId._id;
    await pushNotif(otherId, 'session_cancelled',
      `❌ ${req.user.name} cancelled the session "${session.title}".`, session._id);
    await Message.create({
      exchangeId: session.exchangeId, type: 'system',
      content: `❌ Session "${session.title}" was cancelled by ${req.user.name}.`,
    });
    res.json(session);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Smart slot suggestion — BUG FIX: now excludes existing confirmed sessions from results
router.get('/sessions/suggest-slots', auth, async (req, res) => {
  try {
    const { userBId, duration } = req.query;
    const userAId = req.user.id; // always from JWT, never from client
    const [userA, userB] = await Promise.all([
      User.findById(userAId).select('availability'),
      User.findById(userBId).select('availability'),
    ]);
    if (!userA || !userB) return res.status(404).json({ error: 'User not found' });

    const dur  = Math.min(Math.max(parseInt(duration, 10) || 60, 15), 480);

    // Find common availability slots
    const commonSlots = [];
    for (const slotA of (userA.availability || [])) {
      for (const slotB of (userB.availability || [])) {
        if (slotA.day !== slotB.day) continue;
        const start = slotA.startTime > slotB.startTime ? slotA.startTime : slotB.startTime;
        const end   = slotA.endTime   < slotB.endTime   ? slotA.endTime   : slotB.endTime;
        const mins  = timeToMins(end) - timeToMins(start);
        if (mins >= dur) commonSlots.push({ day: slotA.day, start, end, durationMins: mins });
      }
    }

    // Filter out slots that conflict with existing sessions for either user
    // We use "next 4 weeks" to check against real dates
    const DAY_MAP = {
      Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4,
      Friday: 5, Saturday: 6, Sunday: 0,
    };

    // Get all upcoming confirmed sessions for both users
    const now = new Date();
    const fourWeeks = new Date(now.getTime() + 28 * 24 * 60 * 60 * 1000);
    const existingSessions = await Session.find({
      $or: [
        { teacherId: userAId }, { learnerId: userAId },
        { teacherId: userBId }, { learnerId: userBId },
      ],
      date: { $gte: now, $lte: fourWeeks },
      status: { $in: ['Confirmed', 'Pending', 'In Progress'] },
    });

    // Remove unused conflictDays variable — filtering uses existingSessions directly
    const filteredSlots = commonSlots.filter(slot => {
      const slotDayNum = DAY_MAP[slot.day];
      const conflictingOnDay = existingSessions.filter(s => {
        const d = new Date(s.date);
        return d.getDay() === slotDayNum;
      });
      // Check if any existing session on that day-of-week overlaps
      return !conflictingOnDay.some(s => {
        const sStart = timeToMins(s.startTime);
        const sEnd   = timeToMins(s.endTime);
        const slotStart = timeToMins(slot.start);
        const slotEnd   = timeToMins(slot.end);
        return slotStart < sEnd && slotEnd > sStart;
      });
    });

    res.json(filteredSlots.slice(0, 5));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
