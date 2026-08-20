@echo off
chcp 65001 >nul
title X Desktop - 生成便携版

cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo 没有检测到 Node.js，请先安装 Node.js LTS。
  start "" "https://nodejs.org/"
  pause
  exit /b 1
)

if not exist "node_modules" (
  call npm install
  if errorlevel 1 (
    pause
    exit /b 1
  )
)

call npm run portable
if errorlevel 1 (
  pause
  exit /b 1
)

start "" "%~dp0dist"
pause
