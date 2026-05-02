require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const rateLimit = require('express-rate-limit');
const NodeCache = require('node-cache');
const winston = require('winston');
const helmet = require('helmet');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3001;

// ============ 日志系统 ============
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'mimo-voice-reader' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.combine(winston.format.colorize(), winston.format.simple())
    })
  ]
});

const logsDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });

// ============ 缓存系统 ============
const ttsCache = new NodeCache({ stdTTL: 3600, checkperiod: 120, maxKeys: 1000 });

const generateCacheKey = (text, accent, voice, speed, pitch) => {
  return crypto.createHash('md5').update(`${text}|${accent}|${voice}|${speed}|${pitch}`).digest('hex');
};

// ============ 中间件 ============
app.use(helmet());
app.use(cors({ origin: '*', methods: ['GET', 'POST'] }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    logger.info({ method: req.method, url: req.url, status: res.statusCode, duration: `${Date.now() - start}ms` });
  });
  next();
});

// ============ 频率限制 ============
const ttsLimiter = rateLimit({ windowMs: 60000, max: 30, message: { error: '请求过于频繁' } });
const uploadLimiter = rateLimit({ windowMs: 300000, max: 10, message: { error: '上传过于频繁' } });

// ============ 文件上传 ============
const MAX_TEXT_LENGTH = parseInt(process.env.MAX_TEXT_LENGTH) || 5000;
const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE) || 10485760;

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      const dir = path.join(__dirname, 'uploads');
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
  }),
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (req, file, cb) => cb(null, ['.txt', '.pdf', '.doc', '.docx'].includes(path.extname(file.originalname).toLowerCase()))
});

// ============ TTS配置 ============
const TTS_API_URL = 'https://api.xiaomimimo.com/v1/chat/completions';
const TTS_API_KEY = process.env.TTS_API_KEY;

if (!TTS_API_KEY) {
  logger.error('未设置TTS_API_KEY');
  process.exit(1);
}

// 内置语音列表
const VOICE_MAP = {
  '女声': '冰糖',
  '男声': '苏打'
};

// 口音标签映射
const ACCENT_TAGS = {
  '普通话': '',
  '东北话': '(东北方言)',
  '西北话': '(西北方言)',
  '四川话': '(四川方言)'
};

// ============ 工具函数 ============
const validateText = (text) => {
  if (!text || typeof text !== 'string') return { valid: false, error: '文本不能为空' };
  if (text.trim().length === 0) return { valid: false, error: '文本不能为空' };
  if (text.length > MAX_TEXT_LENGTH) return { valid: false, error: `文本超过${MAX_TEXT_LENGTH}字符限制` };
  return { valid: true };
};

// ============ API路由 ============

// TTS API
app.post('/api/tts', ttsLimiter, async (req, res) => {
  const requestId = crypto.randomUUID();
  
  try {
    const { text, accent, voice, speed, pitch } = req.body;
    
    const validation = validateText(text);
    if (!validation.valid) return res.status(400).json({ error: validation.error });

    // 缓存检查
    const cacheKey = generateCacheKey(text, accent, voice, speed, pitch);
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      logger.info(`[${requestId}] 缓存命中`);
      res.set({ 'Content-Type': 'audio/wav', 'Content-Length': cached.length });
      return res.send(cached);
    }

    // 获取语音和口音标签
    const voiceId = VOICE_MAP[voice] || '冰糖';
    const accentTag = ACCENT_TAGS[accent] || '';
    
    // 构建assistant内容（要合成的文本）
    let assistantContent = text.trim();
    if (accentTag) {
      assistantContent = accentTag + assistantContent;
    }

    // 构建user内容（风格控制）
    let userContent = '';
    if (speed > 1.5) userContent += '语速较快，';
    else if (speed < 0.8) userContent += '语速较慢，';
    if (pitch > 1.3) userContent += '音调较高，';
    else if (pitch < 0.8) userContent += '音调较低，';
    if (!userContent) userContent = '自然流畅的语气';

    logger.info(`[${requestId}] 调用TTS`, { accent, voice: voiceId, textLength: text.length });

    // 调用MIMO TTS API
    const response = await axios.post(TTS_API_URL, {
      model: 'mimo-v2.5-tts',
      messages: [
        { role: 'user', content: userContent },
        { role: 'assistant', content: assistantContent }
      ],
      audio: {
        format: 'wav',
        voice: voiceId
      }
    }, {
      headers: {
        'api-key': TTS_API_KEY,
        'Content-Type': 'application/json'
      },
      timeout: 60000,
      responseType: 'json'
    });

    // 提取音频数据
    let audioBuffer;
    const data = response.data;
    
    if (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.audio) {
      const audioData = data.choices[0].message.audio.data;
      audioBuffer = Buffer.from(audioData, 'base64');
    } else {
      throw new Error('无法解析TTS响应');
    }

    // 缓存结果
    ttsCache.set(cacheKey, audioBuffer);
    
    logger.info(`[${requestId}] TTS成功`, { size: audioBuffer.length });

    res.set({ 'Content-Type': 'audio/wav', 'Content-Length': audioBuffer.length });
    res.send(audioBuffer);

  } catch (error) {
    const errorData = error.response?.data;
    logger.error(`[${requestId}] TTS错误`, {
      status: error.response?.status,
      message: error.message,
      data: errorData ? JSON.stringify(errorData) : null
    });
    
    if (error.response?.status === 401) return res.status(401).json({ error: 'API密钥无效' });
    if (error.response?.status === 429) return res.status(429).json({ error: 'API请求频繁，请稍后' });
    
    res.status(500).json({ error: 'TTS服务暂时不可用' });
  }
});

// 文件上传
app.post('/api/upload', uploadLimiter, upload.single('file'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: '未上传文件' });

    const filePath = req.file.path;
    let content;
    try {
      content = fs.readFileSync(filePath, 'utf-8');
    } catch (e) {
      fs.unlinkSync(filePath);
      return res.status(400).json({ error: '无法读取文件' });
    }
    fs.unlinkSync(filePath);

    const validation = validateText(content);
    if (!validation.valid) return res.status(400).json({ error: validation.error });

    res.json({ success: true, text: content, filename: req.file.originalname });
  } catch (error) {
    logger.error('上传错误', { error: error.message });
    res.status(500).json({ error: '文件处理失败' });
  }
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 错误处理
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: '文件超过10MB限制' });
  }
  logger.error('服务器错误', { error: error.message });
  res.status(500).json({ error: '服务器内部错误' });
});

// 启动
app.listen(PORT, () => {
  logger.info(`服务器启动`, { port: PORT });
  console.log(`后端运行在 http://localhost:${PORT}`);
  console.log(`TTS API: ${TTS_API_URL}`);
});