@echo off
title MealMate - actualizar precios
cd /d "%~dp0"
echo.
echo  Consultando precios de hoy en Super 99 y Riba Smith...
echo  (unos 7 minutos; la app se actualiza sola al terminar)
echo.
call npm run scrape
echo.
pause
