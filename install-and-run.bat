@echo off
chcp 65001 >nul
title X Desktop - 安装并运行

cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo [提示] 没有检测到 Node.js。
  echo 正在打开 Node.js 官网，请安装 LTS 版本，安装完成后重新双击本文件。
  echo.
  start "" "https://nodejs.org/"
  pause
  exit /b 1
)

echo.
echo [1/2] 正在安装依赖...
call npm install
if errorlevel 1 (
  echo.
  echo 安装失败，请检查网络后重试。
  pause
  exit /b 1
)

echo.
echo [2/2] 正在启动 X Desktop...
call npm start
