@echo off
chcp 65001 >nul

echo === MIMO-Voice-Reader GitHub 初始化 ===

REM 检查是否已安装 git
where git >nul 2>nul
if %errorlevel% neq 0 (
    echo 错误: 未安装 git
    pause
    exit /b 1
)

REM 初始化 git 仓库
if not exist ".git" (
    echo 初始化 Git 仓库...
    git init
)

REM 添加所有文件
echo 添加文件到暂存区...
git add .

REM 提交
echo 创建初始提交...
git commit -m "feat: 初始化 MIMO-Voice-Reader 项目" -m "- React + TypeScript 前端" -m "- Node.js + Express 后端" -m "- 集成小米 MiMo-V2.5-TTS API" -m "- 支持多口音、音色、速度调节" -m "- 完整的安全防护和缓存机制"

echo.
echo === 下一步 ===
echo 1. 在 GitHub 上创建新仓库
echo 2. 运行以下命令关联远程仓库:
echo    git remote add origin https://github.com/yourusername/mimo-voice-reader.git
echo 3. 推送到 GitHub:
echo    git push -u origin main
echo.
echo 完成！
pause