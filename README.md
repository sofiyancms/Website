# EduSphere — Educational Website

This repository contains a minimal educational website: tutorials, quizzes, authentication, simple admin endpoints and a rule-based chatbot.

## Features
- Signup / Login (JWT)
- Tutorials (CRUD)
- Quizzes (easy/medium/hard)
- Admin-protected routes (seed, stats)
- Simple rule-based AI endpoint

## Quick start (PowerShell)

1. Install dependencies

```powershell
npm install
```

2. Create `.env` (a sample is included). Set `MONGODB_URI` and `JWT_SECRET`.

3. Start MongoDB (if running locally) and run the server. To run detached from your terminal in Command Prompt you can use the Windows `start` command; otherwise run directly.

Command Prompt (detached):
```cmd
cd /d C:\Users\LENOVO\Desktop\Website
start "logivian" /B node backend/server.js
```

Or run directly (foreground):
```cmd
cd /d C:\Users\LENOVO\Desktop\Website
npm run dev
# or
npm start
```

4. Open http://localhost:3000

5. (Optional) Seed sample data:

GET http://localhost:4000/api/seed

## Notes
- Admin user seeded by `/api/seed` is `admin@example.com` / `adminpass`.
- The project serves the `public/` folder statically via the backend. Adjust `FRONTEND_URL` in `.env` if required.
