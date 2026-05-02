# MIMO-Voice-Reader

基于小米 MiMo-V2.5-TTS 的文字阅读器，支持多种口音、音色和速度调节。可作为微服务集成到现有网站中，支持多TTS服务商扩展。

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-green.svg)
![React](https://img.shields.io/badge/react-18.2.0-blue.svg)
![API](https://img.shields.io/badge/API-Multi--TTS-purple.svg)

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

### 多TTS服务商支持

- **统一接口**: 不同TTS服务商使用统一的API接口
- **灵活配置**: 前端设置页面可切换TTS服务商
- **API Key管理**: 支持多API Key配置和切换
- **服务商列表**: 支持扩展更多TTS服务商
- **自动降级**: 主服务商不可用时可切换备选服务商

### 即将推出

- **大文档分割**: 支持 TXT、EPUB、PDF 等大文档自动分割
- **批量生成**: 分段批量生成语音
- **语音合并**: 自动合并分段语音为完整音频

## 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 前端 | React 18 + TypeScript + Vite | 用户界面 |
| 后端 | Node.js + Express | API 服务 |
| TTS引擎 | 多服务商支持 | 语音合成 |
| 缓存 | node-cache | 内存缓存 |
| 日志 | winston | 结构化日志 |

## 快速开始

### 前置要求

- [Node.js](https://nodejs.org/) >= 18.0.0
- 至少一个TTS服务商的API Key

### 安装步骤

```bash
# 1. 克隆项目
git clone https://github.com/Metres0/mimo-voice-reader.git
cd mimo-voice-reader

# 2. 安装依赖
npm run install:all

# 3. 配置环境变量
cp backend/.env.example backend/.env
# 编辑 backend/.env，配置TTS服务商和API Key

# 4. 启动应用
npm start
```

访问 http://localhost:3000 即可使用。

## 支持的TTS服务商

| 服务商 | 模型 | 特点 | 状态 |
|--------|------|------|------|
| 小米 MiMo | mimo-v2.5-tts | 多口音、多音色、免费 | ✅ 已支持 |
| OpenAI | tts-1 / tts-1-hd | 高质量、多语言 | 🔜 计划中 |
| Azure Speech | neural | 企业级、稳定 | 🔜 计划中 |
| 阿里云 | cosyvoice | 中文优化 | 🔜 计划中 |
| 百度 | speech | 国内服务 | 🔜 计划中 |
| ElevenLabs | eleven_multilingual_v2 | 高质量克隆 | 🔜 计划中 |

## 多TTS服务商架构

### 配置文件结构

```json
{
  "tts_providers": {
    "mimo": {
      "name": "小米 MiMo",
      "endpoint": "https://api.xiaomimimo.com/v1/chat/completions",
      "apiKey": "your-mimo-api-key",
      "models": ["mimo-v2.5-tts", "mimo-v2.5-tts-voicedesign"],
      "voices": {
        "冰糖": { "id": "冰糖", "language": "zh", "gender": "female" },
        "苏打": { "id": "苏打", "language": "zh", "gender": "male" }
      },
      "enabled": true,
      "priority": 1
    },
    "openai": {
      "name": "OpenAI",
      "endpoint": "https://api.openai.com/v1/audio/speech",
      "apiKey": "your-openai-api-key",
      "models": ["tts-1", "tts-1-hd"],
      "voices": {
        "alloy": { "id": "alloy", "language": "multi", "gender": "neutral" },
        "echo": { "id": "echo", "language": "multi", "gender": "male" },
        "fable": { "id": "fable", "language": "multi", "gender": "male" },
        "onyx": { "id": "onyx", "language": "multi", "gender": "male" },
        "nova": { "id": "nova", "language": "multi", "gender": "female" },
        "shimmer": { "id": "shimmer", "language": "multi", "gender": "female" }
      },
      "enabled": false,
      "priority": 2
    },
    "azure": {
      "name": "Azure Speech",
      "endpoint": "https://your-region.tts.speech.microsoft.com/cognitiveservices/v1",
      "apiKey": "your-azure-key",
      "region": "eastus",
      "voices": {
        "zh-CN-XiaoxiaoNeural": { "id": "zh-CN-XiaoxiaoNeural", "language": "zh", "gender": "female" },
        "zh-CN-YunxiNeural": { "id": "zh-CN-YunxiNeural", "language": "zh", "gender": "male" }
      },
      "enabled": false,
      "priority": 3
    }
  },
  "default_provider": "mimo",
  "fallback_enabled": true
}
```

### 前端设置界面

```
┌─────────────────────────────────────────────────────────────┐
│  ⚙️ TTS 服务设置                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  当前服务商: [小米 MiMo ▼]                                   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ ✅ 小米 MiMo                                        │   │
│  │    API Key: ••••••••••••••••                        │   │
│  │    状态: 已连接 ✓                                    │   │
│  │    [编辑] [测试] [禁用]                              │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ ⬜ OpenAI                                           │   │
│  │    API Key: 未配置                                   │   │
│  │    状态: 未连接                                      │   │
│  │    [配置] [启用]                                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ ⬜ Azure Speech                                     │   │
│  │    API Key: 未配置                                   │   │
│  │    状态: 未连接                                      │   │
│  │    [配置] [启用]                                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  [+ 添加新服务商]                                           │
│                                                             │
│  高级设置:                                                  │
│  ☑️ 启用自动降级（主服务商不可用时切换备选）                    │
│  ☑️ 启用缓存                                               │
│  缓存过期时间: [60] 分钟                                     │
│                                                             │
│                              [保存设置] [重置]               │
└─────────────────────────────────────────────────────────────┘
```

### API 接口扩展

#### 统一TTS接口

```javascript
// 请求
POST /api/tts
{
  "text": "要转换的文本",
  "provider": "mimo",           // 可选：指定服务商
  "model": "mimo-v2.5-tts",    // 可选：指定模型
  "voice": "冰糖",              // 可选：指定音色
  "accent": "普通话",           // 可选：口音
  "speed": 1.0,                // 可选：速度
  "pitch": 1.0                 // 可选：音调
}

// 响应
{
  "success": true,
  "audio_url": "/api/audio/xxx.wav",
  "provider": "mimo",
  "duration": 5.2,
  "format": "wav"
}
```

#### 获取服务商列表

```javascript
GET /api/providers

// 响应
{
  "providers": [
    {
      "id": "mimo",
      "name": "小米 MiMo",
      "status": "connected",
      "voices": ["冰糖", "苏打", "茉莉", "白桦"],
      "models": ["mimo-v2.5-tts"]
    },
    {
      "id": "openai",
      "name": "OpenAI",
      "status": "not_configured",
      "voices": ["alloy", "echo", "fable", "onyx", "nova", "shimmer"],
      "models": ["tts-1", "tts-1-hd"]
    }
  ]
}
```

#### 测试服务商连接

```javascript
POST /api/providers/test
{
  "provider": "mimo"
}

// 响应
{
  "success": true,
  "latency": 245,
  "message": "连接成功"
}
```

## 作为微服务集成

### API 端点

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/tts` | POST | 生成语音 |
| `/api/upload` | POST | 上传文件 |
| `/api/health` | GET | 健康检查 |
| `/api/providers` | GET | 获取服务商列表 |
| `/api/providers/test` | POST | 测试服务商连接 |
| `/api/settings` | GET/PUT | 获取/更新设置 |

### 集成示例

#### JavaScript / Fetch

```javascript
// 生成语音（指定服务商）
const generateSpeech = async (text, options = {}) => {
  const response = await fetch('http://your-server:3001/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text,
      provider: options.provider || 'mimo',
      voice: options.voice || '冰糖',
      speed: options.speed || 1.0
    })
  });
  
  if (!response.ok) throw new Error('TTS failed');
  return response.blob();
};

