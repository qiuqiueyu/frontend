import express from 'express';
import multer from 'multer';
import { promises as fs } from 'fs';
import path from 'path';
import cors from 'cors';

const app = express();
const PORT = 3000;

// 中间件
app.use(cors());
app.use(express.json());
// 提供静态文件服务
app.use(express.static('.'));

// 配置文件上传
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, './dist/words/');
  },
  filename: function (req, file, cb) {
    // 保持原始文件名
    cb(null, file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: function (req, file, cb) {
    // 只允许JSON文件
    if (file.mimetype === 'application/json' || path.extname(file.originalname) === '.json') {
      cb(null, true);
    } else {
      cb(new Error('只允许上传JSON文件'), false);
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB限制
  }
});

// 获取文件列表
app.get('/api/admin/files', async (req, res) => {
  try {
    const wordsDir = './dist/words/';
    const files = await fs.readdir(wordsDir);
    
    const fileList = [];
    
    for (const file of files) {
      if (file.endsWith('.json')) {
        const filePath = path.join(wordsDir, file);
        const stats = await fs.stat(filePath);
        
        // 读取文件内容计算单词数
        const content = await fs.readFile(filePath, 'utf8');
        const words = JSON.parse(content);
        const wordCount = Array.isArray(words) ? words.length : 0;
        
        fileList.push({
          name: file,
          size: formatFileSize(stats.size),
          words: wordCount,
          lastModified: stats.mtime
        });
      }
    }
    
    res.json(fileList);
  } catch (error) {
    console.error('获取文件列表失败:', error);
    res.status(500).json({ error: '获取文件列表失败' });
  }
});

// 上传文件
app.post('/api/admin/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '没有选择文件' });
    }

    const fileName = req.file.originalname;
    const filePath = req.file.path;
    
    // 验证JSON文件格式
    try {
      const content = await fs.readFile(filePath, 'utf8');
      const jsonData = JSON.parse(content);
      
      // 验证JSON结构
      if (!Array.isArray(jsonData)) {
        throw new Error('JSON文件必须包含单词数组');
      }
      
      // 验证每个单词对象的结构
      for (const word of jsonData) {
        if (!word.word || !word.meaning) {
          throw new Error('每个单词对象必须包含word和meaning字段');
        }
      }
      
      console.log(`文件 ${fileName} 上传成功，包含 ${jsonData.length} 个单词`);
      
      res.json({ 
        success: true, 
        message: `文件 ${fileName} 上传成功`,
        wordCount: jsonData.length
      });
      
    } catch (parseError) {
      // 如果JSON格式错误，删除上传的文件
      await fs.unlink(filePath);
      res.status(400).json({ 
        error: `JSON文件格式错误: ${parseError.message}` 
      });
    }
    
  } catch (error) {
    console.error('文件上传失败:', error);
    res.status(500).json({ error: '文件上传失败' });
  }
});

// JSON数据上传API（用于更新现有文件）
app.post('/api/admin/update', async (req, res) => {
  try {
    const { filename, content } = req.body;
    
    if (!filename || !content) {
      return res.status(400).json({ error: '缺少文件名或内容' });
    }
    
    // 验证JSON结构
    if (!Array.isArray(content)) {
      return res.status(400).json({ error: '内容必须是单词数组' });
    }
    
    // 验证每个单词对象的结构
    for (const word of content) {
      if (!word.word || !word.meaning) {
        return res.status(400).json({ error: '每个单词对象必须包含word和meaning字段' });
      }
    }
    
    // 保存到文件
    const filePath = path.join('./dist/words', filename);
    await fs.writeFile(filePath, JSON.stringify(content, null, 2), 'utf8');
    
    console.log(`文件 ${filename} 更新成功，包含 ${content.length} 个单词`);
    
    res.json({ 
      success: true, 
      message: `文件 ${filename} 更新成功`,
      wordCount: content.length
    });
    
  } catch (error) {
    console.error('文件更新失败:', error);
    res.status(500).json({ error: '文件更新失败' });
  }
});

// 获取文件内容
app.get('/api/admin/file/:filename', async (req, res) => {
  try {
    const fileName = req.params.filename;
    const filePath = path.join('./dist/words/', fileName);
    
    // 安全检查：确保文件在words目录内
    if (!fileName.endsWith('.json') || fileName.includes('..')) {
      return res.status(400).json({ error: '无效的文件名' });
    }
    
    const content = await fs.readFile(filePath, 'utf8');
    const jsonData = JSON.parse(content);
    
    res.json(jsonData);
  } catch (error) {
    console.error('读取文件失败:', error);
    res.status(500).json({ error: '读取文件失败' });
  }
});

