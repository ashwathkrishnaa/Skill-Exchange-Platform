const router    = require('express').Router();
const Workspace = require('../models/Workspace');
const ExchangeRequest = require('../models/ExchangeRequest');
const auth      = require('../middleware/auth');

async function assertMember(workspaceId, userId) {
  const ws = await Workspace.findById(workspaceId);
  if (!ws) return null;
  const isMember = ws.memberA.toString() === userId || ws.memberB.toString() === userId;
  return isMember ? ws : null;
}

// List all workspaces for the authenticated user
router.get('/workspaces', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const workspaces = await Workspace.find({
      $or: [{ memberA: userId }, { memberB: userId }],
    })
      .populate('memberA memberB', 'name offeredSkills desiredSkills')
      .sort({ updatedAt: -1 });
    res.json(workspaces);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Get or auto-create workspace for an accepted exchange
router.get('/workspaces/exchange/:exchangeId', auth, async (req, res) => {
  try {
    const exchange = await ExchangeRequest.findById(req.params.exchangeId)
      .populate('senderId receiverId', 'name offeredSkills');
    if (!exchange) return res.status(404).json({ error: 'Exchange not found' });

    const participants = [exchange.senderId._id.toString(), exchange.receiverId._id.toString()];
    if (!participants.includes(req.user.id))
      return res.status(403).json({ error: 'Not a participant' });
    if (exchange.status !== 'Accepted')
      return res.status(400).json({ error: 'Exchange must be accepted' });

    let ws = await Workspace.findOne({ exchangeId: req.params.exchangeId })
      .populate('memberA memberB', 'name offeredSkills desiredSkills')
      .populate('tasks.assignedTo', 'name')
      .populate('notes.createdBy', 'name')
      .populate('resources.addedBy', 'name');

    if (!ws) {
      const skillA = exchange.senderId.offeredSkills?.[0]?.name || '';
      const skillB = exchange.receiverId.offeredSkills?.[0]?.name || '';
      ws = await Workspace.create({
        exchangeId: req.params.exchangeId,
        memberA:    exchange.senderId._id,
        memberB:    exchange.receiverId._id,
        title:      `${exchange.senderId.name} × ${exchange.receiverId.name}`,
        skillA, skillB,
      });
      ws = await Workspace.findById(ws._id)
        .populate('memberA memberB', 'name offeredSkills desiredSkills')
        .populate('tasks.assignedTo', 'name')
        .populate('notes.createdBy', 'name')
        .populate('resources.addedBy', 'name');
    }
    res.json(ws);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Get workspace by id
router.get('/workspaces/:id', auth, async (req, res) => {
  try {
    const ws = await Workspace.findById(req.params.id)
      .populate('memberA memberB', 'name offeredSkills desiredSkills')
      .populate('tasks.assignedTo', 'name')
      .populate('notes.createdBy', 'name')
      .populate('resources.addedBy', 'name');
    if (!ws) return res.status(404).json({ error: 'Workspace not found' });
    const isMember = ws.memberA._id.toString() === req.user.id ||
                     ws.memberB._id.toString() === req.user.id;
    if (!isMember) return res.status(403).json({ error: 'Forbidden' });
    res.json(ws);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Goals ─────────────────────────────────────────────────────────────────────
router.post('/workspaces/:id/goals', auth, async (req, res) => {
  try {
    const ws = await assertMember(req.params.id, req.user.id);
    if (!ws) return res.status(403).json({ error: 'Forbidden' });
    const { title, description, skill, targetLevel, deadline } = req.body;
    if (!title?.trim()) return res.status(400).json({ error: 'title required' });
    ws.goals.push({ title, description, skill, targetLevel, deadline });
    await ws.save();
    res.status(201).json(ws.goals[ws.goals.length - 1]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/workspaces/:id/goals/:goalId', auth, async (req, res) => {
  try {
    const ws = await assertMember(req.params.id, req.user.id);
    if (!ws) return res.status(403).json({ error: 'Forbidden' });
    const goal = ws.goals.id(req.params.goalId);
    if (!goal) return res.status(404).json({ error: 'Goal not found' });
    ['title','description','skill','targetLevel','progress','deadline','status']
      .forEach(k => { if (req.body[k] !== undefined) goal[k] = req.body[k]; });
    await ws.save();
    res.json(goal);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/workspaces/:id/goals/:goalId', auth, async (req, res) => {
  try {
    const ws = await assertMember(req.params.id, req.user.id);
    if (!ws) return res.status(403).json({ error: 'Forbidden' });
    ws.goals.pull({ _id: req.params.goalId });
    await ws.save();
    res.json({ message: 'Goal deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Tasks ─────────────────────────────────────────────────────────────────────
router.post('/workspaces/:id/tasks', auth, async (req, res) => {
  try {
    const ws = await assertMember(req.params.id, req.user.id);
    if (!ws) return res.status(403).json({ error: 'Forbidden' });
    const { title, description, assignedTo, dueDate, notes } = req.body;
    if (!title?.trim()) return res.status(400).json({ error: 'title required' });
    ws.tasks.push({ title, description, assignedTo, dueDate, notes });
    await ws.save();
    const populated = await Workspace.findById(ws._id).populate('tasks.assignedTo', 'name');
    res.status(201).json(populated.tasks[populated.tasks.length - 1]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/workspaces/:id/tasks/:taskId', auth, async (req, res) => {
  try {
    const ws = await assertMember(req.params.id, req.user.id);
    if (!ws) return res.status(403).json({ error: 'Forbidden' });
    const task = ws.tasks.id(req.params.taskId);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    ['title','description','status','assignedTo','dueDate','notes']
      .forEach(k => { if (req.body[k] !== undefined) task[k] = req.body[k]; });
    await ws.save();
    res.json(task);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/workspaces/:id/tasks/:taskId', auth, async (req, res) => {
  try {
    const ws = await assertMember(req.params.id, req.user.id);
    if (!ws) return res.status(403).json({ error: 'Forbidden' });
    ws.tasks.pull({ _id: req.params.taskId });
    await ws.save();
    res.json({ message: 'Task deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Notes ─────────────────────────────────────────────────────────────────────
router.post('/workspaces/:id/notes', auth, async (req, res) => {
  try {
    const ws = await assertMember(req.params.id, req.user.id);
    if (!ws) return res.status(403).json({ error: 'Forbidden' });
    ws.notes.push({ content: req.body.content, createdBy: req.user.id });
    await ws.save();
    res.status(201).json(ws.notes[ws.notes.length - 1]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/workspaces/:id/notes/:noteId', auth, async (req, res) => {
  try {
    const ws = await assertMember(req.params.id, req.user.id);
    if (!ws) return res.status(403).json({ error: 'Forbidden' });
    const note = ws.notes.id(req.params.noteId);
    if (!note) return res.status(404).json({ error: 'Note not found' });
    if (note.createdBy.toString() !== req.user.id)
      return res.status(403).json({ error: 'Can only delete your own notes' });
    ws.notes.pull({ _id: req.params.noteId });
    await ws.save();
    res.json({ message: 'Note deleted' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Resources ─────────────────────────────────────────────────────────────────
router.post('/workspaces/:id/resources', auth, async (req, res) => {
  try {
    const ws = await assertMember(req.params.id, req.user.id);
    if (!ws) return res.status(403).json({ error: 'Forbidden' });
    const { title, url, type } = req.body;
    if (!title?.trim()) return res.status(400).json({ error: 'title required' });
    if (!url || !/^https?:\/\//i.test(url))
      return res.status(400).json({ error: 'url must start with http:// or https://' });
    ws.resources.push({ title, url, type, addedBy: req.user.id });
    await ws.save();
    res.status(201).json(ws.resources[ws.resources.length - 1]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
