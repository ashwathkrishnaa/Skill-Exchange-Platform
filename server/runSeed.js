/**
 * Standalone seed script — run with: node runSeed.js
 * Seeds all demo data directly into Atlas (no HTTP server needed).
 */
require('dotenv').config();
const mongoose  = require('mongoose');
const bcrypt    = require('bcryptjs');

const User            = require('./models/User');
const ExchangeRequest = require('./models/ExchangeRequest');
const Message         = require('./models/Message');
const Session         = require('./models/Session');
const Workspace       = require('./models/Workspace');
const { USERS }         = require('./seedData');
const { seedRelations } = require('./seedRelations');

async function run() {
  console.log('Connecting to MongoDB Atlas...');
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected.');

  console.log('Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    ExchangeRequest.deleteMany({}),
    Message.deleteMany({}),
    Session.deleteMany({}),
    Workspace.deleteMany({}),
  ]);

  console.log('Hashing passwords and inserting users...');
  const usersWithHashes = await Promise.all(
    USERS.map(async (u) => ({ ...u, password: await bcrypt.hash(u.password, 12) }))
  );
  const users = await User.insertMany(usersWithHashes);
  console.log(`  ✓ ${users.length} users inserted`);

  console.log('Seeding exchanges, messages, sessions...');
  const { exchanges, sessions } = await seedRelations(users, ExchangeRequest, Message, Session);
  console.log(`  ✓ ${exchanges.length} exchanges inserted`);
  console.log(`  ✓ ${sessions.length} sessions inserted`);

  console.log('Creating workspaces for accepted exchanges...');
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
      goals: [{
        title: `Learn ${receiver.offeredSkills?.[0]?.name || 'new skill'}`,
        description: 'Master the fundamentals and build a real project.',
        skill: receiver.offeredSkills?.[0]?.name || '',
        targetLevel: 'Intermediate',
        status: 'In Progress',
        progress: 25,
      }],
      tasks: [
        { title: 'Complete first session',       status: 'Done',        assignedTo: ex.senderId },
        { title: 'Share learning resources',     status: 'In Progress', assignedTo: ex.receiverId },
        { title: 'Build a mini project together',status: 'Todo',        assignedTo: ex.senderId },
      ],
      notes: [{
        content: 'Great first session! Focus on fundamentals before moving to advanced topics.',
        createdBy: ex.senderId,
      }],
      resources: [{
        title: 'Official Documentation',
        url: 'https://developer.mozilla.org',
        type: 'link',
        addedBy: ex.senderId,
      }],
    });
  }
  console.log(`  ✓ ${accepted.length} workspaces created`);

  console.log('\n✅ Seed complete!');
  console.log('   Demo login → email: alex@demo.com  password: demo');
  await mongoose.disconnect();
}

run().catch(err => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
