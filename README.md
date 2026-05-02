# MIMO-Voice-Reader

基于小米 MiMo-V2.5-TTS 的文字阅读器，支持多种口音、音色和速度调节。可作为微服务集成到现有网站中。

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-green.svg)
![React](https://img.shields.io/badge/react-18.2.0-blue.svg)
![API](https://img.shields.io/badge/API-MiMo--V2.5--TTS-orange.svg)

## 功能特性

### 核心功能

- **多种输入方式**: 文件上传（txt/pdf/doc/docx）、剪贴板粘贴、直接输入
- **4种口音**: 普通话、东北话、西北话、四川话
- **2种音色**: 男声（苏打）、女声（冰糖）
- **速度控制**: 0.5x - 3.0x 倍速调节
- **音调控制**: 0.5 - 2.0 音调调节
- **播放控制**: 播放/暂停、停止、进度条、音量调节
- **音频下载**: 生成的语音可直接下载 WAV 格式

### 微服务特性

- **RESTful API**: 标准化接口，易于集成
- **CORS 支持**: 跨域请求，可嵌入任何网站
- **无状态设计**: 支持水平扩展
- **健康检查**: 内置健康检查端点
- **日志系统**: 结构化日志，便于监控

### 即将推出

- **大文档分割**: 支持 TXT、EPUB、PDF 等大文档自动分割
- **批量生成**: 分段批量生成语音
- **语音合并**: 自动合并分段语音为完整音频

## 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 前端 | React 18 + TypeScript + Vite | 用户界面 |
| 后端 | Node.js + Express | API 服务 |
| TTS引擎 | MiMo-V2.5-TTS | 语音合成 |
| 缓存 | node-cache | 内存缓存 |
| 日志 | winston | 结构化日志 |

## 快速开始

### 前置要求

- [Node.js](https://nodejs.org/) >= 18.0.0
- [MiMo API Key](https://platform.xiaomimimo.com/)

### 安装步骤

```bash
# 1. 克隆项目
git clone https://github.com/Metres0/mimo-voice-reader.git
cd mimo-voice-reader

# 2. 安装依赖
npm run install:all

# 3. 配置API密钥
cp backend/.env.example backend/.env
# 编辑 backend/.env，填入你的 MIMO_API_KEY

# 4. 启动应用
npm start
```

访问 http://localhost:3000 即可使用。

## 作为微服务集成

### API 端点

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/tts` | POST | 生成语音 |
| `/api/upload` | POST | 上传文件 |
| `/api/health` | GET | 健康检查 |

### 集成示例

#### JavaScript / Fetch

```javascript
// 生成语音
const generateSpeech = async (text, options = {}) => {
  const response = await fetch('http://your-server:3001/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text,
      accent: options.accent || '普通话',
      voice: options.voice || '女声',
      speed: options.speed || 1.0,
      pitch: options.pitch || 1.0
    })
  });
  
  if (!response.ok) throw new Error('TTS failed');
  return response.blob(); // 返回音频 Blob
};

// 使用示例
generateSpeech('你好，欢迎使用语音合成服务')
  .then(blob => {
    const audioUrl = URL.createObjectURL(blob);
    const audio = new Audio(audioUrl);
    audio.play();
  });
```

#### axios

```javascript
import axios from 'axios';

const ttsApi = axios.create({
  baseURL: 'http://your-server:3001'
});

// 生成语音
const generateSpeech = async (text, options) => {
  const response = await ttsApi.post('/api/tts', {
    text,
    ...options
  }, { responseType: 'blob' });
  
  return response.data;
};
```

#### Python

```python
import requests

def generate_speech(text, accent='普通话', voice='女声', speed=1.0, pitch=1.0):
    response = requests.post(
        'http://your-server:3001/api/tts',
        json={
            'text': text,
            'accent': accent,
            'voice': voice,
            'speed': speed,
            'pitch': pitch
        }
    )
    
    if response.status_code == 200:
        with open('output.wav', 'wb') as f:
            f.write(response.content)
        return True
    return False
```

### 在现有网站中嵌入

#### 方式一：iframe 嵌入

```html
<iframe 
  src="http://your-server:3000" 
  width="100%" 
  height="600px"
  frameborder="0"
  allow="microphone"
></iframe>
```

#### 方式二：API 集成

```html
<!DOCTYPE html>
<html>
<head>
  <title>我的网站 - 语音合成</title>
</head>
<body>
  <div id="tts-widget">
    <textarea id="text-input" placeholder="输入文本..."></textarea>
    <select id="accent">
      <option value="普通话">普通话</option>
      <option value="东北话">东北话</option>
      <option value="四川话">四川话</option>
    </select>
    <button onclick="generateAndPlay()">生成语音</button>
    <button onclick="generateAndDownload()">下载语音</button>
    <audio id="audio-player" controls></audio>
  </div>

  <script>
    const API_BASE = 'http://your-server:3001';
    
    async function generateAndPlay() {
      const text = document.getElementById('text-input').value;
      const accent = document.getElementById('accent').value;
      
      const response = await fetch(`${API_BASE}/api/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, accent })
      });
      
      const blob = await response.blob();
      const audioUrl = URL.createObjectURL(blob);
      const audio = document.getElementById('audio-player');
      audio.src = audioUrl;
      audio.play();
    }
    
    async function generateAndDownload() {
      const text = document.getElementById('text-input').value;
      const accent = document.getElementById('accent').value;
      
      const response = await fetch(`${API_BASE}/api/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, accent })
      });
      
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'speech.wav';
      a.click();
    }
  </script>
</body>
</html>
```

## API 文档

### 生成语音

```
POST /api/tts
Content-Type: application/json

