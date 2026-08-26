/**
 * AI Features — modular, with rule-based fallback when no API key is set.
 * All routes are authenticated. No API keys are ever exposed to the frontend.
 */
const router = require('express').Router();
const auth   = require('../middleware/auth');

// ── Helpers ───────────────────────────────────────────────────────────────────

function ruleBasedLearningPlan(goal, currentLevel, targetLevel, weeks = 4) {
  const levelSteps = {
    Beginner:     ['Fundamentals & Setup', 'Core Concepts', 'Hands-on Practice', 'Build a Mini Project'],
    Intermediate: ['Review Fundamentals', 'Advanced Concepts', 'Real-world Application', 'Portfolio Project'],
    Advanced:     ['Deep Dive Topics', 'Performance & Best Practices', 'Architecture Patterns', 'Teach Someone Else'],
    Expert:       ['Cutting-edge Topics', 'Open Source Contribution', 'Mentoring', 'Conference Talk / Article'],
  };
  const steps = levelSteps[targetLevel] || levelSteps.Intermediate;
  return Array.from({ length: Math.min(weeks, steps.length) }, (_, i) => ({
    week: i + 1,
    topic: steps[i],
    description: `Focus on ${steps[i].toLowerCase()} for ${goal}.`,
    tasks: [`Study ${steps[i]}`, `Practice with exercises`, `Review and reflect`],
  }));
}

function ruleBasedSessionPlan(objective, durationMins = 60) {
  const segments = [
    { label: 'Recap & warm-up',    pct: 0.15 },
    { label: 'Main concept',       pct: 0.30 },
    { label: 'Hands-on practice',  pct: 0.35 },
    { label: 'Q&A',                pct: 0.12 },
    { label: 'Next steps',         pct: 0.08 },
  ];
  let elapsed = 0;
  return segments.map(s => {
    const mins = Math.round(s.pct * durationMins);
    const item = { label: s.label, minutes: mins, startMin: elapsed };
    elapsed += mins;
    return item;
  });
}

function ruleBasedSessionSummary(sessionTitle, skill, notes) {
  return {
    learned:    `Covered core concepts of ${skill} during "${sessionTitle}".`,
    practice:   `Continue practising the exercises from today's session.`,
    tasks:      [`Review today's notes`, `Complete the practice exercise`, `Prepare questions for next session`],
    nextTopic:  `Next: build on today's ${skill} foundation with a hands-on project.`,
    generatedBy: 'rule-based',
  };
}

// ── Routes ────────────────────────────────────────────────────────────────────

// POST /ai/learning-plan
// Body: { goal, skill, currentLevel, targetLevel, weeks }
router.post('/ai/learning-plan', auth, async (req, res) => {
  try {
    const { goal, skill, currentLevel = 'Beginner', targetLevel = 'Intermediate', weeks = 4 } = req.body;
    if (!goal || !skill) return res.status(400).json({ error: 'goal and skill required' });

    // If OpenAI key is configured, use it; otherwise fall back to rule-based
    if (process.env.OPENAI_API_KEY) {
      // Placeholder for real OpenAI call — keeps integration modular
      // const { OpenAI } = require('openai');
      // const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      // ... call and return
    }

    const plan = ruleBasedLearningPlan(goal, currentLevel, targetLevel, parseInt(weeks));
    res.json({ plan, skill, goal, generatedBy: 'rule-based' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /ai/session-plan
// Body: { objective, durationMins, skill }
router.post('/ai/session-plan', auth, async (req, res) => {
  try {
    const { objective, durationMins = 60, skill } = req.body;
    if (!objective) return res.status(400).json({ error: 'objective required' });

    if (process.env.OPENAI_API_KEY) {
      // Placeholder for real OpenAI call
    }

    const agenda = ruleBasedSessionPlan(objective, parseInt(durationMins));
    res.json({ agenda, objective, skill, generatedBy: 'rule-based' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /ai/session-summary
// Body: { sessionTitle, skill, notes, objective }
router.post('/ai/session-summary', auth, async (req, res) => {
  try {
    const { sessionTitle, skill, notes = '', objective = '' } = req.body;
    if (!sessionTitle || !skill) return res.status(400).json({ error: 'sessionTitle and skill required' });

    if (process.env.OPENAI_API_KEY) {
      // Placeholder for real OpenAI call
    }

    const summary = ruleBasedSessionSummary(sessionTitle, skill, notes);
    res.json(summary);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
