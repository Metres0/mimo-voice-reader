# MIMO-Voice-Reader

基于小米 MiMo-V2.5-TTS 的文字阅读器，支持多种口音、音色和速度调节。

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-green.svg)
![React](https://img.shields.io/badge/react-18.2.0-blue.svg)

## 功能特性

- **多种输入方式**: 文件上传（txt/pdf/doc/docx）、剪贴板粘贴、直接输入
- **4种口音**: 普通话、东北话、西北话、四川话
- **2种音色**: 男声（苏打）、女声（冰糖）
- **速度控制**: 0.5x - 3.0x 倍速调节
- **音调控制**: 0.5 - 2.0 音调调节
- **播放控制**: 播放/暂停、停止、进度条、音量调节
- **智能缓存**: 相同内容秒级响应
- **安全防护**: API密钥后端代理、频率限制、输入验证

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | React 18 + TypeScript + Vite |
| 后端 | Node.js + Express |
| TTS引擎 | [小米 MiMo-V2.5-TTS](https://platform.xiaomimimo.com/) |

## 快速开始

### 前置要求

- [Node.js](https://nodejs.org/) >= 18.0.0
- [MiMo API Key](https://platform.xiaomimimo.com/)

### 安装步骤

```bash
# 1. 克隆项目
git clone https://github.com/yourusername/mimo-voice-reader.git
cd mimo-voice-reader

# 2. 安装依赖
npm run install:all

# 3. 配置API密钥
# 编辑 backend/.env，填入你的 MIMO_API_KEY
```

### 配置环境变量

编辑 `backend/.env` 文件：

```env
# TTS API配置
TTS_API_BASE_URL=https://api.xiaomimimo.com/v1/chat/completions
TTS_API_KEY=your_api_key_here

# 服务器配置
PORT=3001

# 上传文件配置 (10MB)
MAX_FILE_SIZE=10485760

# 最大文本长度
MAX_TEXT_LENGTH=5000
```

### 启动应用

```bash
# 同时启动前后端
npm start

# 或分别启动
npm run server  # 后端 http://localhost:3001
npm run client  # 前端 http://localhost:3000
```

访问 http://localhost:3000 即可使用。

## 项目结构

```
mimo-voice-reader/
├── frontend/                    # React 前端
│   ├── src/
│   │   ├── components/         # UI组件
│   │   │   ├── TextEditor.tsx
│   │   │   ├── TTSControls.tsx
│   │   │   ├── PlaybackControls.tsx
│   │   │   ├── LoadingOverlay.tsx
│   │   │   └── TextCounter.tsx
│   │   ├── services/
│   │   │   └── api.ts          # API服务（含重试机制）
│   │   ├── types/
│   │   │   └── index.ts        # TypeScript类型定义
│   │   ├── App.tsx             # 主应用组件
│   │   ├── App.css             # 样式文件
│   │   └── main.tsx            # 入口文件
│   ├── index.html
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json
├── backend/                      # Express 后端
│   ├── server.js               # 服务器主文件
│   ├── logs/                   # 日志目录
│   ├── uploads/                # 临时上传目录
│   ├── .env                    # 环境变量
│   └── package.json
├── Global_Context.json          # 项目契约文档
├── package.json                 # 根配置
└── README.md
```

## API 文档

### 生成语音

```
POST /api/tts
Content-Type: application/json

{
  "text": "要转换的文本",
  "accent": "普通话",      // 可选: 普通话/东北话/西北话/四川话
  "voice": "女声",         // 可选: 男声/女声
  "speed": 1.0,            // 可选: 0.5-3.0
  "pitch": 1.0             // 可选: 0.5-2.0
}

Response: audio/wav (二进制音频数据)
```

### 上传文件

```
POST /api/upload
Content-Type: multipart/form-data

file: 文件内容 (txt/pdf/doc/docx, 最大10MB)

Response:
{
  "success": true,
  "text": "提取的文本内容",
  "filename": "文件名.txt"
}
```

### 健康检查

```
GET /api/health

Response:
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 内置语音列表

| 语音名称 | 语言 | 性别 |
|----------|------|------|
| 冰糖 | 中文 | 女声 |
| 茉莉 | 中文 | 女声 |
| 苏打 | 中文 | 男声 |
| 白桦 | 中文 | 男声 |
| Mia | 英文 | 女声 |
| Chloe | 英文 | 女声 |
| Milo | 英文 | 男声 |
| Dean | 英文 | 男声 |

## 安全特性

- **API密钥安全**: 密钥仅存储在后端，前端通过代理调用
- **频率限制**: TTS API 30次/分钟，上传 10次/5分钟
- **输入验证**: 文本长度限制、文件大小限制、文件类型验证
- **安全头**: 使用 Helmet 设置 HTTP 安全头
- **日志系统**: Winston 结构化日志，便于问题排查

## 开发指南

### 前端开发

```bash
cd frontend
npm run dev      # 启动开发服务器
npm run build    # 构建生产版本
```

### 后端开发

```bash
cd backend
npm start        # 启动服务器
npm run dev      # 使用 nodemon 热重载
```

### 环境变量说明

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| TTS_API_BASE_URL | TTS API端点 | https://api.xiaomimimo.com/v1/chat/completions |
| TTS_API_KEY | API密钥 | (必填) |
| PORT | 后端端口 | 3001 |
| MAX_FILE_SIZE | 最大文件大小(bytes) | 10485760 (10MB) |
| MAX_TEXT_LENGTH | 最大文本长度 | 5000 |

## 部署

### 生产环境部署

```bash
# 构建前端
cd frontend
npm run build

# 启动后端（生产模式）
cd ../backend
NODE_ENV=production node server.js
```

### Docker 部署 (可选)

```dockerfile
# Dockerfile 示例
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY backend/ ./backend/
COPY frontend/dist/ ./frontend/dist/
EXPOSE 3001
CMD ["node", "backend/server.js"]
```

## 常见问题

### Q: API密钥无效怎么办？

A: 检查 `backend/.env` 中的 `TTS_API_KEY` 是否正确，确保没有多余的空格或引号。

### Q: 文件上传失败？

A: 确保文件格式为 txt、pdf、doc 或 docx，且大小不超过 10MB。

### Q: 播放没有声音？

A: 检查浏览器音量设置，确保音频元素正确加载。

### Q: 请求过于频繁？

A: TTS API 限制为每分钟 30 次请求，请稍后重试。

## 贡献指南

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件

## 致谢

- [小米 MiMo](https://platform.xiaomimimo.com/) - 提供 TTS API 服务
- [React](https://react.dev/) - 前端框架
- [Express](https://expressjs.com/) - 后端框架
- [Vite](https://vitejs.dev/) - 构建工具

## 联系方式

如有问题或建议，请提交 [Issue](https://github.com/yourusername/mimo-voice-reader/issues)

---

**Made with ❤️ by MIMO-Voice-Reader Team**