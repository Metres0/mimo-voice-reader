#!/bin/bash

# MIMO-Voice-Reader GitHub 初始化脚本

echo "=== MIMO-Voice-Reader GitHub 初始化 ==="

# 检查是否已安装 git
if ! command -v git &> /dev/null; then
    echo "错误: 未安装 git"
    exit 1
fi

# 初始化 git 仓库
if [ ! -d ".git" ]; then
    echo "初始化 Git 仓库..."
    git init
fi

# 添加所有文件
echo "添加文件到暂存区..."
git add .

# 提交
echo "创建初始提交..."
git commit -m "feat: 初始化 MIMO-Voice-Reader 项目

- React + TypeScript 前端
- Node.js + Express 后端  
- 集成小米 MiMo-V2.5-TTS API
- 支持多口音、音色、速度调节
- 完整的安全防护和缓存机制"

# 提示用户输入远程仓库地址
echo ""
echo "=== 下一步 ==="
echo "1. 在 GitHub 上创建新仓库"
echo "2. 运行以下命令关联远程仓库:"
echo "   git remote add origin https://github.com/yourusername/mimo-voice-reader.git"
echo "3. 推送到 GitHub:"
echo "   git push -u origin main"
echo ""
echo "完成！"