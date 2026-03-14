
下面是后端发来的文件


一个基于node.js的后端项目，我的数据库api链接方式：mongodb://root:sdzr5fq8@test-db-mongodb.ns-n2bpwipm.svc:27017
前端是俄语学习Russiaapp项目，他规定了如下api接口
# 俄语单词背诵应用 API 文档

## 概述

本文档描述了俄语单词背诵应用的后端API接口。所有API都使用JSON格式进行数据交换，并使用JWT令牌进行身份验证。

**基础URL**: `https://lmcdwdrlrcvu.sealoshzh.site/api`

## 认证方式

大部分API需要JWT令牌认证，令牌需要在请求头中传递：

```
Authorization: Bearer <JWT_TOKEN>
```

## 1. 用户认证接口

### 1.1 用户注册

**接口**: `POST /api/register`

**描述**: 注册新用户

**请求体**:
```json
{
  "username": "用户名",
  "password": "密码",
  "email": "邮箱(可选)"
}
```

**响应**:
```json
{
  "message": "注册成功",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "用户名",
    "email": "邮箱"
  }
}
```

**错误响应**:
```json
{
  "error": "用户名已存在"
}
```

### 1.2 用户登录

**接口**: `POST /api/login`

**描述**: 用户登录

**请求体**:
```json
{
  "username": "用户名",
  "password": "密码"
}
```

**响应**:
```json
{
  "message": "登录成功",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "用户名",
    "email": "邮箱"
  }
}
```

**错误响应**:
```json
{
  "error": "用户名或密码错误"
}
```

### 1.3 验证令牌

**接口**: `GET /api/verify`

**描述**: 验证JWT令牌是否有效

**请求头**:
```
Authorization: Bearer <JWT_TOKEN>
```

**响应**:
```json
{
  "valid": true,
  "user": {
    "userId": 1,
    "username": "用户名"
  }
}
```

## 2. 用户设置接口

### 2.1 获取用户设置

**接口**: `GET /api/user/settings`

**描述**: 获取用户的个人设置

**请求头**:
```
Authorization: Bearer <JWT_TOKEN>
```

**响应**:
```json
{
  "settings": {
    "wordCount": 20,
    "studyMinutes": 30,
    "remindTime": "evening",
    "mastered": "1000",
    "wordCategory": "college1"
  }
}
```

### 2.2 更新用户设置

**接口**: `PUT /api/user/settings`

**描述**: 更新用户的个人设置

**请求头**:
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**请求体**:
```json
{
  "settings": {
    "wordCount": 25,
    "studyMinutes": 45,
    "remindTime": "morning",
    "mastered": "2000",
    "wordCategory": "college2"
  }
}
```

**响应**:
```json
{
  "message": "设置更新成功"
}
```

### 2.3 更新用户信息

**接口**: `PUT /api/user/update`

**描述**: 更新用户的基本信息（密码、邮箱）

**请求头**:
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**请求体**:
```json
{
  "email": "newemail@example.com",
  "password": "newpassword123"
}
```

**参数说明**:
- `email`: 新邮箱地址，可选，需符合邮箱格式
- `password`: 新密码，可选，最少6个字符
- 至少需要提供其中一个字段

**成功响应** (200):
```json
{
  "message": "用户信息更新成功",
  "updatedFields": 2
}
```

**错误响应**:
```json
{
  "error": "邮箱格式不正确",
  "code": "INVALID_REQUEST"
}
```

**测试示例**:
```bash
# 只更新邮箱
curl -X PUT https://lmcdwdrlrcvu.sealoshzh.site/api/user/update \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"email":"newemail@example.com"}'

# 只更新密码
curl -X PUT https://lmcdwdrlrcvu.sealoshzh.site/api/user/update \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"password":"newpassword123"}'

# 同时更新邮箱和密码
curl -X PUT https://lmcdwdrlrcvu.sealoshzh.site/api/user/update \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"email":"newemail@example.com","password":"newpassword123"}'
```

**业务逻辑**:
1. 验证JWT令牌有效性
2. 检查邮箱格式（如果提供）
3. 检查密码长度（如果提供）
4. 对密码进行bcrypt加密
5. 更新数据库中的用户信息
6. 返回更新结果

**安全注意事项**:
- 密码必须经过bcrypt加密存储
- 邮箱格式必须通过正则表达式验证
- 密码长度最少6位
- 需要有效的JWT令牌才能访问

## 3. 学习进度接口

### 3.1 获取学习进度

**接口**: `GET /api/user/progress`

**描述**: 获取用户的学习进度统计

**请求头**:
```
Authorization: Bearer <JWT_TOKEN>
```

**响应**:
```json
{
  "progress": {
    "learnedCount": 15,
    "totalWords": 100,
    "lastStudyDate": "2024-01-15",
    "streakDays": 5,
    "todayLearned": 8
  }
}
```

### 3.2 更新学习进度

**接口**: `POST /api/user/progress`

**描述**: 更新用户的学习进度

**请求头**:
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**请求体**:
```json
{
  "action": "learned",
  "wordId": "word_123",
  "category": "college1"
}
```

**参数说明**:
- `action`: 操作类型，可选值：`"learned"`（已学习）、`"mastered"`（已掌握）

