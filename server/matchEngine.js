/**
 * Intelligent Skill Matching Engine
 * Scores two users on multiple dimensions and returns a 0-100 match score
 * with a plain-language explanation and a transparent breakdown.
 *
 * This is a rule-based weighted algorithm — NOT a neural network or LLM.
 * Weights are documented and adjustable.
 */

const WEIGHTS = {
  skillCompat:   0.40,
  availability:  0.20,
  levelCompat:   0.15,
  learningStyle: 0.10,
  meetingMode:   0.05,
  reputation:    0.10,
};

const LEVEL_ORDER = { Beginner: 1, Intermediate: 2, Advanced: 3, Expert: 4 };

function skillCompatScore(userA, userB) {
  const aOffers  = userA.offeredSkills.map(s => s.name.toLowerCase());
  const aDesires = userA.desiredSkills.map(s => s.name.toLowerCase());
  const bOffers  = userB.offeredSkills.map(s => s.name.toLowerCase());
  const bDesires = userB.desiredSkills.map(s => s.name.toLowerCase());

  const aTeachesBWants = aOffers.filter(s => bDesires.includes(s));
  const bTeachesAWants = bOffers.filter(s => aDesires.includes(s));

  const maxPossible = Math.max(aDesires.length + bDesires.length, 1);
  const matched     = aTeachesBWants.length + bTeachesAWants.length;

  return {
    score: Math.min(matched / maxPossible, 1),
    aTeachesBWants,
    bTeachesAWants,
  };
}

function availabilityScore(userA, userB) {
  if (!userA.availability?.length || !userB.availability?.length) return { score: 0, slots: [] };

  const overlaps = [];
  for (const slotA of userA.availability) {
    for (const slotB of userB.availability) {
      if (slotA.day !== slotB.day) continue;
      const start = slotA.startTime > slotB.startTime ? slotA.startTime : slotB.startTime;
      const end   = slotA.endTime   < slotB.endTime   ? slotA.endTime   : slotB.endTime;
      if (start < end) overlaps.push({ day: slotA.day, start, end });
    }
  }

  const score = overlaps.length > 0 ? Math.min(overlaps.length / 3, 1) : 0;
  return { score, slots: overlaps.slice(0, 3) };
}

function levelCompatScore(userA, userB) {
  let total = 0, count = 0;
  for (const desired of userA.desiredSkills) {
    const offered = userB.offeredSkills.find(
      s => s.name.toLowerCase() === desired.name.toLowerCase()
    );
    if (!offered) continue;
    const teacherLevel = LEVEL_ORDER[offered.level] || 1;
    const learnerLevel = LEVEL_ORDER[desired.level] || 1;
    const diff = teacherLevel - learnerLevel;
    total += diff >= 1 ? 1 : diff === 0 ? 0.5 : 0;
    count++;
  }
  for (const desired of userB.desiredSkills) {
    const offered = userA.offeredSkills.find(
      s => s.name.toLowerCase() === desired.name.toLowerCase()
    );
    if (!offered) continue;
    const teacherLevel = LEVEL_ORDER[offered.level] || 1;
    const learnerLevel = LEVEL_ORDER[desired.level] || 1;
    const diff = teacherLevel - learnerLevel;
    total += diff >= 1 ? 1 : diff === 0 ? 0.5 : 0;
    count++;
  }
  return count > 0 ? total / count : 0.5;
}

function learningStyleScore(userA, userB) {
  if (!userA.learningStyle || !userB.learningStyle) return 0.5;
  return userA.learningStyle === userB.learningStyle ? 1 : 0.4;
}

function meetingModeScore(userA, userB) {
  const a = userA.meetingMode || 'Either';
  const b = userB.meetingMode || 'Either';
  if (a === 'Either' || b === 'Either') return 1;
  return a === b ? 1 : 0;
}

function reputationScore(userB) {
  const r = userB.reputation;
  if (!r || r.reviewCount === 0) return 0.5;
  const avg = (r.teaching + r.communication + r.reliability + r.knowledge + r.collaboration) / 5;
  return avg / 5;
}

function buildExplanation(userA, userB, skillResult, availResult) {
  const parts = [];

  if (skillResult.bTeachesAWants.length > 0) {
    parts.push(`${userB.name} teaches ${skillResult.bTeachesAWants.join(', ')} which you want to learn`);
  }
  if (skillResult.aTeachesBWants.length > 0) {
    parts.push(`you teach ${skillResult.aTeachesBWants.join(', ')} which ${userB.name} wants to learn`);
  }
  if (availResult.slots.length > 0) {
    const s = availResult.slots[0];
    parts.push(`both available ${s.day} ${s.start}–${s.end}`);
  }
  if (userA.meetingMode === userB.meetingMode && userA.meetingMode !== 'Either') {
    parts.push(`both prefer ${userA.meetingMode} sessions`);
  }

  return parts.length > 0
    ? `Strong match because ${parts.join(', ')}.`
    : `Potential match based on complementary skill profiles.`;
}

function computeMatch(userA, userB) {
  const skillResult = skillCompatScore(userA, userB);
  const availResult = availabilityScore(userA, userB);
  const levelScore  = levelCompatScore(userA, userB);
  const styleScore  = learningStyleScore(userA, userB);
  const modeScore   = meetingModeScore(userA, userB);
  const repScore    = reputationScore(userB);

  const raw =
    skillResult.score * WEIGHTS.skillCompat +
    availResult.score * WEIGHTS.availability +
    levelScore        * WEIGHTS.levelCompat  +
    styleScore        * WEIGHTS.learningStyle +
    modeScore         * WEIGHTS.meetingMode  +
    repScore          * WEIGHTS.reputation;

  const percentage = Math.round(raw * 100);

  return {
    userId:      userB._id,
    score:       percentage,
    explanation: buildExplanation(userA, userB, skillResult, availResult),
    commonSlots: availResult.slots,
    teaches:     skillResult.bTeachesAWants,
    learns:      skillResult.aTeachesBWants,
    breakdown: {
      skillCompat:   Math.round(skillResult.score * 100),
      availability:  Math.round(availResult.score * 100),
      levelCompat:   Math.round(levelScore * 100),
      learningStyle: Math.round(styleScore * 100),
      meetingMode:   Math.round(modeScore * 100),
      reputation:    Math.round(repScore * 100),
    },
  };
}

module.exports = { computeMatch };
