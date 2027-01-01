[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$NginxRoot,

    [string]$ProjectRoot = ""
)
if ([string]::IsNullOrWhiteSpace($ProjectRoot)) {
    $ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
}

$ErrorActionPreference = "Stop"
$nginxExe = Join-Path $NginxRoot "nginx.exe"
$configSource = Join-Path $ProjectRoot "infra\nginx\nginx.local.conf"
$configTarget = Join-Path $NginxRoot "conf\morgen.local.conf"

if (-not (Test-Path $nginxExe)) {
    throw "nginx.exe tidak ditemukan di: $nginxExe"
}
if (-not (Test-Path $configSource)) {
    throw "Config lokal tidak ditemukan: $configSource"
}

$backend = Test-NetConnection 127.0.0.1 -Port 3002 -WarningAction SilentlyContinue
$frontend = Test-NetConnection 127.0.0.1 -Port 5173 -WarningAction SilentlyContinue
if (-not $backend.TcpTestSucceeded) {
    throw "Backend port 3002 belum aktif. Jalankan PM2 terlebih dahulu."
}
if (-not $frontend.TcpTestSucceeded) {
    throw "Frontend Vite port 5173 belum aktif. Jalankan npm run dev:frontend terlebih dahulu."
}

Copy-Item $configSource $configTarget -Force

Push-Location $NginxRoot
try {
    & $nginxExe -t -c "conf/morgen.local.conf"
    if ($LASTEXITCODE -ne 0) { throw "Validasi konfigurasi Nginx gagal." }

    $nginxArguments = @(
    "-p", "$NginxRoot\",
    "-c", "conf\morgen.local.conf"
    )

    Start-Process `
        -FilePath $nginxExe `
        -ArgumentList $nginxArguments `
        -WorkingDirectory $NginxRoot `
        -WindowStyle Hidden

    Start-Sleep -Seconds 2

    $health = Invoke-RestMethod `
        -Uri "http://127.0.0.1:8080/api/health" `
        -TimeoutSec 15

    Write-Host "Nginx lokal aktif: http://127.0.0.1:8080" -ForegroundColor Green
    Write-Host "Health status: $($health.status)" -ForegroundColor Green
}
finally {
    Pop-Location
}
