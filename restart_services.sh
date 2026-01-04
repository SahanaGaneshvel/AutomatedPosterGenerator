#!/bin/bash

echo "🛑 Stopping all services..."

# Kill processes on common ports
lsof -ti:3000 | xargs kill -9 2>/dev/null  # Frontend
lsof -ti:3001 | xargs kill -9 2>/dev/null  # Backend
lsof -ti:8000 | xargs kill -9 2>/dev/null  # Model Service
lsof -ti:6379 | xargs kill -9 2>/dev/null  # Redis (if not in Docker)
lsof -ti:27017 | xargs kill -9 2>/dev/null # MongoDB (if not in Docker)

# Kill node processes related to the project
pkill -f "node.*backend" 2>/dev/null
pkill -f "node.*worker" 2>/dev/null
pkill -f "node.*frontend" 2>/dev/null
pkill -f "uvicorn.*main:app" 2>/dev/null

sleep 2

echo "🐳 Starting MongoDB..."
if docker ps -a --format '{{.Names}}' | grep -q "mongodb"; then
    docker start mongodb 2>/dev/null || docker run -d -p 27017:27017 --name mongodb mongo:latest
else
    docker run -d -p 27017:27017 --name mongodb mongo:latest
fi

echo "🐳 Starting Redis..."
if docker ps -a --format '{{.Names}}' | grep -q "redis"; then
    docker start redis 2>/dev/null || docker run -d -p 6379:6379 --name redis redis:latest
else
    docker run -d -p 6379:6379 --name redis redis:latest
fi

sleep 2

echo "🚀 Starting Backend..."
cd backend
npm run dev > ../logs/backend.log 2>&1 &
BACKEND_PID=$!
cd ..
echo "   Backend started (PID: $BACKEND_PID)"

echo "🚀 Starting Worker..."
cd worker
npm start > ../logs/worker.log 2>&1 &
WORKER_PID=$!
cd ..
echo "   Worker started (PID: $WORKER_PID)"

echo "🚀 Starting Model Service..."
cd model-service
python -m uvicorn main:app --reload --port 8000 > ../logs/model-service.log 2>&1 &
MODEL_PID=$!
cd ..
echo "   Model Service started (PID: $MODEL_PID)"

echo "🚀 Starting Frontend..."
cd frontend
npm run dev > ../logs/frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..
echo "   Frontend started (PID: $FRONTEND_PID)"

# Create logs directory if it doesn't exist
mkdir -p logs

echo ""
echo "✅ All services started!"
echo ""
echo "Service PIDs:"
echo "  Backend: $BACKEND_PID"
echo "  Worker: $WORKER_PID"
echo "  Model Service: $MODEL_PID"
echo "  Frontend: $FRONTEND_PID"
echo ""
echo "Logs are in the logs/ directory"
echo ""
echo "Services should be available at:"
echo "  Frontend: http://localhost:3000"
echo "  Backend: http://localhost:3001"
echo "  Model Service: http://localhost:8000"
echo ""
echo "To stop all services, run: ./stop_services.sh"

