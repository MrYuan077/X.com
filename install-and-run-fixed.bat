@echo off
setlocal
cd /d "%~dp0"
title X Desktop

where node >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js was not found.
  echo Please install Node.js LTS first:
  echo https://nodejs.org/
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo ERROR: npm was not found.
  pause
  exit /b 1
)

if not exist "package.json" (
  echo ERROR: package.json was not found.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo ERROR: npm install failed.
    pause
    exit /b 1
  )
)

call npm start
if errorlevel 1 (
  echo.
  echo ERROR: X Desktop failed to start.
  pause
)

endlocal
