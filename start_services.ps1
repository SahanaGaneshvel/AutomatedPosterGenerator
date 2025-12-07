# Start MongoDB
Write-Host "Starting MongoDB..."
if (docker ps -a --format '{{.Names}}' | Select-String "mongodb") {
    docker start mongodb
} else {
    docker run -d -p 27017:27017 --name mongodb mongo:latest
}

# Start Redis
Write-Host "Starting Redis..."
if (docker ps -a --format '{{.Names}}' | Select-String "redis") {
    docker start redis
} else {
    docker run -d -p 6379:6379 --name redis redis:latest
}

# Start Backend
Write-Host "Starting Backend..."
Start-Process -FilePath "npm" -ArgumentList "run dev" -WorkingDirectory "backend"

# Start Worker
Write-Host "Starting Worker..."
Start-Process -FilePath "npm" -ArgumentList "start" -WorkingDirectory "worker"

# Start Model Service
Write-Host "Starting Model Service..."
Start-Process -FilePath "python" -ArgumentList "-m uvicorn main:app --reload --port 8000" -WorkingDirectory "model-service"

# Start Frontend
Write-Host "Starting Frontend..."
Start-Process -FilePath "npm" -ArgumentList "run dev" -WorkingDirectory "frontend"

Write-Host "All services started!"
