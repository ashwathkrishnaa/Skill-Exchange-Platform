const router    = require('express').Router();
const Session   = require('../models/Session');
const Workspace = require('../models/Workspace');
const auth      = require('../middleware/auth');

// GET /progress — real activity-based stats for the authenticated user
router.get('/progress', auth, async (req, res) => {
  try {
    const userId = req.user.id;

    const sessions = await Session.find({
      $or: [{ teacherId: userId }, { learnerId: userId }],
    }).populate('teacherId learnerId', 'name');

    const completed  = sessions.filter(s => s.status === 'Completed');
    const upcoming   = sessions.filter(s => ['Confirmed','Pending'].includes(s.status));

    const teachingMins = completed
      .filter(s => s.teacherId._id.toString() === userId)
      .reduce((sum, s) => sum + s.duration, 0);

    const learningMins = completed
      .filter(s => s.learnerId._id.toString() === userId)
      .reduce((sum, s) => sum + s.duration, 0);

    // Skills learned/taught from completed sessions
    const skillsTaught  = [...new Set(completed.filter(s => s.teacherId._id.toString() === userId).map(s => s.skill))];
    const skillsLearned = [...new Set(completed.filter(s => s.learnerId._id.toString() === userId).map(s => s.skill))];

    // Workspace task stats
    const workspaces = await Workspace.find({ $or: [{ memberA: userId }, { memberB: userId }] });
    const allTasks   = workspaces.flatMap(w => w.tasks);
    const tasksDone  = allTasks.filter(t => t.status === 'Done').length;
    const tasksTotal = allTasks.length;

    // Goals
    const allGoals      = workspaces.flatMap(w => w.goals);
    const goalsCompleted = allGoals.filter(g => g.status === 'Completed').length;

    res.json({
      sessionsCompleted: completed.length,
      sessionsUpcoming:  upcoming.length,
      teachingHours:     +(teachingMins / 60).toFixed(1),
      learningHours:     +(learningMins / 60).toFixed(1),
      skillsTaught,
      skillsLearned,
      tasksCompleted:    tasksDone,
      tasksTotal,
      goalsCompleted,
      goalsTotal:        allGoals.length,
      activeWorkspaces:  workspaces.length,
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
