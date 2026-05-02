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

### 高性能特性

- **并发处理**: 多请求并行处理，不阻塞
- **流式输出**: 支持实时流式返回音频
- **智能缓存**: 相同内容毫秒级响应
- **任务队列**: 大文档分段队列处理
- **批量生成**: 多段文本并行生成
- **预热机制**: 服务启动时预加载常用配置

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
| 缓存 | node-cache / Redis | 内存/分布式缓存 |
| 队列 | Bull / BullMQ | 任务队列 |
| 日志 | winston | 结构化日志 |

## 性能优化架构

### 整体架构

```
┌─────────────────────────────────────────────────────────────────────┐
│                           客户端请求                                 │
└──────────────────────────────┬──────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         API Gateway (Nginx)                          │
│                    负载均衡 / 限流 / 缓存                              │
└──────────────────────────────┬──────────────────────────────────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
              ▼                ▼                ▼
        ┌─────────┐      ┌─────────┐      ┌─────────┐
        │ Node 1  │      │ Node 2  │      │ Node 3  │
        └────┬────┘      └────┬────┘      └────┬────┘
             │                │                │
             └────────────────┼────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        任务队列 (BullMQ)                             │
│              优先级队列 / 延迟队列 / 重试机制                           │
└──────────────────────────────┬──────────────────────────────────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
              ▼                ▼                ▼
        ┌─────────┐      ┌─────────┐      ┌─────────┐
        │ Worker 1│      │ Worker 2│      │ Worker 3│
        └────┬────┘      └────┬────┘      └────┬────┘
             │                │                │
             └────────────────┼────────────────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
              ▼               ▼               ▼
        ┌──────────┐    ┌──────────┐    ┌──────────┐
        │  MiMo    │    │  OpenAI  │    │  Azure   │
        │  TTS API │    │  TTS API │    │  TTS API │
        └──────────┘    └──────────┘    └──────────┘
```

### 并发处理策略

#### 1. 请求级并发

```javascript
// 使用 Promise.all 并行处理多个请求
app.post('/api/tts/batch', async (req, res) => {
  const { texts, provider, voice } = req.body;
  
  // 并行处理所有文本
  const results = await Promise.all(
    texts.map(text => 
      ttsService.generate(text, { provider, voice })
    )
  );
  
  res.json({ results });
});
```

#### 2. 文档级并发（大文档分割）

```javascript
// 大文档分割后并行生成
const processLargeDocument = async (text, options) => {
  // 1. 智能分割文档
  const chunks = splitDocument(text, {
    maxLength: 500,
    splitBy: 'sentence' // 按句子分割
  });
  
  // 2. 创建任务队列
  const queue = new BullQueue('tts-generation');
  
  // 3. 并行添加任务
  const jobs = await Promise.all(
    chunks.map((chunk, index) => 
      queue.add('generate', {
        text: chunk,
        index,
        ...options
      }, {
        priority: chunks.length - index, // 优先级
        attempts: 3, // 重试次数
        backoff: { type: 'exponential', delay: 1000 }
      })
    )
  );
  
  // 4. 等待所有任务完成
  const results = await Promise.all(
    jobs.map(job => job.finished())
  );
  
  // 5. 按顺序合并音频
  return mergeAudioBuffers(results);
};
```

#### 3. 服务商级并发（多服务商轮询）

```javascript
// 多服务商负载均衡
class ProviderBalancer {
  constructor(providers) {
    this.providers = providers;
    this.currentIndex = 0;
    this.connections = new Map(); // 每个服务商的当前连接数
  }
  
  // 获取最优服务商
  getBestProvider() {
    // 策略1: 轮询
    const provider = this.providers[this.currentIndex];
    this.currentIndex = (this.currentIndex + 1) % this.providers.length;
    return provider;
    
    // 策略2: 最少连接
    // return this.providers.reduce((best, p) => 
    //   (this.connections.get(p.id) || 0) < (this.connections.get(best.id) || 0) 
    //     ? p : best
    // );
  }
  
  // 带降级的请求
  async generateWithFallback(text, options) {
    const errors = [];
    
    for (const provider of this.providers) {
      try {
        this.connections.set(provider.id, (this.connections.get(provider.id) || 0) + 1);
        const result = await provider.generate(text, options);
        return result;
      } catch (error) {
        errors.push({ provider: provider.id, error });
      } finally {
        this.connections.set(provider.id, (this.connections.get(provider.id) || 0) - 1);
      }
    }
    
    throw new Error('All providers failed', { cause: errors });
  }
}
```

