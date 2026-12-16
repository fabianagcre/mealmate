@echo off
title MealMate - servidor local
cd /d "%~dp0"
echo.
echo  MealMate - servidor local
echo  =========================
where node >nul 2>nul
if errorlevel 1 (
  echo  No encontre Node.js. Instala la version 22 o superior desde https://nodejs.org y vuelve a abrir este archivo.
  pause
  exit /b 1
)
for /f "delims=" %%v in ('node -v') do echo  Node %%v
if not exist node_modules (
  echo.
  echo  Instalando dependencias, la primera vez tarda unos minutos...
  call npm install
  if errorlevel 1 (
    echo  Fallo npm install.
    pause
    exit /b 1
  )
)
echo.
if not exist packages\scraper\data\prices.json (
  echo  Primera vez: consultando precios en otra ventana ^(Super 99 y Riba Smith^)...
  start "MealMate - scraper de precios" cmd /k "npm run scrape"
) else (
  echo  Usando los precios ya descargados. Para actualizarlos abre actualizar-precios.cmd
)
echo  Abriendo http://localhost:5173 en tu navegador en unos segundos...
start "" cmd /c "timeout /t 15 >nul && start http://localhost:5173"
echo.
call npm run dev
pause
