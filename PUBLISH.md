# 发布指南

本文档说明如何发布 CimiData MCP Server。

## 📋 发布前检查清单

- [ ] 更新 `package.json` 中的版本号
- [ ] 确保 `index.js` 和 `README.md` 已更新
- [ ] 运行测试确保所有功能正常
- [ ] 更新 CHANGELOG.md（如果有）

## 🚀 发布到 npm

### 1. 注册 npm 账号

如果还没有 npm 账号，访问 https://www.npmjs.com/ 注册

### 2. 登录 npm

```bash
npm login
```

### 3. 检查包名是否可用

```bash
npm view cimi-data-mcp-server
```

如果显示 `404` 说明包名可用。

### 4. 发布

```bash
# 首次发布
npm publish

# 或者发布 beta 版本
npm publish --tag beta
```

### 5. 验证发布

访问 https://www.npmjs.com/package/cimi-data-mcp-server 确认发布成功

## 📦 发布到 GitHub

### 1. 初始化 Git 仓库

```bash
git init
```

### 2. 添加 .gitignore

已创建，包含以下内容：
```
node_modules/
.DS_Store
.env
*.log
dist/
```

### 3. 提交代码

```bash
git add .
git commit -m "Initial commit: CimiData MCP Server v1.0.0"
```

### 4. 创建 GitHub 仓库

访问 https://github.com/new 创建新仓库

### 5. 推送到 GitHub

```bash
# 添加远程仓库（替换为你的仓库地址）
git remote add origin https://github.com/yourusername/cimi-data-mcp-server.git

# 推送代码
git branch -M main
git push -u origin main
```

### 6. 创建 Release

在 GitHub 上：
1. 进入仓库页面
2. 点击 "Releases"
3. 点击 "Create a new release"
4. 填写版本号和发布说明
5. 点击 "Publish release"

## 📝 发布说明模板

```
## CimiData MCP Server v1.0.0

### 🎉 首次发布

此版本包含以下功能：

- ✅ 13 个微信公众号数据分析工具
- ✅ 支持公众号信息查询
- ✅ 支持文章数据统计
- ✅ 支持爆款文章发现
- ✅ 支持网络热榜查询

### 安装方法

```bash
npm install -g cimi-data-mcp-server
```

### 使用方法

详见 README.md

### 已知问题

- 首次查询某些公众号可能需要 30-60 秒采集数据

### 贡献者

感谢所有贡献者！

### 许可证

MIT
```

## 🔄 更新版本

### 1. 更新版本号

```bash
# 更新 minor 版本
npm version minor

# 或更新 patch 版本
npm version patch

# 或更新 major 版本
npm version major
```

### 2. 发布

```bash
git push
git push --tags
npm publish
```

## 📊 发布后

1. 在社区分享（如 Reddit、Twitter、技术论坛）
2. 告知次幽数据官方（如果能联系到的话）
3. 收集用户反馈
4. 根据反馈持续改进

## ⚠️ 注意事项

1. **不要将 .env 文件提交到仓库** - 已添加到 .gitignore
2. **API 密钥安全** - 用户需要自行配置自己的密钥
3. **API 费用** - 明确告知用户这是付费 API
4. **版本管理** - 遵循语义化版本规范

## 🔗 有用的链接

- [npm 发布文档](https://docs.npmjs.com/cli/v9/commands/npm-publish)
- [语义化版本](https://semver.org/lang/zh-CN/)
- [MCP 官方文档](https://modelcontextprotocol.io/)
