[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$NginxRoot
)

$ErrorActionPreference = "Stop"
$nginxExe = Join-Path $NginxRoot "nginx.exe"
if (-not (Test-Path $nginxExe)) {
    throw "nginx.exe tidak ditemukan di: $nginxExe"
}

Push-Location $NginxRoot
try {
    & $nginxExe -s quit -c "conf/morgen.local.conf"
    Write-Host "Perintah stop Nginx lokal dikirim." -ForegroundColor Green
}
finally {
    Pop-Location
}