请求参数：
{
  "text": "要转换的文本",          // 必填，最大5000字符
  "accent": "普通话",              // 可选：普通话/东北话/西北话/四川话
  "voice": "女声",                 // 可选：男声/女声
  "speed": 1.0,                    // 可选：0.5-3.0
  "pitch": 1.0                     // 可选：0.5-2.0
}

响应：
- 成功：audio/wav (二进制音频数据)
- 失败：{ "error": "错误信息" }
```

### 上传文件

```
POST /api/upload
Content-Type: multipart/form-data

请求参数：
- file: 文件内容 (txt/pdf/doc/docx, 最大10MB)

响应：
{
  "success": true,
  "text": "提取的文本内容",
  "filename": "文件名.txt"
}
```

### 健康检查

```
GET /api/health

响应：
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 项目结构

```
mimo-voice-reader/
├── frontend/                    # React 前端
│   ├── src/
│   │   ├── components/         # UI组件
│   │   ├── services/           # API服务
│   │   ├── types/              # 类型定义
│   │   ├── App.tsx             # 主应用
│   │   └── main.tsx            # 入口文件
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
├── backend/                      # Express 后端
│   ├── server.js               # 服务器主文件
│   ├── logs/                   # 日志目录
│   ├── uploads/                # 临时上传目录
│   ├── .env.example            # 环境变量示例
│   └── package.json
├── .github/workflows/          # CI/CD 配置
├── README.md
├── LICENSE
└── package.json
```

## 内置语音列表

| 语音名称 | 语言 | 性别 | 说明 |
|----------|------|------|------|
| 冰糖 | 中文 | 女声 | 默认女声 |
| 茉莉 | 中文 | 女声 | 温柔女声 |
| 苏打 | 中文 | 男声 | 默认男声 |
| 白桦 | 中文 | 男声 | 沉稳男声 |
| Mia | 英文 | 女声 | 英文女声 |
| Chloe | 英文 | 女声 | 英文女声 |
| Milo | 英文 | 男声 | 英文男声 |
| Dean | 英文 | 男声 | 英文男声 |

## 环境变量配置

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `TTS_API_BASE_URL` | TTS API端点 | `https://api.xiaomimimo.com/v1/chat/completions` |
| `TTS_API_KEY` | API密钥 | (必填) |
| `PORT` | 后端端口 | `3001` |
| `MAX_FILE_SIZE` | 最大文件大小(bytes) | `10485760` (10MB) |
| `MAX_TEXT_LENGTH` | 最大文本长度 | `5000` |

## 安全特性

- **API密钥安全**: 密钥仅存储在后端，前端通过代理调用
- **频率限制**: TTS API 30次/分钟，上传 10次/5分钟
- **输入验证**: 文本长度限制、文件大小限制、文件类型验证
- **安全头**: 使用 Helmet 设置 HTTP 安全头
- **CORS 配置**: 可配置允许的域名
- **日志审计**: 完整的请求日志记录

## 性能优化

- **智能缓存**: 相同内容秒级响应，缓存1小时自动过期
- **异步处理**: 非阻塞I/O，支持高并发
- **连接池**: HTTP连接复用
- **压缩传输**: 支持 gzip 压缩

## 部署指南

### 开发环境

```bash
npm start  # 同时启动前后端
```

### 生产环境

```bash
# 构建前端
cd frontend && npm run build

# 启动后端
cd ../backend
NODE_ENV=production node server.js
```

### Docker 部署

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
COPY backend/ ./backend/
COPY frontend/dist/ ./frontend/dist/
RUN cd backend && npm install --production
EXPOSE 3001
CMD ["node", "backend/server.js"]
```

```bash
# 构建镜像
docker build -t mimo-voice-reader .

# 运行容器
docker run -d -p 3001:3001 -e TTS_API_KEY=your_key mimo-voice-reader
```

### Nginx 反向代理

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 路线图

### v1.0 (当前版本)
- [x] 基础TTS功能
- [x] 多口音支持
- [x] 文件上传
- [x] 播放控制
- [x] 音频下载

### v1.1 (计划中)
- [ ] 大文档分割 (TXT, EPUB)
- [ ] 批量语音生成
- [ ] 语音合并导出
- [ ] 播放列表功能

### v2.0 (未来)
- [ ] 语音克隆功能
- [ ] 更多音色选择
- [ ] 历史记录
- [ ] 用户系统
- [ ] WebSocket 实时流式输出

## 常见问题

### Q: 如何集成到现有网站？

A: 有两种方式：
1. **iframe嵌入**: 直接嵌入整个阅读器界面
2. **API集成**: 调用后端API，自定义前端界面

### Q: 支持哪些文件格式？

A: 目前支持 TXT、PDF、DOC、DOCX 格式，后续将支持 EPUB。

### Q: 生成的音频格式是什么？

A: 默认生成 WAV 格式，支持所有主流播放器。

### Q: 有并发限制吗？

A: 默认限制 30次/分钟/IP，可在代码中调整。

### Q: 如何扩展更多口音？

A: 修改 `backend/server.js` 中的 `ACCENT_TAGS` 配置。

## 贡献指南

欢迎贡献代码！请查看 [CONTRIBUTING.md](CONTRIBUTING.md) 了解详情。

## 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件

## 联系方式

- GitHub: [Metres0](https://github.com/Metres0)
- Issues: [提交问题](https://github.com/Metres0/mimo-voice-reader/issues)

## 致谢

- [小米 MiMo](https://platform.xiaomimimo.com/) - 提供 TTS API 服务
- [React](https://react.dev/) - 前端框架
- [Express](https://expressjs.com/) - 后端框架
- [Vite](https://vitejs.dev/) - 构建工具

---

**Made with ❤️ by MIMO-Voice-Reader Team**