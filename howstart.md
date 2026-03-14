# 俄语单词背诵应用 - 项目启动说明

## 📋 项目概述

这是一个基于Vue.js的俄语单词学习应用，帮助用户高效背诵俄语单词。项目包含前端Vue.js应用和后端管理服务器。

## 🚀 快速启动

### 环境要求
- Node.js (推荐版本 16+)
- npm 或 yarn

### 启动步骤

#### 1. 进入项目目录
```bash
cd /home/devbox/project
```

#### 2. 安装依赖
```bash
npm install
```

#### 3. 启动Vue.js开发服务器
```bash
npm run dev
```

#### 4. 访问应用
- **前端应用**: http://localhost:3000
- **网络访问**: http://10.107.254.53:3000

## 📁 项目结构

```
project/
├── src/                          # Vue.js源代码
│   ├── App.vue                   # 主应用组件
│   ├── main.js                   # 应用入口
│   ├── assets/                   # 静态资源
│   │   ├── base.css
│   │   ├── logo.svg
│   │   └── main.css
│   ├── components/               # Vue组件
│   │   ├── AppLayout.vue
│   │   ├── BasePage.vue
│   │   ├── HomePage.vue
│   │   ├── SettingsPage.vue
│   │   ├── VoiceManager.vue
│   │   ├── VoiceSettingsPage.vue
│   │   ├── VoiceTestPage.vue
│   │   └── icons/                # 图标组件
│   └── utils/                    # 工具函数
│       └── ProgressManager.js
├── public/                       # 公共静态资源
│   └── favicon.ico
├── words/                        # 单词数据文件
├── backend/                      # 后端API服务
│   ├── package.json
│   └── server.js
├── dist/                         # 构建输出目录
├── index.html                    # 主HTML文件
├── package.json                  # 项目配置
├── vite.config.js               # Vite配置
└── README.md                     # 项目说明
```

## ⚙️ 配置说明

### package.json 配置
```json
{
  "name": "russian-vocab-app",
  "version": "1.0.0",
  "description": "俄语单词背诵应用 - Vue.js前端",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "vue": "^3.3.4"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^4.2.3",
    "vite": "^4.4.5"
  }
}
```

### Vite配置 (vite.config.js)
```javascript
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    host: "0.0.0.0",
    port: "3000",
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'https://lmcdwdrlrcvu.sealoshzh.site',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api/, '/api')
      }
    }
  }
})
```

## 🛠️ 开发命令

### 前端开发
```bash
# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

### 后端管理服务器
```bash
# 启动管理员服务器
cd /home/devbox/project
chmod +x start-admin.sh
./start-admin.sh

# 或直接运行
node admin-server.js
```

## 🌟 功能特性

### 核心功能
- 🔐 **用户系统**: 支持登录/注册功能
- ⚙️ **个性化设置**: 可配置每日学习单词数量、学习时长、提醒时间
- 📚 **智能学习**: 显示俄语单词、中文释义和例句
- 🔊 **发音功能**: 支持单词发音播放
- 💡 **提示系统**: 提供学习提示功能
- 📊 **进度跟踪**: 实时显示学习进度
- 📱 **响应式设计**: 完美适配手机和电脑

### 单词分类系统
- **大学俄语1**: 基础俄语词汇，适合初学者
- **大学俄语2**: 校园生活相关词汇
- **大学俄语3**: 文化文学相关词汇
- **大学俄语4**: 社会政治相关词汇
- **商务俄语**: 商务交流常用词汇
- **旅游俄语**: 旅游出行相关词汇

## 🔧 故障排除

### 常见问题

#### 1. 依赖安装失败
```bash
# 清理缓存重新安装
rm -rf node_modules package-lock.json
npm install
```

#### 2. 端口被占用
```bash
# 检查端口占用
lsof -i :3000

# 杀死占用进程
pkill -f "vite"
```

#### 3. ES模块错误
如果遇到 `require is not defined` 错误，检查：
- package.json 中是否设置了 `"type": "module"`
- 确保使用 ES6 import 语法而不是 CommonJS require

### 启动验证
```bash
# 检查服务器状态
curl -s http://localhost:3000 | head -10

# 检查进程
ps aux | grep -E "(vite|node)" | grep -v grep
```

## 📱 访问方式

### 本地访问
- **开发环境**: http://localhost:3000
- **管理员界面**: http://localhost:3001/admin.html

### 网络访问
- **局域网访问**: http://10.107.254.53:3000
- 支持手机和电脑同时访问

## 🎯 使用说明

1. **首次使用**: 在浏览器中打开 http://localhost:3000
2. **登录系统**: 输入任意用户名和密码（演示版本）
3. **配置设置**: 在设置页面选择学习教材和参数
4. **开始学习**: 进入学习页面开始背诵俄语单词

## 📝 开发说明

- 这是一个纯前端应用，主要数据存储在浏览器本地存储中
- 支持热重载，修改代码后自动刷新
- 所有Vue组件位于 `src/components/` 目录
- 单词数据文件位于 `words/` 目录，支持JSON格式

## 🔄 更新日志

- **v1.0.0**: 初始版本，支持基础单词学习功能
- 支持Vue.js 3 + Vite构建
- 响应式设计，支持移动端
- 多教材分类系统

## 🔧 管理员功能

### 启动管理员服务器

管理员服务器用于上传和管理课程JSON文件。

#### 方法一：同时启动两个服务器（推荐）

```bash
# 进入项目目录
cd /home/devbox/project

# 同时启动Vue.js应用和管理员服务器
./start-both.sh
```

#### 方法二：分别启动

```bash
# 启动管理员服务器
cd /home/devbox/project
cp admin-package.json package.json
npm install
npm run dev
```

#### 访问管理员界面

- **管理员界面**: http://localhost:3001/admin.html
- **管理员API**: http://localhost:3001/api/admin/

### 文件上传功能

1. 打开管理员界面
2. 输入管理员密码：`admin123`
3. 选择或拖拽JSON文件到上传区域
4. 点击"确认更新文件"

### 支持的JSON文件格式

```json
[
  {
    "word": "俄语单词",
    "meaning": "中文意思",
    "example": "俄语例句",
    "exampleCn": "中文例句"
  }
]
```

---

**注意**: 项目启动成功后，Vite开发服务器会显示类似以下信息：
```
VITE v4.5.14  ready in 480 ms
➜  Local:   http://localhost:3000/
➜  Network: http://10.107.254.53:3000/
```

管理员服务器会显示：
```
管理员服务器运行在 http://localhost:3001
管理员界面: http://localhost:3001/admin.html
```

表示项目已成功启动，可以开始使用了！