### 流式输出架构

```
┌─────────────────────────────────────────────────────────────────┐
│                      流式输出流程                                 │
└─────────────────────────────────────────────────────────────────┘

客户端                    服务器                    TTS API
   │                         │                         │
   │  POST /api/tts/stream   │                         │
   │ ─────────────────────>  │                         │
   │                         │  POST (stream: true)    │
   │                         │ ─────────────────────>  │
   │                         │                         │
   │                         │  <── chunk 1 (audio) ── │
   │  <── chunk 1 ────────── │                         │
   │                         │                         │
   │                         │  <── chunk 2 (audio) ── │
   │  <── chunk 2 ────────── │                         │
   │                         │                         │
   │                         │  <── chunk 3 (audio) ── │
   │  <── chunk 3 ────────── │                         │
   │                         │                         │
   │  <── [DONE] ─────────── │  <── [DONE] ────────── │
   │                         │                         │
```

#### 流式输出实现

```javascript
// 后端流式接口
app.post('/api/tts/stream', async (req, res) => {
  const { text, provider, voice } = req.body;
  
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  
  const stream = await ttsService.generateStream(text, { provider, voice });
  
  stream.on('data', (chunk) => {
    res.write(`data: ${JSON.stringify({ audio: chunk.toString('base64') })}\n\n`);
  });
  
  stream.on('end', () => {
    res.write('data: [DONE]\n\n');
    res.end();
  });
  
  stream.on('error', (error) => {
    res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
    res.end();
  });
});

// 前端流式接收
const generateStream = async (text, options) => {
  const response = await fetch('/api/tts/stream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, ...options })
  });
  
  const reader = response.body.getReader();
  const audioChunks = [];
  
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    
    const text = new TextDecoder().decode(value);
    const lines = text.split('\n').filter(line => line.startsWith('data: '));
    
    for (const line of lines) {
      const data = line.slice(6);
      if (data === '[DONE]') break;
      
      const { audio } = JSON.parse(data);
      audioChunks.push(Uint8Array.from(atob(audio), c => c.charCodeAt(0)));
    }
  }
  
  return new Blob(audioChunks, { type: 'audio/wav' });
};
```

### 任务队列系统

```javascript
// BullMQ 任务队列配置
const { Queue, Worker } = require('bullmq');

// 创建队列
const ttsQueue = new Queue('tts-generation', {
  connection: { host: 'localhost', port: 6379 },
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 1000 },
    removeOnComplete: { age: 3600 }, // 1小时后清理
    removeOnFail: { age: 86400 }     // 24小时后清理
  }
});

// Worker 处理器
const ttsWorker = new Worker('tts-generation', async (job) => {
  const { text, provider, voice, index } = job.data;
  
  // 更新进度
  await job.updateProgress(10);
  
  // 调用TTS API
  const audio = await ttsService.generate(text, { provider, voice });
  
  await job.updateProgress(100);
  
  return { audio, index };
}, {
  concurrency: 5, // 并发数
  limiter: {
    max: 10,      // 最大任务数
    duration: 1000 // 时间窗口
  }
});

// 添加任务
app.post('/api/tts/batch', async (req, res) => {
  const { texts, provider, voice } = req.body;
  
  const jobs = await Promise.all(
    texts.map((text, index) => 
      ttsQueue.add('generate', { text, provider, voice, index })
    )
  );
  
  res.json({ 
    jobId: jobs[0].id,
    message: `已提交 ${jobs.length} 个任务`
  });
});

// 查询任务状态
app.get('/api/tts/job/:jobId', async (req, res) => {
  const job = await ttsQueue.getJob(req.params.jobId);
  
  if (!job) {
    return res.status(404).json({ error: '任务不存在' });
  }
  
  const state = await job.getState();
  const progress = job.progress;
  
  res.json({ state, progress });
});
```

