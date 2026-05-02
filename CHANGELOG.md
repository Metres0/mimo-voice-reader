# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-05-02

### Added

#### 前端功能
- 文本输入区域：支持直接输入、文件上传、剪贴板粘贴
- TTS控制面板：口音选择、音色选择、速度调节、音调调节
- 播放控制：播放/暂停、停止、进度条、音量调节
- 字符计数器：实时显示文本长度
- 加载状态：全局加载遮罩层
- 错误提示：友好的错误信息展示
- 响应式设计：支持桌面和移动端

#### 后端功能
- TTS API代理：安全调用MiMo-V2.5-TTS API
- 文件上传：支持txt、pdf、doc、docx格式
- 智能缓存：基于内容哈希的缓存机制
- 频率限制：防止API滥用
- 日志系统：Winston结构化日志
- 安全防护：Helmet安全头、输入验证

#### TTS功能
- 4种口音：普通话、东北话、西北话、四川话
- 2种音色：男声（苏打）、女声（冰糖）
- 速度控制：0.5x - 3.0x 倍速
- 音调控制：0.5 - 2.0 音调调节

### Security
- API密钥仅存储在后端
- 前端通过后端代理调用API
- 请求频率限制
- 输入验证和文件大小限制

## [Unreleased]

### Planned
- 播放列表功能
- 历史记录
- 更多音色选择
- 批量转换
- 主题切换
- 快捷键支持