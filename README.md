# FullstackAI Chatbot (Production-Ready)

Modern, ChatGPT-style AI chatbot with **streaming responses**, **markdown + syntax highlighting**, **MongoDB chat persistence**, and **secure cookie-based JWT auth** (access + refresh token rotation).

## Tech Stack

### Frontend
- React 19 + Vite
- Tailwind CSS
- React Router
- Axios (with refresh interceptor)
- Zustand (state management)
- Streaming UI + typing indicator
- Dark/light mode
- Markdown rendering + code syntax highlighting

### Backend
- Node.js (ES modules)
- Express (MVC structure)
- MongoDB + Mongoose
- JWT auth (HttpOnly cookies) + refresh token rotation
- bcrypt password hashing
- Helmet + CORS + rate limiting
- Zod validation + centralized error handling
- OpenAI API integration (streaming)

## Monorepo Structure

```
backend/
  src/
    config/
    controllers/
    middleware/
    models/
    routes/
    services/
    utils/
    validations/
    app.js
    server.js
frontend/
  src/
    api/
    components/
    hooks/
    layouts/
    pages/
    routes/
    services/
    store/
    utils/
    main.jsx
```

## Setup (Local)

### 1) Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

**Required backend env vars** (`backend/.env`):
- `OPENAI_API_KEY`
- `MONGODB_URI`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`

Recommended:
- `CORS_ORIGIN=http://localhost:5173`
- `OPENAI_MODEL=gpt-4.1-mini`

### 2) Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend env var (`frontend/.env`):
- `VITE_API_URL=http://localhost:8080/api`

Open `http://localhost:5173`.

## Docker (Local)

1) Create `backend/.env` from `backend/.env.example`
2) Run:

```bash
docker compose up --build
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8080/api/health`
- MongoDB: `mongodb://localhost:27017`

## Authentication Flow (Cookie-based)

- **Login/Signup** sets:
  - `access_token` (short-lived)
  - `refresh_token` (long-lived, rotated on refresh)
- Frontend uses `axios` with `withCredentials: true`.
- On `401`, the interceptor calls `POST /api/auth/refresh` and retries once.

## Streaming Chat

- Frontend sends `POST /api/chats/:chatId/messages/stream`
- Backend streams as **SSE** events:
  - `delta`: text chunks
  - `final`: includes saved assistant `messageId` and `usage` (when available)

## Deployment

### Backend on Render

- Create a new **Web Service** from the `backend/` folder.
- Build command: `npm install`
- Start command: `npm start`
- Set env vars:
  - `NODE_ENV=production`
  - `PORT=8080` (Render provides one; keep consistent)
  - `MONGODB_URI` (MongoDB Atlas recommended)
  - `OPENAI_API_KEY`
  - `JWT_ACCESS_SECRET`
  - `JWT_REFRESH_SECRET`
  - `CORS_ORIGIN=https://<your-vercel-app>.vercel.app`
  - `COOKIE_SECURE=true`
  - `COOKIE_DOMAIN=<your-render-domain>` (optional; usually leave empty)

### Frontend on Vercel

- Import the repo to Vercel.
- Root directory: `frontend/`
- Framework preset: Vite
- Set env var:
  - `VITE_API_URL=https://<your-render-backend>/api`

## Security Notes

- Cookies are **HttpOnly** and `SameSite=Lax`.
- Set `COOKIE_SECURE=true` in production.
- Make sure `CORS_ORIGIN` exactly matches your frontend origin.