// 获取可用服务商
const getProviders = async () => {
  const response = await fetch('http://your-server:3001/api/providers');
  return response.json();
};
```

#### Python

```python
import requests

class TTSClient:
    def __init__(self, base_url='http://your-server:3001'):
        self.base_url = base_url
    
    def generate_speech(self, text, provider='mimo', voice='冰糖', **kwargs):
        response = requests.post(f'{self.base_url}/api/tts', json={
            'text': text,
            'provider': provider,
            'voice': voice,
            **kwargs
        })
        
        if response.status_code == 200:
            return response.content
        return None
    
    def get_providers(self):
        response = requests.get(f'{self.base_url}/api/providers')
        return response.json()

# 使用
client = TTSClient()
audio = client.generate_speech('你好', provider='mimo', voice='冰糖')
```

### 在现有网站中嵌入

#### 方式一：iframe 嵌入

```html
<iframe 
  src="http://your-server:3000" 
  width="100%" 
  height="800px"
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
    
    <!-- 服务商选择 -->
    <select id="provider">
      <option value="mimo">小米 MiMo</option>
      <option value="openai">OpenAI</option>
    </select>
    
    <!-- 音色选择 -->
    <select id="voice">
      <option value="冰糖">冰糖 (女声)</option>
      <option value="苏打">苏打 (男声)</option>
    </select>
    
    <button onclick="generateAndPlay()">生成语音</button>
    <button onclick="generateAndDownload()">下载语音</button>
    <audio id="audio-player" controls></audio>
  </div>

  <script>
    const API_BASE = 'http://your-server:3001';
    
    // 动态加载服务商音色列表
    async function loadVoices() {
      const response = await fetch(`${API_BASE}/api/providers`);
      const data = await response.json();
      // 更新音色下拉框...
    }
    
    async function generateAndPlay() {
      const text = document.getElementById('text-input').value;
      const provider = document.getElementById('provider').value;
      const voice = document.getElementById('voice').value;
      
      const response = await fetch(`${API_BASE}/api/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, provider, voice })
      });
      
      const blob = await response.blob();
      const audioUrl = URL.createObjectURL(blob);
      const audio = document.getElementById('audio-player');
      audio.src = audioUrl;
      audio.play();
    }
    
    async function generateAndDownload() {
      // 类似 generateAndPlay，但触发下载
    }
    
    // 页面加载时获取服务商列表
    loadVoices();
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
  "provider": "mimo",             // 可选：服务商ID
  "model": "mimo-v2.5-tts",      // 可选：模型ID
  "voice": "冰糖",                // 可选：音色ID
  "accent": "普通话",             // 可选：口音（仅部分服务商支持）
  "speed": 1.0,                  // 可选：0.5-3.0
  "pitch": 1.0                   // 可选：0.5-2.0
}

响应：
- 成功：audio/wav (二进制音频数据)
- 失败：{ "error": "错误信息" }
```

### 获取服务商列表

```
GET /api/providers

响应：
{
  "providers": [
    {
      "id": "mimo",
      "name": "小米 MiMo",
      "status": "connected",
      "enabled": true,
      "voices": [...],
      "models": [...]
    }
  ]
}
```

### 测试服务商连接

```
POST /api/providers/test
Content-Type: application/json

{
  "provider": "mimo"
}

响应：
{
  "success": true,
  "latency": 245,
  "message": "连接成功"
}
```

### 获取/更新设置

```
GET /api/settings
响应：
{
  "default_provider": "mimo",
  "fallback_enabled": true,
  "cache_enabled": true,
  "cache_ttl": 3600
}

PUT /api/settings
{
  "default_provider": "openai",
  "fallback_enabled": true
}
```

## 项目结构

```
mimo-voice-reader/
├── frontend/                    # React 前端
│   ├── src/
│   │   ├── components/         # UI组件
│   │   │   ├── TextEditor.tsx
│   │   │   ├── TTSControls.tsx
│   │   │   ├── PlaybackControls.tsx
│   │   │   ├── ProviderSettings.tsx  # 服务商设置
│   │   │   └── ...
│   │   ├── services/           # API服务
│   │   ├── types/              # 类型定义
│   │   ├── App.tsx             # 主应用
│   │   └── main.tsx            # 入口文件
│   ├── index.html
│   └── package.json
├── backend/                      # Express 后端
│   ├── server.js               # 服务器主文件
│   ├── providers/              # TTS服务商适配器
│   │   ├── base.js             # 基础适配器
│   │   ├── mimo.js             # MiMo适配器
│   │   ├── openai.js           # OpenAI适配器
│   │   └── index.js            # 服务商管理器
│   ├── config/
│   │   └── providers.json      # 服务商配置
│   ├── logs/
│   ├── uploads/
│   └── package.json
├── README.md
└── package.json
```

## 环境变量配置

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `TTS_API_KEY` | 默认TTS API密钥 | (必填) |
| `PORT` | 后端端口 | `3001` |
| `MAX_FILE_SIZE` | 最大文件大小(bytes) | `10485760` (10MB) |
| `MAX_TEXT_LENGTH` | 最大文本长度 | `5000` |
| `DEFAULT_PROVIDER` | 默认服务商 | `mimo` |
| `FALLBACK_ENABLED` | 启用自动降级 | `true` |
| `CACHE_ENABLED` | 启用缓存 | `true` |
| `CACHE_TTL` | 缓存过期时间(秒) | `3600` |

## 安全特性

- **API密钥安全**: 密钥仅存储在后端，支持多密钥管理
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
- **服务商负载均衡**: 支持多服务商轮询

## 部署指南

### 开发环境

```bash
npm start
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

```bash
# 构建镜像
docker build -t mimo-voice-reader .

# 运行容器
docker run -d \
  -p 3001:3001 \
  -e TTS_API_KEY=your_key \
  -e DEFAULT_PROVIDER=mimo \
  mimo-voice-reader
```

## 路线图

### v1.0 (当前版本)
- [x] 基础TTS功能
- [x] 多口音支持
- [x] 文件上传
- [x] 播放控制
- [x] 音频下载

### v1.1 (计划中)
- [ ] 多TTS服务商支持
- [ ] 前端设置界面
- [ ] API Key管理
- [ ] 服务商自动降级
- [ ] 大文档分割 (TXT, EPUB)
- [ ] 批量语音生成

### v1.2 (计划中)
- [ ] OpenAI TTS集成
- [ ] Azure Speech集成
- [ ] 阿里云语音集成
- [ ] 语音克隆功能

### v2.0 (未来)
- [ ] 用户系统
- [ ] 历史记录
- [ ] WebSocket 实时流式输出
- [ ] 更多语言支持

## 常见问题

### Q: 如何添加新的TTS服务商？

A: 
1. 在 `backend/providers/` 创建新的适配器
2. 在 `backend/config/providers.json` 添加配置
3. 重启后端服务

### Q: 如何切换TTS服务商？

A: 
- 通过前端设置界面切换
- 或在API请求中指定 `provider` 参数

### Q: API Key存储在哪里？

A: 首次配置后存储在 `backend/config/providers.json`，支持加密存储。

### Q: 如何实现自动降级？

A: 在设置中启用 `fallback_enabled`，系统会按优先级尝试其他服务商。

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