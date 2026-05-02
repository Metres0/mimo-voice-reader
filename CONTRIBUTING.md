# 贡献指南

感谢你对 MIMO-Voice-Reader 项目的关注！我们欢迎任何形式的贡献。

## 如何贡献

### 报告 Bug

1. 使用 [Issue](https://github.com/yourusername/mimo-voice-reader/issues) 提交 bug
2. 描述问题的详细信息
3. 提供复现步骤
4. 附上错误日志或截图

### 提交功能请求

1. 使用 [Issue](https://github.com/yourusername/mimo-voice-reader/issues) 提交功能请求
2. 描述功能的用途和预期行为
3. 如果可能，提供设计草图或示例

### 提交代码

1. Fork 本仓库
2. 创建特性分支：`git checkout -b feature/your-feature`
3. 提交更改：`git commit -m 'Add your feature'`
4. 推送到分支：`git push origin feature/your-feature`
5. 创建 Pull Request

## 开发规范

### 代码风格

- 前端使用 TypeScript
- 使用 ESLint 进行代码检查
- 遵循 React Hooks 最佳实践
- 组件使用函数式组件

### Git 提交规范

使用语义化的提交信息：

```
<type>(<scope>): <subject>

<body>

<footer>
```

类型（type）：
- `feat`: 新功能
- `fix`: Bug 修复
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 代码重构
- `test`: 测试相关
- `chore`: 构建/工具相关

示例：
```
feat(tts): 添加四川话口音支持

- 新增四川话口音选项
- 更新口音映射配置
- 添加相关测试用例

Closes #123
```

### 分支命名

- `feature/xxx` - 新功能
- `fix/xxx` - Bug 修复
- `docs/xxx` - 文档更新
- `refactor/xxx` - 代码重构

### Pull Request 规范

1. 确保代码通过 lint 检查
2. 更新相关文档
3. 添加必要的测试
4. 描述更改的内容和原因
5. 关联相关的 Issue

## 开发环境

### 前置要求

- Node.js >= 18.0.0
- npm >= 9.0.0
- MiMo API Key

### 安装开发环境

```bash
# 克隆项目
git clone https://github.com/yourusername/mimo-voice-reader.git
cd mimo-voice-reader

# 安装依赖
npm run install:all

# 配置环境变量
cp backend/.env.example backend/.env
# 编辑 .env 填入 API Key

# 启动开发服务器
npm start
```

### 项目结构

```
mimo-voice-reader/
├── frontend/          # React 前端
├── backend/           # Express 后端
├── docs/              # 文档
└── tests/             # 测试
```

## 行为准则

- 尊重每一位贡献者
- 接受建设性的批评
- 专注于对社区最有利的事情
- 对他人表示同理心

## 许可证

贡献的代码将采用 MIT 许可证。

## 联系方式

如有任何问题，请通过以下方式联系我们：

- 提交 [Issue](https://github.com/yourusername/mimo-voice-reader/issues)
- 发送邮件至：your.email@example.com

感谢你的贡献！