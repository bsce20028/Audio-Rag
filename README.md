# AudioRAG — Audio Intelligence Platform

Upload any audio recording. Get a full transcript with speaker labels. Ask questions in natural language and get AI-powered answers grounded in the audio.

## Architecture

- **Backend** — FastAPI + faster-whisper + pyannote.audio + pgvector + Celery + Redis
- **Frontend** — Next.js 14 + TypeScript + TanStack Query

## Stack

| Layer | Technology |
|---|---|
| API | FastAPI |
| Transcription | faster-whisper (local, free) |
| Speaker Detection | pyannote.audio (local, free) |
| Vector DB | PostgreSQL + pgvector |
| Embeddings | OpenAI text-embedding-3-small |
| LLM | OpenAI GPT-4o-mini |
| Queue | Celery + Redis |
| Frontend | Next.js 14 |

## Project Structure

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env   # fill in your values
uvicorn app.main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

See `backend/.env.example` for all required variables.