# Automated Poster Generator - Stop All Services
# This script stops all running services and Docker containers

Write-Host "Stopping Automated Poster Generator Services..." -ForegroundColor Red
Write-Host ""

# Stop processes on specific ports
Write-Host "Stopping services on ports..." -ForegroundColor Yellow

$ports = @(3000, 3001, 8000)
foreach ($port in $ports) {
    $connections = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
    if ($connections) {
        foreach ($conn in $connections) {
            $process = Get-Process -Id $conn.OwningProcess -ErrorAction SilentlyContinue
            if ($process) {
                Write-Host "   Stopping process on port $port (PID: $($process.Id))..." -ForegroundColor Yellow
                Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
            }
        }
    }
}

# Kill Node.js processes related to the project
Write-Host "Stopping Node.js processes..." -ForegroundColor Yellow
$nodeProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    foreach ($proc in $nodeProcesses) {
        try {
            $procPath = $proc.Path
            if ($procPath -like "*AutomatedPosterGenerator*") {
                Write-Host "   Stopping Node.js process (PID: $($proc.Id))..." -ForegroundColor Yellow
                Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
            }
        } catch {
            # Process may have already terminated
        }
    }
}

# Kill Python processes related to uvicorn
Write-Host "Stopping Python processes..." -ForegroundColor Yellow
$pythonProcesses = Get-Process -Name "python","pythonw" -ErrorAction SilentlyContinue
if ($pythonProcesses) {
    foreach ($proc in $pythonProcesses) {
        try {
            $procPath = $proc.Path
            if ($procPath -like "*AutomatedPosterGenerator*" -or $procPath -like "*model-service*") {
                Write-Host "   Stopping Python process (PID: $($proc.Id))..." -ForegroundColor Yellow
                Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
            }
        } catch {
            # Process may have already terminated
        }
    }
}

# Stop Docker containers
Write-Host "Stopping Docker containers..." -ForegroundColor Yellow
docker stop mongodb 2>&1 | Out-Null
if ($LASTEXITCODE -eq 0) {
    Write-Host "   [OK] MongoDB stopped" -ForegroundColor Green
}

docker stop redis 2>&1 | Out-Null
if ($LASTEXITCODE -eq 0) {
    Write-Host "   [OK] Redis stopped" -ForegroundColor Green
}

Write-Host ""
Write-Host "All services stopped!" -ForegroundColor Green
Write-Host ""
