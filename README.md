# Automated Poster Generator

An automated system for generating promotional posters using AI and machine learning. This README captures the current end-to-end feature set across frontend, backend, worker, and model-service.

## Project Structure

- **frontend/** - Next.js frontend application for the user interface
- **backend/** - Backend API service
- **model-service/** - AI/ML model service for poster generation
- **worker/** - Background worker for processing tasks
- **infra/** - Infrastructure configuration files

## What’s implemented (feature-by-feature)

### Frontend (Next.js)
- Landing experience with hero section and CTA.
- Dashboard with template gallery, category filters, and preview modal (driven by `data/templates.json`).
- Poster creation wizard (6 steps):
  - Upload VVIP portrait and sponsor logos (multipart form).
  - Capture guest metadata (name, title, affiliation, bio, credit).
  - Capture event metadata (title, department/organizer, date/time, venue, registration link, contact info).
  - Style choices (color palette, header/body fonts, orientation options: A4/instagram/banner).
  - Delivery formats (web PNG, print PDF, social presets).
  - Review & submit to backend (`POST /api/posters` at `http://localhost:3001`).
- Poster chat/refinement page:
  - Displays generated poster image (via `generatedUrl`) or renders layout spec fallback.
  - Sends refinement prompts to backend (`POST /api/posters/:id/refine`) and polls for updates.
  - Handles error states and image load retries.
- Preview/export placeholder screen with format buttons (UI only; wiring pending).
- Auth scaffolding via Firebase client (Google + email/password helpers); not yet wired to backend auth.

### Backend (Express + MongoDB)
- API routing:
  - `POST /api/posters` — multipart upload (VVIP portrait, sponsor logos), stores poster doc, enqueues generation job.
  - `GET /api/posters` — list posters (optional `ownerId` filter).
  - `GET /api/posters/:id` — fetch single poster.
  - `POST /api/posters/:id/refine` — enqueue refinement job using latest layout.
- Models:
  - `Poster` schema with status, orientation, style, vvip/guests/event/sponsors, layoutSpec, exports, generatedUrl.
  - `Template` schema exists; template routes are defined but not yet mounted in `main.ts` (pending hookup).
- Middleware:
  - Mock Firebase auth placeholder (always injects mock user).
  - CORS + JSON body parsing.
- Static file serving:
  - Serves `/uploads` with fallback to `model-service/static` for generated assets.
  - `/static` serves model-service static poster images.
- Infra:
  - Mongo connection with retry and Atlas/TLS handling; server starts even if DB is down (returns 503 for DB-dependent ops).
- Queue producer:
  - BullMQ queue `poster-generation` (`posterQueue`) pushed on create and refine.

### Worker (BullMQ)
- Connects to Mongo and Redis, consumes `poster-generation`.
- Job types:
  - `generate`: calls model-service `/generate-poster`, updates poster with layout, generatedUrl, exports, status.
  - `refine`: calls model-service `/refine-poster`, updates poster with refined layout and image/exports, returns to `generated` status.
- Robust logging and failure handling; marks poster status `failed` on errors.
- Note: Legacy Bull v3 files (`posterWorker.ts`, `posterQueue.ts`) exist but are not used by the BullMQ entrypoint; BullMQ path is canonical.

### Model Service (FastAPI + Groq LLM + Diffusion)
- Endpoints:
  - `GET /health`
  - `POST /generate-poster`
  - `POST /refine-poster`
- Pipeline (generate):
  1) Groq LLM (OpenAI-compatible) generates layout + copy. Supported models: `qwen/qwen3-32b` (default), `deepseek-r1-distill-llama-70b`, `meta-llama/llama-4-maverick-17b-128e-instruct`, `mistral-saba-24b`.
  2) Stable Diffusion XL Base creates background frame (lazy-loaded, CPU/GPU-aware).
  3) SDXL Refiner enhances image (lazy-loaded).
  4) Renderer composites layout onto image and produces exports (PNG/PDF/social variants).
- Pipeline (refine):
  - LLM-driven layout refinement with simplified prompt; re-renders poster (uses layout-only background fallback).
- ML-off mode:
  - `ENABLE_ML_MODELS=false` renders with a simple colored background (no diffusion) for low-resource/dev use.
- Template handling:
  - Template specs and hybrid templates available; mappings from frontend IDs to backend templates.
  - Ensures sponsor logos are inserted into layout when provided.
- Error handling:
  - Memory/timeout handling with fallbacks; detailed logging.

### Infrastructure
- Kubernetes manifests for backend, frontend, worker, and model-service; monitoring stack (EFK, Grafana) included.
- Terraform scaffold (`infra/terraform/main.tf`).
- Local scripts: `start_services.ps1` to run all services; `restart_services.sh` for convenience.

## Current Limitations / TODO
- Templates API is defined but not mounted in backend `main.ts`; hook `templateRouter` to expose `/api/templates`.
- Auth is mocked; integrate Firebase token verification and propagate user identity to poster ownership.
- Frontend uses hardcoded API base (`http://localhost:3001`); move to env-based config.
- Preview/export page is UI-only; needs wiring to actual export URLs.
- No automated tests yet (backend/model-service/frontend).
- Legacy Bull v3 worker files should be removed or aligned with BullMQ to avoid confusion.
- Improve user-facing error states for DB/queue/model failures.

## Setup

### Prerequisites

- Node.js (v18 or higher)
- Python (for model service)
- Required API keys (see `.env.example` files)

### Environment Variables

Copy the `.env.example` files to `.env` and fill in your API keys:

```bash
# Root directory
cp .env.example .env

# Model service
cp model-service/.env.example model-service/.env
```

Required environment variables:
- `GROQ_API_KEY` - API key for Groq services
- `ENABLE_ML_MODELS` - Enable/disable ML models (true/false)

### Installation

```bash
# Install frontend dependencies
cd frontend
npm install

# Install backend dependencies
cd ../backend
npm install

# Install model service dependencies
cd ../model-service
pip install -r requirements.txt
```

### Running the Application

Use the provided PowerShell script to start all services:

```powershell
.\start_services.ps1
```

Or start services individually:

```bash
# Frontend
cd frontend
npm run dev

# Backend
cd backend
npm start

# Model service
cd model-service
python app.py
```

## Features

- AI-powered poster generation
- Web-based user interface
- Background task processing
- Multiple service architecture

## License

MIT
