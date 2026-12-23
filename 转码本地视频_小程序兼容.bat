@echo off
setlocal EnableExtensions
chcp 65001 >nul
title 法廌说 - 本地视频转码工具

echo ========================================
echo 法廌说 小程序兼容视频转码工具
echo ========================================
echo.

set "PROJECT_DIR=%~dp0"
set "SOURCE_DIR=%PROJECT_DIR%static\videos_source"
set "OUTPUT_DIR=%PROJECT_DIR%static\videos"

if not exist "%SOURCE_DIR%" (
  echo [提示] 未找到 static\videos_source，正在创建...
  mkdir "%SOURCE_DIR%"
  if errorlevel 1 (
    echo [错误] 创建 static\videos_source 目录失败。
    echo 当前项目目录：%PROJECT_DIR%
    echo.
    pause
    exit /b 1
  )
  echo 请把原始 mp4 视频放入：
  echo %SOURCE_DIR%
  echo.
  echo 然后重新运行本脚本。
  pause
  exit /b
)

if not exist "%OUTPUT_DIR%" (
  echo [提示] 未找到 static\videos，正在创建...
  mkdir "%OUTPUT_DIR%"
  if errorlevel 1 (
    echo [错误] 创建 static\videos 目录失败。
    echo 当前项目目录：%PROJECT_DIR%
    echo.
    pause
    exit /b 1
  )
)

where ffmpeg >nul 2>nul
if not %errorlevel%==0 (
  echo [错误] 未检测到 ffmpeg。
  echo 请先安装 ffmpeg，并将 ffmpeg 加入系统环境变量。
  echo.
  echo 推荐转码目标：H.264 baseline level 3.1 + yuv420p + AAC + mp4。
  echo.
  pause
  exit /b 1
)

echo [原始视频目录] %SOURCE_DIR%
echo [输出视频目录] %OUTPUT_DIR%
echo.
echo 文件名建议使用英文短名，例如：
echo bangxin.mp4
echo wangbao01.mp4
echo wangbao02.mp4
echo wangbao03.mp4
echo bullying01.mp4
echo.

if not exist "%SOURCE_DIR%\*.mp4" (
  echo [提示] static\videos_source 目录下没有 mp4 文件。
  echo 请先把原始视频放进去。
  echo.
  pause
  exit /b
)

set "FOUND=0"

for %%F in ("%SOURCE_DIR%\*.mp4") do (
  set "FOUND=1"
  echo ----------------------------------------
  echo 正在检查文件名：%%~nxF
  echo(%%~nxF| findstr /R /C:"^[A-Za-z0-9_.-][A-Za-z0-9_.-]*$" >nul
  if errorlevel 1 (
    echo [跳过] 文件名包含中文、空格或特殊字符：%%~nxF
    echo 请先改成英文短名，例如 bangxin.mp4、wangbao01.mp4、bullying01.mp4
  ) else (
    echo 正在转码：%%~nxF
    ffmpeg -y -i "%%F" -c:v libx264 -profile:v baseline -level 3.1 -pix_fmt yuv420p -r 30 -c:a aac -b:a 128k -movflags +faststart "%OUTPUT_DIR%\%%~nF.mp4"
    if errorlevel 1 (
      echo [失败] 转码失败：%%~nxF
    ) else (
      echo [完成] 已输出：%OUTPUT_DIR%\%%~nF.mp4
    )
  )
)

if "%FOUND%"=="0" (
  echo [提示] static\videos_source 目录下没有 mp4 文件。
  echo 请先把原始视频放进去。
)

echo.
echo ========================================
echo 转码流程结束。
echo 已输出到：
echo %OUTPUT_DIR%
echo.
echo 请重新启动：
echo 启动本地视频服务.bat
echo.
echo 浏览器测试示例：
echo http://127.0.0.1:8899/videos/bangxin.mp4
echo.
echo 然后在微信开发者工具中重新编译并测试视频页。
echo ========================================
echo.

pause
exit /b
