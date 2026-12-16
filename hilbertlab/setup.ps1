# HilbertLab - instalacion de dependencias (Windows)
#
# Uso:
#   powershell -ExecutionPolicy Bypass -File .\setup.ps1
#   powershell -ExecutionPolicy Bypass -File .\setup.ps1 -InstallNode   # instala Node LTS con winget si falta
#   powershell -ExecutionPolicy Bypass -File .\setup.ps1 -SkipVerify    # solo instala, sin pruebas ni build
#
# Las librerias del proyecto se instalan en .\node_modules (no en el sistema).
# Solo Node.js se instala de forma global, y unicamente si se pasa -InstallNode.

param(
    [switch]$InstallNode,
    [switch]$SkipVerify
)

$ErrorActionPreference = 'Stop'
Set-Location -Path $PSScriptRoot

$MinNode = [version]'22.12.0'

function Write-Step($msg) { Write-Host "`n==> $msg" -ForegroundColor Cyan }
function Write-Ok($msg)   { Write-Host "    OK: $msg" -ForegroundColor Green }
function Stop-Setup($msg) { Write-Host "`nERROR: $msg" -ForegroundColor Red; exit 1 }

function Get-NodeVersion {
    $cmd = Get-Command node -ErrorAction SilentlyContinue
    if (-not $cmd) { return $null }
    $raw = (& node -v).Trim().TrimStart('v')
    return [version]$raw
}

# 1. Node.js
Write-Step "Comprobando Node.js (minimo $MinNode)"
$nodeVersion = Get-NodeVersion

if (-not $nodeVersion -or $nodeVersion -lt $MinNode) {
    if ($nodeVersion) { Write-Host "    Node $nodeVersion es demasiado antiguo." -ForegroundColor Yellow }
    else { Write-Host "    Node.js no esta instalado." -ForegroundColor Yellow }

    if (-not $InstallNode) {
        Stop-Setup ("Instala Node.js LTS (>= $MinNode) desde https://nodejs.org o vuelve a ejecutar con -InstallNode " +
                    "para instalarlo con winget.")
    }
    if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
        Stop-Setup "winget no esta disponible. Instala Node.js LTS manualmente desde https://nodejs.org"
    }

    Write-Step "Instalando Node.js LTS con winget"
    winget install --id OpenJS.NodeJS.LTS -e --accept-source-agreements --accept-package-agreements
    if ($LASTEXITCODE -ne 0) { Stop-Setup "winget no pudo instalar Node.js." }

    # Recargar PATH en esta sesion para encontrar node/npm recien instalados
    $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' +
                [Environment]::GetEnvironmentVariable('Path', 'User')
    $nodeVersion = Get-NodeVersion
    if (-not $nodeVersion -or $nodeVersion -lt $MinNode) {
        Stop-Setup "Node.js se instalo pero no se detecta. Cierra y abre la terminal y ejecuta de nuevo este script."
    }
}
Write-Ok "Node $nodeVersion"

if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { Stop-Setup "npm no se encuentra en el PATH." }
Write-Ok ("npm " + (& npm -v).Trim())

# 2. Dependencias del proyecto (versiones exactas de package-lock.json)
Write-Step "Instalando dependencias del proyecto en .\node_modules"
if (Test-Path 'package-lock.json') {
    npm ci
} else {
    Write-Host "    No hay package-lock.json; se usara npm install." -ForegroundColor Yellow
    npm install
}
if ($LASTEXITCODE -ne 0) { Stop-Setup "Fallo la instalacion de dependencias." }
Write-Ok "Dependencias instaladas"

# 3. Verificacion
if (-not $SkipVerify) {
    Write-Step "Ejecutando pruebas"
    npm test
    if ($LASTEXITCODE -ne 0) { Stop-Setup "Las pruebas fallaron." }
    Write-Ok "Pruebas aprobadas"

    Write-Step "Compilando"
    npm run build
    if ($LASTEXITCODE -ne 0) { Stop-Setup "La compilacion fallo." }
    Write-Ok "Compilacion correcta (carpeta dist)"
}

Write-Host "`nListo. Para iniciar la aplicacion:" -ForegroundColor Green
Write-Host "    npm run dev     -> http://localhost:5173"
