# AudioRAG Frontend

Production-ready Next.js 14 frontend for the AudioRAG backend.

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Run development server
npm run dev
```

Open http://localhost:3000

## Requirements
- Node.js 18+
- AudioRAG backend running on http://localhost:8000

## Pages
- `/` — Landing page
- `/upload` — Upload audio + processing pipeline
- `/transcript/[job_id]` — Transcript viewer + AI chat
- `/history` — Upload history (stored in localStorage)

## API Proxy
All `/api/*` requests are proxied to `http://localhost:8000` via `next.config.js` — no CORS issues.
