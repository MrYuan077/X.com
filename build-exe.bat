@echo off
chcp 65001 >nul
title X Desktop - 生成 EXE

cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo [提示] 没有检测到 Node.js。
  echo 正在打开 Node.js 官网，请安装 LTS 版本，安装完成后重新双击本文件。
  start "" "https://nodejs.org/"
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo.
  echo [1/2] 首次使用，正在安装依赖...
  call npm install
  if errorlevel 1 (
    echo 安装失败，请检查网络后重试。
    pause
    exit /b 1
  )
)

echo.
echo [2/3] 正在生成 X 图标...
call npm run make-icon
if errorlevel 1 (
  echo.
  echo 图标生成失败。
  pause
  exit /b 1
)

echo.
echo [3/3] 正在生成 Windows 安装包...
call npm run build
if errorlevel 1 (
  echo.
  echo 打包失败，请查看上方错误信息。
  pause
  exit /b 1
)

echo.
echo ============================================
echo 打包完成！
echo 安装包位置：%~dp0dist\
echo 文件名通常为：X-Desktop-Setup-1.0.0.exe
echo ============================================
echo.
start "" "%~dp0dist"
pause
