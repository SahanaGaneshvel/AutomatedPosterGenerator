# Automated Poster Generator - Start All Services
# This script starts MongoDB, Redis, Backend, Worker, Model Service, and Frontend

Write-Host "Starting Automated Poster Generator Services..." -ForegroundColor Cyan
Write-Host ""

# Create logs directory if it doesn't exist
if (-not (Test-Path "logs")) {
    New-Item -ItemType Directory -Path "logs" | Out-Null
    Write-Host "[OK] Created logs directory" -ForegroundColor Green
}

# Function to check if a port is in use
function Test-Port {
    param([int]$Port)
    $connection = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
    return $null -ne $connection
}

# Check if Docker is running
Write-Host "Checking Docker..." -ForegroundColor Yellow
try {
    docker ps | Out-Null
    Write-Host "   [OK] Docker is running" -ForegroundColor Green
} catch {
    Write-Host "   [ERROR] Docker is not running. Please start Docker Desktop first." -ForegroundColor Red
    exit 1
}

# Start MongoDB
Write-Host "Starting MongoDB..." -ForegroundColor Yellow
$mongodbExists = docker ps -a --format '{{.Names}}' | Select-String -Pattern "^mongodb$"
if ($mongodbExists) {
    docker start mongodb 2>&1 | Out-Null
    Write-Host "   [OK] MongoDB container started" -ForegroundColor Green
} else {
    docker run -d -p 27017:27017 --name mongodb mongo:latest 2>&1 | Out-Null
    Write-Host "   [OK] MongoDB container created and started" -ForegroundColor Green
}
Start-Sleep -Seconds 2

# Start Redis
Write-Host "Starting Redis..." -ForegroundColor Yellow
$redisExists = docker ps -a --format '{{.Names}}' | Select-String -Pattern "^redis$"
if ($redisExists) {
    docker start redis 2>&1 | Out-Null
    Write-Host "   [OK] Redis container started" -ForegroundColor Green
} else {
    docker run -d -p 6379:6379 --name redis redis:latest 2>&1 | Out-Null
    Write-Host "   [OK] Redis container created and started" -ForegroundColor Green
}
Start-Sleep -Seconds 2

# Check if ports are already in use
Write-Host ""
Write-Host "Checking ports..." -ForegroundColor Yellow
$ports = @{
    3000 = "Frontend"
    3001 = "Backend"
    8000 = "Model Service"
}

foreach ($port in $ports.Keys) {
    if (Test-Port -Port $port) {
        Write-Host "   [WARN] Port $port ($($ports[$port])) is already in use" -ForegroundColor Yellow
    } else {
        Write-Host "   [OK] Port $port ($($ports[$port])) is available" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "Starting application services..." -ForegroundColor Cyan
Write-Host ""

# Start Backend
Write-Host "Starting Backend (port 3001)..." -ForegroundColor Yellow
if (Test-Path "backend") {
    $backendProcess = Start-Process -FilePath "cmd.exe" -ArgumentList "/c npm run dev" -WorkingDirectory "backend" -PassThru -WindowStyle Normal
    Write-Host "   [OK] Backend starting (PID: $($backendProcess.Id))" -ForegroundColor Green
    Write-Host "   [INFO] Check the Backend window for output" -ForegroundColor Gray
} else {
    Write-Host "   [ERROR] Backend directory not found!" -ForegroundColor Red
}

Start-Sleep -Seconds 3

# Start Worker
Write-Host "Starting Worker..." -ForegroundColor Yellow
if (Test-Path "worker") {
    $workerProcess = Start-Process -FilePath "cmd.exe" -ArgumentList "/c npm start" -WorkingDirectory "worker" -PassThru -WindowStyle Normal
    Write-Host "   [OK] Worker starting (PID: $($workerProcess.Id))" -ForegroundColor Green
    Write-Host "   [INFO] Check the Worker window for output" -ForegroundColor Gray
} else {
    Write-Host "   [ERROR] Worker directory not found!" -ForegroundColor Red
}

Start-Sleep -Seconds 3

# Start Model Service
Write-Host "Starting Model Service (port 8000)..." -ForegroundColor Yellow
if (Test-Path "model-service") {
    $modelProcess = Start-Process -FilePath "cmd.exe" -ArgumentList "/c python -m uvicorn main:app --reload --port 8000" -WorkingDirectory "model-service" -PassThru -WindowStyle Normal
    Write-Host "   [OK] Model Service starting (PID: $($modelProcess.Id))" -ForegroundColor Green
    Write-Host "   [INFO] Check the Model Service window for output" -ForegroundColor Gray
} else {
    Write-Host "   [ERROR] Model Service directory not found!" -ForegroundColor Red
}

Start-Sleep -Seconds 3

# Start Frontend
Write-Host "Starting Frontend (port 3000)..." -ForegroundColor Yellow
if (Test-Path "frontend") {
    $frontendProcess = Start-Process -FilePath "cmd.exe" -ArgumentList "/c npm run dev" -WorkingDirectory "frontend" -PassThru -WindowStyle Normal
    Write-Host "   [OK] Frontend starting (PID: $($frontendProcess.Id))" -ForegroundColor Green
    Write-Host "   [INFO] Check the Frontend window for output" -ForegroundColor Gray
} else {
    Write-Host "   [ERROR] Frontend directory not found!" -ForegroundColor Red
}

Write-Host ""
Write-Host "Waiting for services to initialize (30 seconds)..." -ForegroundColor Yellow
Start-Sleep -Seconds 30

# Verify services are running
Write-Host ""
Write-Host "Verifying services..." -ForegroundColor Cyan
$allRunning = $true

if (Test-Port -Port 3000) {
    Write-Host "   [OK] Frontend is listening on port 3000" -ForegroundColor Green
} else {
    Write-Host "   [ERROR] Frontend is NOT listening on port 3000" -ForegroundColor Red
    $allRunning = $false
}

if (Test-Port -Port 3001) {
    Write-Host "   [OK] Backend is listening on port 3001" -ForegroundColor Green
} else {
    Write-Host "   [ERROR] Backend is NOT listening on port 3001" -ForegroundColor Red
    $allRunning = $false
}

if (Test-Port -Port 8000) {
    Write-Host "   [OK] Model Service is listening on port 8000" -ForegroundColor Green
} else {
    Write-Host "   [WARN] Model Service is NOT listening on port 8000" -ForegroundColor Yellow
}

Write-Host ""
if ($allRunning) {
    Write-Host "All services started successfully!" -ForegroundColor Green
} else {
    Write-Host "Some services failed to start. Check the logs for errors." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Service URLs:" -ForegroundColor Cyan
Write-Host "   Frontend:      http://localhost:3000" -ForegroundColor White
Write-Host "   Backend API:   http://localhost:3001" -ForegroundColor White
Write-Host "   Model Service: http://localhost:8000" -ForegroundColor White
Write-Host ""
Write-Host "Logs are available in the 'logs/' directory:" -ForegroundColor Cyan
Write-Host "   - logs/backend.log" -ForegroundColor Gray
Write-Host "   - logs/frontend.log" -ForegroundColor Gray
Write-Host "   - logs/model-service.log" -ForegroundColor Gray
Write-Host "   - logs/worker.log" -ForegroundColor Gray
Write-Host ""
Write-Host "IMPORTANT: Each service runs in a separate window." -ForegroundColor Yellow
Write-Host "Do NOT close those windows or the services will stop!" -ForegroundColor Yellow
Write-Host ""
