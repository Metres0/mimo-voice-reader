# 快速开始指南

## 5分钟快速上手

### 1. 获取 API 密钥

访问 [小米 MiMo 开放平台](https://platform.xiaomimimo.com/) 注册并获取 API Key。

### 2. 安装项目

```bash
# 克隆项目
git clone https://github.com/yourusername/mimo-voice-reader.git
cd mimo-voice-reader

# 安装依赖
npm run install:all
```

### 3. 配置 API 密钥

编辑 `backend/.env` 文件：

```env
TTS_API_KEY=你的API密钥
```

### 4. 启动应用

```bash
npm start
```

### 5. 访问应用

打开浏览器访问 http://localhost:3000

## 使用说明

### 输入文本

三种方式：
1. **直接输入**: 在文本框中输入文字
2. **上传文件**: 点击"上传文件"按钮（支持 txt/pdf/doc/docx）
3. **剪贴板粘贴**: 点击"从剪贴板粘贴"按钮

### 设置语音参数

- **口音**: 普通话 / 东北话 / 西北话 / 四川话
- **音色**: 男声 / 女声
- **速度**: 0.5x - 3.0x
- **音调**: 0.5 - 2.0

### 生成并播放

1. 点击"生成语音"按钮
2. 等待生成完成
3. 使用播放控制按钮播放音频

## 常见问题

### Q: 启动失败怎么办？

A: 检查以下几点：
- Node.js 版本是否 >= 18.0.0
- 是否正确安装依赖（`npm run install:all`）
- 是否配置了 API 密钥

### Q: 生成语音失败？

A: 检查以下几点：
- API 密钥是否有效
- 网络连接是否正常
- 文本长度是否超过 5000 字符

### Q: 播放没有声音？

A: 检查以下几点：
- 浏览器音量是否开启
- 音频是否正确生成
- 浏览器是否阻止了自动播放

## 下一步

- 查看 [完整文档](README.md) 了解更多功能
- 查看 [API 文档](README.md#api-文档) 了解接口详情
- 提交 [Issue](https://github.com/yourusername/mimo-voice-reader/issues) 反馈问题