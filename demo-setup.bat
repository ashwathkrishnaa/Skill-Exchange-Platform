@echo off
echo Starting servers and seeding data...
start cmd /k "cd server && node index.js"
timeout /t 3
curl -X POST http://localhost:5000/seed
echo Data seeded! Login with admin@skill.ex / admin or student1@college.edu / password
echo Client: cd client && npm run dev
pause
