// Demo users — index 0 is the main demo account (Alex Rivera)
const d = (daysAgo) => new Date(Date.now() - daysAgo * 86400000);
const df = (daysFromNow) => new Date(Date.now() + daysFromNow * 86400000);

const USERS = [
  // 0 — MAIN DEMO ACCOUNT
  {
    name: 'Alex Rivera',
    email: 'alex@demo.com',
    password: 'demo',
    bio: 'Full-stack developer with 4 years of experience. I love building products and teaching what I know. Currently levelling up my design skills to become a better product engineer.',
    offeredSkills: [
      { name: 'React', category: 'Programming', level: 'Expert', description: 'React 18, hooks, context, Zustand, Tailwind', yearsExp: 4 },
      { name: 'Node.js', category: 'Programming', level: 'Advanced', description: 'Express, REST APIs, MongoDB, JWT auth', yearsExp: 3 },
      { name: 'TypeScript', category: 'Programming', level: 'Intermediate', description: 'Types, generics, utility types', yearsExp: 2 },
    ],
    desiredSkills: [
      { name: 'Figma', category: 'Design', level: 'Beginner', description: 'Want to design my own UIs properly', yearsExp: 0 },
      { name: 'UI/UX Design', category: 'Design', level: 'Beginner', description: 'Design systems, user research basics', yearsExp: 0 },
      { name: 'Python', category: 'Programming', level: 'Intermediate', description: 'Data analysis and automation scripts', yearsExp: 1 },
    ],
    learningStyle: 'Project-based',
    sessionDuration: 60,
    meetingMode: 'Online',
    timezone: 'Asia/Kolkata',
    availability: [
      { day: 'Saturday', startTime: '10:00', endTime: '13:00' },
      { day: 'Sunday',   startTime: '10:00', endTime: '13:00' },
      { day: 'Wednesday', startTime: '19:00', endTime: '21:00' },
    ],
    reputation: { teaching: 4.7, communication: 4.8, reliability: 4.9, knowledge: 4.8, collaboration: 4.6, reviewCount: 14 },
    timeCredits: 3.5,
    badges: ['🔥 Consistent Teacher', '🎯 Project Helper'],
    notifications: [
      { type: 'exchange_request', message: '🔔 Sara Khan sent you a skill exchange request!', read: false, createdAt: d(1) },
      { type: 'session_scheduled', message: '📅 Session "Figma Basics" scheduled with Charlie Davis on Saturday at 10:00.', read: false, createdAt: d(2) },
      { type: 'exchange_accepted', message: '✅ Maya Patel accepted your exchange request!', read: true, createdAt: d(3) },
    ],
  },

  // 1 — Charlie Davis (teaches Figma, wants React — perfect reciprocal match with Alex)
  {
    name: 'Charlie Davis',
    email: 'charlie@demo.com',
    password: 'demo',
    bio: 'Senior UI/UX Designer at a fintech startup. 5 years in Figma, design systems, and user research. Trying to learn React so I can prototype my own ideas without waiting for devs.',
    offeredSkills: [
      { name: 'Figma', category: 'Design', level: 'Expert', description: 'Components, auto-layout, prototyping, design systems', yearsExp: 5 },
      { name: 'UI/UX Design', category: 'Design', level: 'Expert', description: 'User research, wireframing, usability testing', yearsExp: 5 },
      { name: 'Illustration', category: 'Design', level: 'Intermediate', description: 'Vector illustration, icon design', yearsExp: 3 },
    ],
    desiredSkills: [
      { name: 'React', category: 'Programming', level: 'Beginner', description: 'Want to build interactive prototypes', yearsExp: 0 },
      { name: 'TypeScript', category: 'Programming', level: 'Beginner', description: 'Type safety for my side projects', yearsExp: 0 },
    ],
    learningStyle: 'Visual',
    sessionDuration: 60,
    meetingMode: 'Online',
    timezone: 'Asia/Kolkata',
    availability: [
      { day: 'Saturday', startTime: '10:00', endTime: '13:00' },
      { day: 'Tuesday',  startTime: '19:00', endTime: '21:00' },
    ],
    reputation: { teaching: 4.9, communication: 4.8, reliability: 4.7, knowledge: 4.9, collaboration: 4.8, reviewCount: 22 },
    timeCredits: 1.0,
    badges: ['🏅 Reliable Mentor', '🧠 Community Expert'],
  },

  // 2 — Maya Patel (teaches Python, wants Node.js)
  {
    name: 'Maya Patel',
    email: 'maya@demo.com',
    password: 'demo',
    bio: 'Data scientist with 3 years of Python experience. I work on ML pipelines and data visualisation. Looking to learn backend web dev to deploy my models as APIs.',
    offeredSkills: [
      { name: 'Python', category: 'Programming', level: 'Expert', description: 'Pandas, NumPy, scikit-learn, FastAPI', yearsExp: 3 },
      { name: 'Data Analysis', category: 'Programming', level: 'Advanced', description: 'EDA, visualisation, statistical analysis', yearsExp: 3 },
      { name: 'Machine Learning', category: 'Programming', level: 'Intermediate', description: 'Supervised learning, model evaluation', yearsExp: 2 },
    ],
    desiredSkills: [
      { name: 'Node.js', category: 'Programming', level: 'Beginner', description: 'Want to build REST APIs for my ML models', yearsExp: 0 },
      { name: 'React', category: 'Programming', level: 'Beginner', description: 'Build dashboards for my data projects', yearsExp: 0 },
    ],
    learningStyle: 'Hands-on',
    sessionDuration: 60,
    meetingMode: 'Online',
    timezone: 'Asia/Kolkata',
    availability: [
      { day: 'Sunday',   startTime: '10:00', endTime: '13:00' },
      { day: 'Thursday', startTime: '19:00', endTime: '21:00' },
    ],
    reputation: { teaching: 4.6, communication: 4.7, reliability: 4.8, knowledge: 4.9, collaboration: 4.5, reviewCount: 18 },
    timeCredits: 2.0,
    badges: ['🏅 Reliable Mentor'],
  },

  // 3 — Sara Khan (teaches Digital Marketing, wants React)
  {
    name: 'Sara Khan',
    email: 'sara@demo.com',
    password: 'demo',
    bio: 'Growth marketer with 4 years of experience running campaigns for SaaS startups. I want to learn React to build my own landing pages and stop paying developers for simple changes.',
    offeredSkills: [
      { name: 'Digital Marketing', category: 'Business', level: 'Expert', description: 'SEO, paid ads, email campaigns, analytics', yearsExp: 4 },
      { name: 'Content Strategy', category: 'Business', level: 'Advanced', description: 'Content calendars, copywriting, brand voice', yearsExp: 4 },
      { name: 'SEO', category: 'Business', level: 'Expert', description: 'On-page, off-page, technical SEO', yearsExp: 3 },
    ],
    desiredSkills: [
      { name: 'React', category: 'Programming', level: 'Beginner', description: 'Build and edit my own landing pages', yearsExp: 0 },
      { name: 'Node.js', category: 'Programming', level: 'Beginner', description: 'Simple backend for my tools', yearsExp: 0 },
    ],
    learningStyle: 'Project-based',
    sessionDuration: 45,
    meetingMode: 'Online',
    timezone: 'Asia/Kolkata',
    availability: [
      { day: 'Saturday', startTime: '14:00', endTime: '17:00' },
      { day: 'Monday',   startTime: '19:00', endTime: '21:00' },
    ],
    reputation: { teaching: 4.5, communication: 4.9, reliability: 4.6, knowledge: 4.7, collaboration: 4.8, reviewCount: 16 },
    timeCredits: 0.5,
    badges: ['🎯 Project Helper'],
  },

  // 4 — James Okafor (teaches Cybersecurity, wants Python)
  {
    name: 'James Okafor',
    email: 'james@demo.com',
    password: 'demo',
    bio: 'Cybersecurity engineer specialising in penetration testing and threat modelling. I want to learn Python to automate my security scripts and build custom tooling.',
    offeredSkills: [
      { name: 'Cybersecurity', category: 'Tech', level: 'Expert', description: 'Pen testing, OWASP, threat modelling, CTFs', yearsExp: 6 },
      { name: 'Linux', category: 'Tech', level: 'Expert', description: 'Shell scripting, system administration', yearsExp: 6 },
      { name: 'Networking', category: 'Tech', level: 'Advanced', description: 'TCP/IP, firewalls, VPNs, Wireshark', yearsExp: 5 },
    ],
    desiredSkills: [
      { name: 'Python', category: 'Programming', level: 'Intermediate', description: 'Automate security scripts and tooling', yearsExp: 1 },
      { name: 'Machine Learning', category: 'Programming', level: 'Beginner', description: 'Anomaly detection for security', yearsExp: 0 },
    ],
    learningStyle: 'Hands-on',
    sessionDuration: 60,
    meetingMode: 'Online',
    timezone: 'UTC',
    availability: [
      { day: 'Friday',   startTime: '18:00', endTime: '21:00' },
      { day: 'Saturday', startTime: '15:00', endTime: '18:00' },
    ],
    reputation: { teaching: 4.4, communication: 4.3, reliability: 4.7, knowledge: 4.9, collaboration: 4.2, reviewCount: 9 },
    timeCredits: 0,
    badges: [],
  },

  // 5 — Priya Sharma (teaches Agile/Product, wants TypeScript)
  {
    name: 'Priya Sharma',
    email: 'priya@demo.com',
    password: 'demo',
    bio: 'Product manager at a Series B startup. I run sprints, write PRDs, and obsess over user feedback. I want to learn TypeScript so I can read the codebase and contribute small fixes.',
    offeredSkills: [
      { name: 'Product Management', category: 'Business', level: 'Expert', description: 'Roadmaps, PRDs, sprint planning, OKRs', yearsExp: 5 },
      { name: 'Agile / Scrum', category: 'Business', level: 'Expert', description: 'Scrum master, sprint ceremonies, retrospectives', yearsExp: 5 },
      { name: 'User Research', category: 'Design', level: 'Advanced', description: 'Interviews, surveys, usability testing', yearsExp: 4 },
    ],
    desiredSkills: [
      { name: 'TypeScript', category: 'Programming', level: 'Beginner', description: 'Read and contribute to the codebase', yearsExp: 0 },
      { name: 'Figma', category: 'Design', level: 'Intermediate', description: 'Create wireframes without a designer', yearsExp: 1 },
    ],
    learningStyle: 'Discussion',
    sessionDuration: 45,
    meetingMode: 'Either',
    timezone: 'Asia/Kolkata',
    availability: [
      { day: 'Wednesday', startTime: '19:00', endTime: '21:00' },
      { day: 'Sunday',    startTime: '11:00', endTime: '13:00' },
    ],
    reputation: { teaching: 4.8, communication: 4.9, reliability: 4.8, knowledge: 4.7, collaboration: 4.9, reviewCount: 25 },
    timeCredits: 4.0,
    badges: ['🏅 Reliable Mentor', '🔥 Consistent Teacher', '🧠 Community Expert'],
  },

  // 6 — Liam Chen (teaches Video Editing, wants Node.js)
  {
    name: 'Liam Chen',
    email: 'liam@demo.com',
    password: 'demo',
    bio: 'Freelance video editor and motion graphics designer. I create content for YouTube channels and brands. I want to build a SaaS tool for video creators and need backend skills.',
    offeredSkills: [
      { name: 'Video Editing', category: 'Design', level: 'Expert', description: 'Premiere Pro, DaVinci Resolve, colour grading', yearsExp: 5 },
      { name: 'Motion Graphics', category: 'Design', level: 'Advanced', description: 'After Effects, animations, title sequences', yearsExp: 4 },
      { name: 'YouTube Growth', category: 'Business', level: 'Intermediate', description: 'Thumbnails, SEO, audience retention', yearsExp: 3 },
    ],
    desiredSkills: [
      { name: 'Node.js', category: 'Programming', level: 'Beginner', description: 'Backend for my SaaS idea', yearsExp: 0 },
      { name: 'React', category: 'Programming', level: 'Beginner', description: 'Frontend for my SaaS idea', yearsExp: 0 },
    ],
    learningStyle: 'Visual',
    sessionDuration: 60,
    meetingMode: 'Online',
    timezone: 'UTC',
    availability: [
      { day: 'Saturday', startTime: '10:00', endTime: '13:00' },
      { day: 'Sunday',   startTime: '14:00', endTime: '17:00' },
    ],
    reputation: { teaching: 4.3, communication: 4.5, reliability: 4.4, knowledge: 4.6, collaboration: 4.3, reviewCount: 7 },
    timeCredits: 0,
    badges: [],
  },

  // 7 — Aisha Nwosu (teaches Spanish, wants Data Analysis)
  {
    name: 'Aisha Nwosu',
    email: 'aisha@demo.com',
    password: 'demo',
    bio: 'Language teacher and translator. I am fluent in Spanish, French, and Yoruba. I want to learn data analysis to understand my students better and track learning outcomes.',
    offeredSkills: [
      { name: 'Spanish', category: 'Language', level: 'Expert', description: 'Conversational, business, DELE exam prep', yearsExp: 8 },
      { name: 'French', category: 'Language', level: 'Advanced', description: 'Conversational and written French', yearsExp: 6 },
      { name: 'Teaching', category: 'Business', level: 'Expert', description: 'Curriculum design, lesson planning', yearsExp: 8 },
    ],
    desiredSkills: [
      { name: 'Data Analysis', category: 'Programming', level: 'Beginner', description: 'Track and visualise student progress', yearsExp: 0 },
      { name: 'Python', category: 'Programming', level: 'Beginner', description: 'Automate repetitive admin tasks', yearsExp: 0 },
    ],
    learningStyle: 'Theory-first',
    sessionDuration: 45,
    meetingMode: 'Either',
    timezone: 'UTC',
    availability: [
      { day: 'Monday',    startTime: '18:00', endTime: '20:00' },
      { day: 'Wednesday', startTime: '18:00', endTime: '20:00' },
      { day: 'Saturday',  startTime: '09:00', endTime: '12:00' },
    ],
    reputation: { teaching: 5.0, communication: 4.9, reliability: 5.0, knowledge: 4.8, collaboration: 4.9, reviewCount: 31 },
    timeCredits: 6.0,
    badges: ['🏅 Reliable Mentor', '🔥 Consistent Teacher', '🧠 Community Expert', '🎯 Project Helper'],
  },

  // 8 — Ravi Menon (teaches Guitar, wants React)
  {
    name: 'Ravi Menon',
    email: 'ravi@demo.com',
    password: 'demo',
    bio: 'Musician and music producer. I play guitar, produce beats, and teach music theory online. I want to build my own music learning platform and need to learn React for the frontend.',
    offeredSkills: [
      { name: 'Guitar', category: 'Music', level: 'Expert', description: 'Classical, fingerstyle, music theory', yearsExp: 10 },
      { name: 'Music Production', category: 'Music', level: 'Advanced', description: 'Ableton, mixing, mastering, sound design', yearsExp: 6 },
      { name: 'Music Theory', category: 'Music', level: 'Expert', description: 'Harmony, composition, ear training', yearsExp: 10 },
    ],
    desiredSkills: [
      { name: 'React', category: 'Programming', level: 'Beginner', description: 'Build my music learning platform', yearsExp: 0 },
      { name: 'UI/UX Design', category: 'Design', level: 'Beginner', description: 'Design the platform myself', yearsExp: 0 },
    ],
    learningStyle: 'Hands-on',
    sessionDuration: 60,
    meetingMode: 'Online',
    timezone: 'Asia/Kolkata',
    availability: [
      { day: 'Sunday',   startTime: '10:00', endTime: '13:00' },
      { day: 'Thursday', startTime: '18:00', endTime: '20:00' },
    ],
    reputation: { teaching: 4.7, communication: 4.6, reliability: 4.5, knowledge: 4.9, collaboration: 4.7, reviewCount: 19 },
    timeCredits: 1.5,
    badges: ['🔥 Consistent Teacher'],
  },
];

module.exports = { USERS, d, df };
