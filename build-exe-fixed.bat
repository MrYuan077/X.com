@echo off
setlocal
cd /d "%~dp0"
title X Desktop Builder

echo.
echo ========================================
echo X Desktop - Build Windows EXE
echo ========================================
echo.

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

echo Node:
node -v
echo npm:
npm -v
echo.

if not exist "package.json" (
  echo ERROR: package.json was not found in:
  echo %CD%
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/2] Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo.
    echo ERROR: npm install failed.
    pause
    exit /b 1
  )
) else (
  echo [1/2] Dependencies already installed.
)

echo.
echo [2/2] Building Windows installer...
call npm run build
if errorlevel 1 (
  echo.
  echo ERROR: Build failed. Please copy the error text above and send it to ChatGPT.
  pause
  exit /b 1
)

echo.
if exist "dist" (
  echo SUCCESS: Build completed.
  echo Output folder:
  echo %CD%\dist
  echo.
  explorer "%CD%\dist"
) else (
  echo ERROR: Build command finished but dist folder was not created.
)

pause
endlocal
