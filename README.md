# AI-Powered Interview Preparation Platform

Full-stack MERN-style mock interview platform with AI-driven questions, scoring, and feedback.

## Tech Stack

- **Frontend**: React (Vite), React Router, Axios, Tailwind CSS, Context API
- **Backend**: Node.js, Express.js, MongoDB (Mongoose), JWT Auth, bcrypt, dotenv
- **AI**: OpenAI Chat Completions API (GPT-4 family)

## Folder Structure

- `backend` – Node/Express API, Mongo models, OpenAI integration
- `frontend` – React SPA (Vite + Tailwind) for UI

> The old `server` folder (if present) is an earlier copy of the backend and can be deleted safely.

---

## Backend (`backend`)

### Install & Run

```bash
cd backend
npm install
cp .env.example .env   # On Windows, copy manually
npm run dev
```

The API will run on `http://localhost:5000` by default.

### Environment Variables

See `.env.example`:

- `PORT` – API port (default: 5000)
- `MONGODB_URI` – MongoDB Atlas connection string
- `MONGODB_DB_NAME` – Database name (e.g. `ai-interview`)
- `JWT_SECRET` – Secret for signing JWTs
- `OPENAI_API_KEY` – Your OpenAI API key (kept on backend only)
- `OPENAI_MODEL` – Model name (e.g. `gpt-4o-mini`)
- `CLIENT_ORIGIN` – Frontend URL (e.g. `http://localhost:5173`)
- `NODE_ENV` – `development` or `production`

### Main Files

- `server.js` – Express app, routes, CORS, rate limiting
- `config/db.js` – MongoDB connection (Mongoose)
- `models/User.js` – User schema (`name`, `email`, `password`, `role`)
- `models/InterviewSession.js` – Session schema with `conversationHistory`, `answers`, `score`, `feedback`, `strengths`, `weaknesses`
- `models/Question.js` – Optional static question bank
- `middleware/authMiddleware.js` – JWT-based auth using HTTP-only cookie
- `middleware/errorMiddleware.js` – 404 + error handler
- `utils/generateToken.js` – Generates JWT and sets HTTP-only cookie
- `utils/openaiClient.js` – OpenAI client + prompt builder
- `controllers/authController.js` – `register`, `login`, `profile`, `logout`
- `controllers/interviewController.js` – `startInterview`, `answerQuestion`, `getHistory`, `getInterviewById`
- `controllers/questionController.js` – Admin question CRUD
- `routes/authRoutes.js`, `routes/interviewRoutes.js`, `routes/questionRoutes.js`

### API Routes

All routes are prefixed with `/api`.

#### Auth

- `POST /api/auth/register` – Register, hash password, set JWT cookie
- `POST /api/auth/login` – Login with email/password, set JWT cookie
- `POST /api/auth/logout` – Clear JWT cookie
- `GET /api/auth/profile` – Get current user (protected)

#### Interview

- `POST /api/interview/start` – Create a session, call OpenAI for first question
- `POST /api/interview/answer` – Send answer, AI returns score + feedback + next question, session updated
- `GET /api/interview/history` – List past sessions for user
- `GET /api/interview/:id` – Get full session details

#### Admin (optional)

- `POST /api/questions` – Create question (admin only)
- `GET /api/questions` – List questions (admin only)

---

## Frontend (`frontend`)

### Install & Run

```bash
cd frontend
npm install
cp .env.example .env   # On Windows, copy manually
npm run dev
```

The app will run on `http://localhost:5173` by default.

### Environment Variables

See `.env.example`:

- `VITE_API_BASE_URL` – API base URL (e.g. `http://localhost:5000`)

### Key Files & Structure

- `index.html` – Root HTML
- `vite.config.mjs` – Vite config with React SWC
- `tailwind.config.cjs`, `postcss.config.cjs` – Tailwind + PostCSS
- `src/styles/index.css` – Tailwind base + custom styles (glassmorphism, buttons, chat scrollbars)
- `src/main.jsx` – React root, wraps app with `AuthProvider`, `InterviewProvider`, and `BrowserRouter`
- `src/App.jsx` – Routes & layout

#### Context & Hooks

- `src/context/AuthContext.jsx` – Holds `user`, `loading`, `login`, `register`, `logout` (uses `/api/auth` with cookies)
- `src/context/InterviewContext.jsx` – Holds `currentSession` info
- `src/hooks/useAuth.js` – Access auth context
- `src/hooks/useInterview.js` – Access interview context
- `src/services/api.js` – Axios instance with `withCredentials` and `VITE_API_BASE_URL`

#### Pages

- `LandingPage` – Marketing-style landing, CTA to register/start interview
- `LoginPage` – Login form calling `/api/auth/login`
- `RegisterPage` – Registration calling `/api/auth/register`
- `DashboardPage` – Stats (total interviews, average score, best domain, recent activity)
- `InterviewSetupPage` – Choose domain + difficulty, starts session via `/api/interview/start`
- `InterviewPage` – Live chat-style UI (chat bubbles, loading indicator, auto-scroll, input disabled while AI responds)
- `ResultPage` – Summary for a specific session (`/api/interview/:id`)
- `HistoryPage` – List of past sessions with links to results

#### Components

- `Navbar` – Top nav with auth-aware links and logout
- `ChatMessage` – Chat bubble with user/assistant styling
- `ChatInput` – Textarea + send button, Enter-to-send, disabled while awaiting AI
- `StatsCard` – Reusable metric card for dashboard/result

### Frontend Auth & Routing

- JWT is stored in **HTTP-only cookie**; frontend never reads the token directly.
- `AuthContext` calls `/api/auth/profile` on load to restore session.
- Protected routes are implemented via `PrivateRoute` in `App.jsx` and redirect to `/login` when unauthenticated.

---

## AI Interview Flow (Backend)

1. User selects **domain** and **difficulty**.
2. Backend calls OpenAI with a system prompt and a user message to generate the **first question**.
3. `InterviewSession` is created in MongoDB and stores:
   - `user`, `domain`, `difficulty`
   - `conversationHistory` (system, questions, answers)
   - `answers` array (question, answer, per-answer score)
4. For each answer:
   - Backend builds a structured evaluation prompt with question, answer, domain, difficulty.
   - Sends it to OpenAI; expects strict JSON with `score`, `strengths`, `weaknesses`, `improvements`, `nextQuestion`.
   - Updates `answers`, recomputes average `score`, and stores `feedback`, `strengths`, `weaknesses`.
5. Frontend displays:
   - Chat-style feedback and next question
   - Final summary page with aggregate score and insights.

If OpenAI is not configured, the backend uses reasonable fallback text so you can develop the flow without an API key.

---

## Security & Best Practices

- Passwords hashed with **bcrypt**.
- JWT tokens stored in **HTTP-only cookies**.
- CORS restricted to `CLIENT_ORIGIN` and `credentials: true`.
- Basic rate limiting via `express-rate-limit` on auth/interview routes.
- Environment variables are never exposed in frontend builds.

---

## Deployment Notes

- **Backend**: Deploy to Render / similar Node host.
  - Set env vars from `.env.example`.
  - Ensure `CLIENT_ORIGIN` is set to your Vercel frontend URL.
- **Frontend**: Deploy to Vercel.
  - Set `VITE_API_BASE_URL` to your backend URL.
  - Rebuild after any env changes.
- **Database**: Use MongoDB Atlas; allow backend IP/region in network rules.

---

## Testing Ideas

- Unit test controllers with mocked Mongoose models and mocked OpenAI client.
- Test auth middleware with signed/expired/invalid JWTs.
- In development, stub OpenAI responses to avoid token costs and rate limits.