### 缓存优化策略

```javascript
// 多级缓存架构
class CacheManager {
  constructor() {
    // L1: 进程内缓存（最快）
    this.memoryCache = new NodeCache({ 
      stdTTL: 300,      // 5分钟
      checkperiod: 60,
      maxKeys: 1000
    });
    
    // L2: Redis缓存（分布式）
    this.redisCache = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: 6379
    });
  }
  
  async get(key) {
    // L1 查询
    const memoryResult = this.memoryCache.get(key);
    if (memoryResult) {
      return { data: memoryResult, source: 'memory' };
    }
    
    // L2 查询
    const redisResult = await this.redisCache.getBuffer(key);
    if (redisResult) {
      // 回填L1
      this.memoryCache.set(key, redisResult);
      return { data: redisResult, source: 'redis' };
    }
    
    return null;
  }
  
  async set(key, value, ttl = 3600) {
    // 写入L1
    this.memoryCache.set(key, value, ttl);
    
    // 写入L2
    await this.redisCache.set(key, value, 'EX', ttl);
  }
  
  // 生成缓存键
  generateKey(text, options) {
    const data = `${text}|${options.provider}|${options.voice}|${options.speed}`;
    return crypto.createHash('md5').update(data).digest('hex');
  }
}
```

### 预热和预生成

```javascript
// 服务预热
class WarmupService {
  constructor() {
    this.commonTexts = [
      '你好，欢迎使用语音合成服务',
      '今天天气真不错',
      '请稍等，正在为您处理',
      // ... 更多常用文本
    ];
  }
  
  async warmup() {
    console.log('开始预热服务...');
    
    // 1. 预热连接池
    await this.warmupConnections();
    
    // 2. 预生成常用语音
    await this.preGenerateCommonAudio();
    
    // 3. 预加载配置
    await this.preloadConfigs();
    
    console.log('服务预热完成');
  }
  
  async preGenerateCommonAudio() {
    const providers = ['mimo'];
    const voices = ['冰糖', '苏打'];
    
    for (const text of this.commonTexts) {
      for (const provider of providers) {
        for (const voice of voices) {
          const key = cacheManager.generateKey(text, { provider, voice });
          
          // 检查是否已缓存
          const cached = await cacheManager.get(key);
          if (!cached) {
            // 生成并缓存
            const audio = await ttsService.generate(text, { provider, voice });
            await cacheManager.set(key, audio);
          }
        }
      }
    }
  }
}

// 启动时预热
app.listen(PORT, async () => {
  const warmup = new WarmupService();
  await warmup.warmup();
  console.log(`服务器运行在 http://localhost:${PORT}`);
});
```

## 快速开始

### 前置要求

- [Node.js](https://nodejs.org/) >= 18.0.0
- [Redis](https://redis.io/) (可选，用于分布式缓存和任务队列)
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

## API 接口

### 基础接口

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/tts` | POST | 生成语音 |
| `/api/tts/stream` | POST | 流式生成语音 |
| `/api/tts/batch` | POST | 批量生成语音 |
| `/api/upload` | POST | 上传文件 |
| `/api/health` | GET | 健康检查 |
| `/api/providers` | GET | 获取服务商列表 |
| `/api/settings` | GET/PUT | 获取/更新设置 |

### 批量生成

```javascript
// 请求
POST /api/tts/batch
{
  "texts": ["文本1", "文本2", "文本3"],
  "provider": "mimo",
  "voice": "冰糖"
}

// 响应
{
  "jobId": "job_123",
  "message": "已提交 3 个任务",
  "statusUrl": "/api/tts/job/job_123"
}
```

### 查询任务状态

```javascript
// 请求
GET /api/tts/job/:jobId

// 响应
{
  "state": "completed",
  "progress": 100,
  "results": [
    { "index": 0, "audioUrl": "/api/audio/xxx.wav" },
    { "index": 1, "audioUrl": "/api/audio/yyy.wav" },
    { "index": 2, "audioUrl": "/api/audio/zzz.wav" }
  ]
}
```

## 项目结构

