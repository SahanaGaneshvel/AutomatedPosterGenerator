# Automated Poster Generator

An automated system for generating promotional posters using AI and machine learning.

## Project Structure

- **frontend/** - Next.js frontend application for the user interface
- **backend/** - Backend API service
- **model-service/** - AI/ML model service for poster generation
- **worker/** - Background worker for processing tasks
- **infra/** - Infrastructure configuration files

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