// 删除文件
app.delete('/api/admin/file/:filename', async (req, res) => {
  try {
    const fileName = req.params.filename;
    const filePath = path.join('./dist/words/', fileName);
    
    // 安全检查
    if (!fileName.endsWith('.json') || fileName.includes('..')) {
      return res.status(400).json({ error: '无效的文件名' });
    }
    
    await fs.unlink(filePath);
    res.json({ success: true, message: `文件 ${fileName} 已删除` });
    
  } catch (error) {
    console.error('删除文件失败:', error);
    res.status(500).json({ error: '删除文件失败' });
  }
});

// 工具函数：格式化文件大小
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// 用户认证API
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  
  // 简单的模拟登录验证
  if (username && password) {
    // 模拟JWT令牌
    const token = 'mock-jwt-token-' + Date.now();
    res.json({
      message: '登录成功',
      token: token,
      user: {
        id: 'mock-user-id',
        username: username
      }
    });
  } else {
    res.status(400).json({
      error: '用户名和密码不能为空'
    });
  }
});

app.post('/api/register', (req, res) => {
  const { username, password, email } = req.body;
  
  if (username && password && email) {
    res.json({
      message: '注册成功',
      token: 'mock-jwt-token-' + Date.now(),
      user: {
        id: 'mock-user-id',
        username: username,
        email: email
      }
    });
  } else {
    res.status(400).json({
      error: '用户名、密码和邮箱不能为空'
    });
  }
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: '服务运行正常',
    timestamp: new Date().toISOString()
  });
});

// 用户资料更新API
app.post('/api/user/update', (req, res) => {
  const { username, password, email } = req.body;
  
  if (username && password) {
    res.json({
      message: '用户信息更新成功',
      user: {
        id: 'mock-user-id',
        username: username,
        email: email || 'user@example.com'
      }
    });
  } else {
    res.status(400).json({
      error: '用户名和密码不能为空'
    });
  }
});

// 用户资料更新API (PUT方法)
app.put('/api/user/update', (req, res) => {
  const { email, password } = req.body;
  
  // 验证至少提供一个字段
  if (!email && !password) {
    return res.status(400).json({
      error: '至少需要提供邮箱或密码中的一个',
      code: 'INVALID_REQUEST'
    });
  }
  
  // 验证邮箱格式（如果提供）
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      error: '邮箱格式不正确',
      code: 'INVALID_REQUEST'
    });
  }
  
  // 验证密码长度（如果提供）
  if (password && password.length < 6) {
    return res.status(400).json({
      error: '密码长度至少6位',
      code: 'INVALID_REQUEST'
    });
  }
  
  // 计算更新的字段数量
  let updatedFields = 0;
  if (email) updatedFields++;
  if (password) updatedFields++;
  
  res.json({
    message: '用户信息更新成功',
    updatedFields: updatedFields
  });
});

// 用户设置API
app.get('/api/user/settings', (req, res) => {
  res.json({
    user: {
      id: 'mock-user-id',
      username: 'test001',
      email: 'test@example.com',
      settings: {
        theme: 'light',
        language: 'zh-CN',
        notifications: true
      }
    }
  });
});

// 用户进度API
app.get('/api/user/progress', (req, res) => {
  res.json({
    totalWords: 0,
    learnedWords: 0,
    streakDays: 0,
    studyTime: 0,
    lastStudyDate: null
  });
});

// 用户统计API
app.get('/api/user/stats', (req, res) => {
  res.json({
    totalWords: 0,
    learnedWords: 0,
    masteredWords: 0,
    streakDays: 0,
    totalStudyTime: 0,
    averageStudyTime: 0,
    lastStudyDate: null
  });
});

// 管理员界面路由
app.get('/admin', (req, res) => {
  res.redirect('/admin.html');
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`管理员服务器运行在 http://localhost:${PORT}`);
  console.log(`管理员界面: http://localhost:${PORT}/admin.html`);
  console.log(`管理员界面(重定向): http://localhost:${PORT}/admin`);
});

// 错误处理
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: '文件大小超过限制（10MB）' });
    }
  }
  
  console.error('服务器错误:', error);
  res.status(500).json({ error: '服务器内部错误' });
});