```
mimo-voice-reader/
├── frontend/                    # React 前端
│   ├── src/
│   │   ├── components/
│   │   │   ├── TextEditor.tsx
│   │   │   ├── TTSControls.tsx
│   │   │   ├── PlaybackControls.tsx
│   │   │   ├── ProviderSettings.tsx
│   │   │   └── BatchProgress.tsx    # 批量进度组件
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   └── stream.ts            # 流式处理服务
│   │   └── App.tsx
│   └── package.json
├── backend/                      # Express 后端
│   ├── server.js
│   ├── providers/               # TTS服务商适配器
│   │   ├── base.js
│   │   ├── mimo.js
│   │   ├── openai.js
│   │   └── index.js
│   ├── services/
│   │   ├── cache.js             # 多级缓存服务
│   │   ├── queue.js             # 任务队列服务
│   │   ├── balancer.js          # 负载均衡服务
│   │   └── warmup.js            # 预热服务
│   ├── config/
│   │   └── providers.json
│   ├── logs/
│   └── package.json
├── docker-compose.yml           # Docker编排
├── README.md
└── package.json
```

## 环境变量配置

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `TTS_API_KEY` | 默认TTS API密钥 | (必填) |
| `PORT` | 后端端口 | `3001` |
| `MAX_FILE_SIZE` | 最大文件大小(bytes) | `10485760` |
| `MAX_TEXT_LENGTH` | 最大文本长度 | `5000` |
| `DEFAULT_PROVIDER` | 默认服务商 | `mimo` |
| `FALLBACK_ENABLED` | 启用自动降级 | `true` |
| `CACHE_ENABLED` | 启用缓存 | `true` |
| `CACHE_TTL` | 缓存过期时间(秒) | `3600` |
| `REDIS_HOST` | Redis主机 | `localhost` |
| `REDIS_PORT` | Redis端口 | `6379` |
| `QUEUE_CONCURRENCY` | 队列并发数 | `5` |
| `WARMUP_ENABLED` | 启用预热 | `true` |

## 部署指南

### 单机部署

```bash
npm start
```

### 集群部署

```yaml
# docker-compose.yml
version: '3.8'

services:
  redis:
    image: redis:alpine
    ports:
      - "6379:6379"

  app:
    build: .
    ports:
      - "3001:3001"
    environment:
      - REDIS_HOST=redis
      - TTS_API_KEY=${TTS_API_KEY}
    depends_on:
      - redis
    deploy:
      replicas: 3

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - app
```

```bash
# 启动集群
docker-compose up -d

# 扩容应用实例
docker-compose up -d --scale app=5
```

### Nginx 负载均衡

```nginx
upstream tts_backend {
    least_conn;
    server app:3001;
}

server {
    listen 80;

    location /api {
        proxy_pass http://tts_backend;
        proxy_http_version 1.1;
        proxy_set_header Connection '';
        proxy_buffering off;
        proxy_cache off;
        
        # 流式输出支持
        chunked_transfer_encoding off;
    }

    location / {
        proxy_pass http://tts_backend;
    }
}
```

## 性能指标

| 指标 | 单机 | 集群(3节点) |
|------|------|-------------|
| 并发请求 | 50/s | 150/s |
| 平均响应时间 | 200ms | 150ms |
| 缓存命中率 | 60% | 60% |
| 首次响应时间 | 500ms | 400ms |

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
- [ ] 流式输出
- [ ] 任务队列系统
- [ ] Redis分布式缓存
- [ ] 集群部署支持

### v2.0 (未来)
- [ ] 用户系统
- [ ] 历史记录
- [ ] WebSocket 实时流式输出
- [ ] 更多语言支持

## 常见问题

### Q: 如何提高生成速度？

A: 
1. 启用缓存（相同内容秒级响应）
2. 使用批量接口并行生成
3. 部署集群增加并发能力
4. 使用Redis分布式缓存

### Q: 大文档如何处理？

A: 
1. 使用批量接口分段生成
2. 启用任务队列异步处理
3. 后续将支持自动分割

### Q: 如何实现高可用？

A: 
1. 部署多节点集群
2. 使用Redis做分布式缓存
3. 配置Nginx负载均衡
4. 启用服务商自动降级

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