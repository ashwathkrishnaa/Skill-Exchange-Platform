const { d, df } = require('./seedData');

// u = users array, returns all exchanges, messages, sessions to insert
async function seedRelations(users, ExchangeRequest, Message, Session) {
  const alex    = users[0]; // demo account
  const charlie = users[1]; // Figma ↔ React  (reciprocal with Alex)
  const maya    = users[2]; // Python ↔ Node.js (reciprocal with Alex)
  const sara    = users[3]; // Marketing ↔ React (wants React from Alex)
  const james   = users[4]; // Cybersecurity ↔ Python
  const priya   = users[5]; // Product Mgmt ↔ TypeScript (wants TypeScript from Alex)
  const liam    = users[6]; // Video Editing ↔ Node.js (wants Node from Alex)
  const aisha   = users[7]; // Spanish ↔ Python
  const ravi    = users[8]; // Guitar ↔ React (wants React from Alex)

  // ── EXCHANGES ──────────────────────────────────────────────────────────────
  const exchanges = await ExchangeRequest.insertMany([
    // [0] Alex ↔ Charlie — ACCEPTED (active, has sessions + chat)
    {
      senderId: alex._id, receiverId: charlie._id,
      message: "Hey Charlie! I saw your Figma skills and I'd love to learn from you. I can teach you React in return — we'd be a perfect match!",
      status: 'Accepted',
    },
    // [1] Maya → Alex — ACCEPTED (active, has sessions + chat)
    {
      senderId: maya._id, receiverId: alex._id,
      message: "Hi Alex! I teach Python and want to learn Node.js. Your profile is exactly what I need. Want to swap?",
      status: 'Accepted',
    },
    // [2] Sara → Alex — PENDING (in Alex's inbox)
    {
      senderId: sara._id, receiverId: alex._id,
      message: "Hey Alex! I can teach you Digital Marketing and SEO — super useful for side projects. In return I'd love to learn React from you. What do you think?",
      status: 'Pending',
    },
    // [3] Priya → Alex — PENDING (in Alex's inbox)
    {
      senderId: priya._id, receiverId: alex._id,
      message: "Hi! I'm a PM who wants to learn TypeScript. I can teach you Product Management, Agile, and User Research in return. Would love to connect!",
      status: 'Pending',
    },
    // [4] Alex → Liam — PENDING (Alex sent, waiting)
    {
      senderId: alex._id, receiverId: liam._id,
      message: "Hey Liam! Your video editing skills are amazing. I can teach you Node.js and React for your SaaS idea. Interested?",
      status: 'Pending',
    },
    // [5] Alex → Ravi — DECLINED (Alex sent, was declined)
    {
      senderId: alex._id, receiverId: ravi._id,
      message: "Hi Ravi! I'd love to learn some music theory and guitar basics. I can teach you React for your music platform!",
      status: 'Declined',
    },
    // [6] James → Maya — ACCEPTED (between other users, shows platform activity)
    {
      senderId: james._id, receiverId: maya._id,
      message: "Hi Maya! I need Python for security automation. I can teach you Cybersecurity and Linux in return.",
      status: 'Accepted',
    },
    // [7] Aisha → Maya — PENDING
    {
      senderId: aisha._id, receiverId: maya._id,
      message: "Hello Maya! I want to learn Python for data analysis. I can teach you Spanish or French in return!",
      status: 'Pending',
    },
    // [8] Ravi → Charlie — ACCEPTED (between other users)
    {
      senderId: ravi._id, receiverId: charlie._id,
      message: "Hey Charlie! I want to learn UI/UX Design for my music platform. I can teach you Guitar or Music Theory!",
      status: 'Accepted',
    },
  ]);

  // ── MESSAGES ───────────────────────────────────────────────────────────────

  // Exchange [0]: Alex ↔ Charlie (Figma ↔ React) — active chat
  await Message.insertMany([
    { exchangeId: exchanges[0]._id, type: 'system',  senderId: null,        content: '🎉 You and Charlie matched! Start planning your first session.', createdAt: d(10) },
    { exchangeId: exchanges[0]._id, type: 'text',    senderId: charlie._id, content: "Hey Alex! So excited to start. I've been wanting to learn React for ages.", createdAt: d(9) },
    { exchangeId: exchanges[0]._id, type: 'text',    senderId: alex._id,    content: "Same here! Your Figma work looks incredible. When are you free this Saturday?", createdAt: d(9) },
    { exchangeId: exchanges[0]._id, type: 'text',    senderId: charlie._id, content: "Saturday 10am works perfectly for me. Let's do Figma basics first — components and auto-layout.", createdAt: d(8) },
    { exchangeId: exchanges[0]._id, type: 'text',    senderId: alex._id,    content: "Perfect. I'll prep a React intro for our second session. Hooks and component structure.", createdAt: d(8) },
    { exchangeId: exchanges[0]._id, type: 'system',  senderId: null,        content: '📅 Session scheduled: "Figma Basics — Components & Auto-layout" on Saturday at 10:00.', createdAt: d(7) },
    { exchangeId: exchanges[0]._id, type: 'text',    senderId: charlie._id, content: "Just sent you the Figma file link. Have a look before Saturday so we can jump straight in.", createdAt: d(6) },
    { exchangeId: exchanges[0]._id, type: 'text',    senderId: alex._id,    content: "Opened it — this design system is really clean. Already learning just from looking at it 😄", createdAt: d(5) },
    { exchangeId: exchanges[0]._id, type: 'system',  senderId: null,        content: '✅ Session "Figma Basics — Components & Auto-layout" completed! Great work.', createdAt: d(3) },
    { exchangeId: exchanges[0]._id, type: 'text',    senderId: alex._id,    content: "That session was brilliant Charlie. Auto-layout finally makes sense. Ready for React next week?", createdAt: d(3) },
    { exchangeId: exchanges[0]._id, type: 'text',    senderId: charlie._id, content: "100%! I want to build a small portfolio site. Can we use that as the project?", createdAt: d(2) },
    { exchangeId: exchanges[0]._id, type: 'text',    senderId: alex._id,    content: "Great idea. Project-based is the best way to learn React. I'll set up a starter repo.", createdAt: d(2) },
    { exchangeId: exchanges[0]._id, type: 'system',  senderId: null,        content: '📅 Session scheduled: "React Intro — Components & Props" on Saturday at 10:00.', createdAt: d(1) },
  ]);

  // Exchange [1]: Maya → Alex (Python ↔ Node.js) — active chat
  await Message.insertMany([
    { exchangeId: exchanges[1]._id, type: 'system', senderId: null,       content: '🎉 You and Maya matched! Start planning your first session.', createdAt: d(14) },
    { exchangeId: exchanges[1]._id, type: 'text',   senderId: maya._id,   content: "Hi Alex! Really glad you accepted. I've been struggling to find someone who knows Node.js well.", createdAt: d(13) },
    { exchangeId: exchanges[1]._id, type: 'text',   senderId: alex._id,   content: "Happy to help! Python is on my list too. What do you want to build with Node?", createdAt: d(13) },
    { exchangeId: exchanges[1]._id, type: 'text',   senderId: maya._id,   content: "I want to deploy my ML models as REST APIs. FastAPI is great but I want to learn the JS ecosystem too.", createdAt: d(12) },
    { exchangeId: exchanges[1]._id, type: 'text',   senderId: alex._id,   content: "Perfect use case. We'll build an Express API together. And I want to learn Pandas for data work.", createdAt: d(12) },
    { exchangeId: exchanges[1]._id, type: 'system', senderId: null,       content: '📅 Session scheduled: "Node.js Fundamentals — Express & REST APIs" on Sunday at 10:00.', createdAt: d(11) },
    { exchangeId: exchanges[1]._id, type: 'system', senderId: null,       content: '✅ Session "Node.js Fundamentals — Express & REST APIs" completed! Great work.', createdAt: d(7) },
    { exchangeId: exchanges[1]._id, type: 'text',   senderId: maya._id,   content: "That was so helpful! I built my first Express route. Can we do middleware and auth next?", createdAt: d(7) },
    { exchangeId: exchanges[1]._id, type: 'text',   senderId: alex._id,   content: "Absolutely. JWT auth is the next logical step. And I loved the Pandas session — so much cleaner than JS arrays.", createdAt: d(6) },
    { exchangeId: exchanges[1]._id, type: 'system', senderId: null,       content: '📅 Session scheduled: "Python for Data — Pandas & Visualisation" on Thursday at 19:00.', createdAt: d(5) },
  ]);

  // ── SESSIONS ───────────────────────────────────────────────────────────────
  const sessions = await Session.insertMany([
    // Alex ↔ Charlie — completed session
    {
      exchangeId: exchanges[0]._id,
      teacherId:  charlie._id,
      learnerId:  alex._id,
      skill: 'Figma',
      title: 'Figma Basics — Components & Auto-layout',
      objective: 'Understand Figma components, variants, and auto-layout to build reusable UI elements.',
      date: d(3),
      startTime: '10:00', endTime: '11:00', duration: 60,
      meetingMode: 'Online',
      meetingLink: 'https://meet.google.com/abc-defg-hij',
      agenda: '1. Figma interface tour (10 min)\n2. Creating components (15 min)\n3. Variants and properties (15 min)\n4. Auto-layout deep dive (15 min)\n5. Q&A (5 min)',
      notes: 'Alex picked up auto-layout very quickly. Next session: design tokens and colour styles.',
      status: 'Completed',
    },
    // Alex ↔ Charlie — upcoming session
    {
      exchangeId: exchanges[0]._id,
      teacherId:  alex._id,
      learnerId:  charlie._id,
      skill: 'React',
      title: 'React Intro — Components & Props',
      objective: 'Build a simple React app from scratch. Understand JSX, components, and props.',
      date: df(3),
      startTime: '10:00', endTime: '11:00', duration: 60,
      meetingMode: 'Online',
      meetingLink: 'https://meet.google.com/xyz-uvwx-yz1',
      agenda: '1. What is React and why use it (5 min)\n2. JSX syntax (10 min)\n3. Functional components (15 min)\n4. Props and data flow (15 min)\n5. Build a card component together (15 min)',
      status: 'Confirmed',
    },
    // Maya ↔ Alex — completed session
    {
      exchangeId: exchanges[1]._id,
      teacherId:  alex._id,
      learnerId:  maya._id,
      skill: 'Node.js',
      title: 'Node.js Fundamentals — Express & REST APIs',
      objective: 'Build a working REST API with Express. Understand routes, middleware, and JSON responses.',
      date: d(7),
      startTime: '10:00', endTime: '11:00', duration: 60,
      meetingMode: 'Online',
      meetingLink: 'https://meet.google.com/nod-ejs1-api',
      agenda: '1. Node.js runtime overview (5 min)\n2. Setting up Express (10 min)\n3. GET and POST routes (20 min)\n4. Middleware basics (15 min)\n5. Testing with Postman (10 min)',
      notes: 'Maya built her first API endpoint. Very quick learner. Next: JWT auth and MongoDB.',
      status: 'Completed',
    },
    // Maya ↔ Alex — upcoming session
    {
      exchangeId: exchanges[1]._id,
      teacherId:  maya._id,
      learnerId:  alex._id,
      skill: 'Python',
      title: 'Python for Data — Pandas & Visualisation',
      objective: 'Load, clean, and visualise a real dataset using Pandas and Matplotlib.',
      date: df(2),
      startTime: '19:00', endTime: '20:00', duration: 60,
      meetingMode: 'Online',
      meetingLink: 'https://meet.google.com/py-pandas-viz',
      agenda: '1. Pandas DataFrames overview (10 min)\n2. Loading and inspecting data (10 min)\n3. Cleaning and filtering (15 min)\n4. Groupby and aggregations (10 min)\n5. Matplotlib charts (15 min)',
      status: 'Confirmed',
    },
    // James ↔ Maya — upcoming
    {
      exchangeId: exchanges[6]._id,
      teacherId:  maya._id,
      learnerId:  james._id,
      skill: 'Python',
      title: 'Python for Security Automation',
      objective: 'Write Python scripts to automate common security tasks.',
      date: df(5),
      startTime: '18:00', endTime: '19:00', duration: 60,
      meetingMode: 'Online',
      meetingLink: 'https://meet.google.com/sec-py-auto',
      status: 'Confirmed',
    },
  ]);

  return { exchanges, sessions };
}

module.exports = { seedRelations };