**响应**:
```json
{
  "message": "进度更新成功",
  "progress": {
    "learnedCount": 16,
    "totalWords": 100
  }
}
```

## 4. 单词管理接口

### 4.1 获取单词列表

**接口**: `GET /api/words`

**描述**: 获取指定分类的单词列表

**请求头**:
```
Authorization: Bearer <JWT_TOKEN>
```

**查询参数**:
- `category`: 单词分类（如：college1, college2, business等）
- `limit`: 返回单词数量限制（可选，默认20）
- `offset`: 偏移量（可选，默认0）

**示例**: `GET /api/words?category=college1&limit=20&offset=0`

**响应**:
```json
{
  "words": [
    {
      "id": "word_1",
      "word": "привет",
      "meaning": "你好",
      "exampleRu": "Привет! Как дела?",
      "exampleCn": "你好！怎么样？"
    },
    {
      "id": "word_2",
      "word": "спасибо",
      "meaning": "谢谢",
      "exampleRu": "Спасибо за помощь!",
      "exampleCn": "谢谢你的帮助！"
    }
  ],
  "total": 100,
  "category": "college1",
  "hasMore": true
}
```

### 4.2 标记单词掌握状态

**接口**: `POST /api/words/master`

**描述**: 标记单词的掌握状态

**请求头**:
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**请求体**:
```json
{
  "wordId": "word_123",
  "mastered": true
}
```

**响应**:
```json
{
  "message": "单词状态更新成功"
}
```

### 4.3 获取单词分类

**接口**: `GET /api/words/categories`

**描述**: 获取所有可用的单词分类

**请求头**:
```
Authorization: Bearer <JWT_TOKEN>
```

**响应**:
```json
{
  "categories": [
    {
      "id": "college1",
      "name": "大学俄语1",
      "description": "基础俄语词汇，适合初学者",
      "level": "初级",
      "wordCount": 100
    },
    {
      "id": "college2",
      "name": "大学俄语2",
      "description": "校园生活相关词汇",
      "level": "初级",
      "wordCount": 120
    }
  ]
}
```

## 5. 学习统计接口

### 5.1 获取学习统计

**接口**: `GET /api/user/stats`

**描述**: 获取用户的学习统计数据

**请求头**:
```
Authorization: Bearer <JWT_TOKEN>
```

**查询参数**:
- `period`: 统计周期，可选值：`"week"`、`"month"`、`"year"`（默认：week）

**响应**:
```json
{
  "stats": {
    "totalWordsLearned": 150,
    "totalStudyTime": 1200,
    "averageDailyWords": 8,
    "streakDays": 12,
    "weeklyProgress": [
      {"date": "2024-01-15", "words": 10},
      {"date": "2024-01-16", "words": 8},
      {"date": "2024-01-17", "words": 12}
    ]
  }
}
```

## 6. 系统接口

### 6.1 健康检查

**接口**: `GET /api/health`

**描述**: 检查服务是否正常运行

**响应**:
```json
{
  "status": "OK",
  "message": "服务运行正常",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## 错误处理

### 错误响应格式

所有错误都使用统一的响应格式：

```json
{
  "error": "错误描述",
  "code": "ERROR_CODE",
  "details": "详细错误信息（可选）"
}
```

### 常见错误码

| 状态码 | 错误码 | 描述 |
|--------|--------|------|
| 400 | INVALID_REQUEST | 请求参数错误 |
| 401 | UNAUTHORIZED | 未授权/登录失败 |
| 403 | FORBIDDEN | 令牌无效或过期 |
| 404 | NOT_FOUND | 资源不存在 |
| 409 | CONFLICT | 资源冲突（如用户名已存在） |
| 500 | INTERNAL_ERROR | 服务器内部错误 |

### 示例错误响应

```json
{
  "error": "用户名已存在",
  "code": "CONFLICT"
}
```

```json
{
  "error": "令牌已过期",
  "code": "FORBIDDEN"
}
```

## 数据库表结构

### 用户表 (users)
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  email TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  settings TEXT DEFAULT '{}'
);
```

### 学习进度表 (user_progress)
```sql
CREATE TABLE user_progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  word_id TEXT NOT NULL,
  category TEXT NOT NULL,
  mastered BOOLEAN DEFAULT FALSE,
  learned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users (id)
);
```

### 学习统计表 (study_stats)
```sql
CREATE TABLE study_stats (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  study_date DATE NOT NULL,
  words_learned INTEGER DEFAULT 0,
  study_time INTEGER DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users (id)
);
```

## 开发说明

### 环境要求
- Node.js 14+
- SQLite3
- Express.js

### 安装依赖
```bash
npm install express cors bcryptjs jsonwebtoken sqlite3 body-parser
```

### 启动服务
```bash
npm start
# 或开发模式
npm run dev
```

### 环境变量
```bash
PORT=8080
JWT_SECRET=your-secret-key-change-in-production
```

## 测试示例

### 使用curl测试注册
```bash
curl -X POST https://lmcdwdrlrcvu.sealoshzh.site/api/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"123456","email":"test@example.com"}'
```

### 使用curl测试登录
```bash
curl -X POST https://lmcdwdrlrcvu.sealoshzh.site/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"123456"}'
```

### 使用curl测试获取设置
```bash
curl -X GET https://lmcdwdrlrcvu.sealoshzh.site/api/user/settings \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```
