# ============================================================================
# Script para subir las 4 ramas a GitHub
# Ejecutar desde PowerShell en la carpeta principal del repositorio
# ============================================================================

# CONFIGURAR ESTOS VALOR Antes de ejecutar:
$usuario = "TU-USUARIO-GITHUB"      # Cambiar por tu usuario de GitHub
$repositorio = "autentucacion"       # Nombre del repositorio en GitHub
$url = "https://github.com/$usuario/$repositorio.git"

Write-Host "=== SUBIR PROYECTO SENA A GITHUB ===" -ForegroundColor Cyan
Write-Host "Usuario: $usuario"
Write-Host "Repositorio: $repositorio"
Write-Host ""

# 1. Agregar remoto (si no existe)
Write-Host "[1/4] Configurando remoto origin..." -ForegroundColor Yellow
try {
    git remote add origin $url
    Write-Host "Remoto agregado." -ForegroundColor Green
} catch {
    Write-Host "El remoto ya existe, actualizando URL..." -ForegroundColor Yellow
    git remote set-url origin $url
}

# 2. Renombrar rama actual a main
Write-Host "[2/4] Rama principal a main..." -ForegroundColor Yellow
git branch -M main

# 3. Subir main
Write-Host "[3/4] Subiendo rama main..." -ForegroundColor Yellow
git push -u origin main

# 4. Subir las 3 ramas de servicio desde sus worktrees
Write-Host "[4/4] Subiendo ramas de microservicios..." -ForegroundColor Yellow

Write-Host "  -> srv-autenticacion..." -ForegroundColor White
cd "../autentucacion-srv-autenticacion"
git remote add origin $url 2>$null
git push -u origin srv-autenticacion

Write-Host "  -> srv-gestion..." -ForegroundColor White
cd "../autentucacion-srv-gestion"
git remote add origin $url 2>$null
git push -u origin srv-gestion

Write-Host "  -> srv-reportes..." -ForegroundColor White
cd "../autentucacion-srv-reportes"
git remote add origin $url 2>$null
git push -u origin srv-reportes

# Volver a la carpeta principal
cd "../autentucacion"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "¡Todas las ramas se subieron a GitHub!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Verifica en: $url" -ForegroundColor White
Write-Host "Usa el selector de ramas para ver:"
Write-Host "  - main"
Write-Host "  - srv-autenticacion"
Write-Host "  - srv-gestion"
Write-Host "  - srv-reportes"
