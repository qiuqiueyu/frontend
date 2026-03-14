# 秋秋俄语世界 - 技术实现详解 README 2.0

## 📚 项目概述

**秋秋俄语世界** 是一个基于Vue.js 3的现代化俄语单词学习应用，采用科学的艾宾浩斯遗忘曲线理论，结合现代Web技术栈，为用户提供高效的俄语单词记忆体验。项目采用前后端分离架构，前端负责单词学习和用户界面，后端提供用户认证、文件管理和API服务。

---

## 🗄️ 1. localStorage数据结构与工作原理

### 1.1 核心存储架构

系统使用多个localStorage键来管理不同类型的学习数据，实现完全本地化的数据存储：

```javascript
// 主要存储键
const STORAGE_KEYS = {
  PROGRESS: 'russian_learning_progress',    // 总体学习进度
  MASTERY: 'wordMasteryStatus',            // 单词掌握状态
  WORDS: 'russian_learning_words',         // 单词数据
  DAILY: 'russian_learning_daily'          // 每日学习记录
};
```

### 1.2 单词掌握状态数据结构

**存储键：** `'wordMasteryStatus'`

每个单词包含以下关键字段：

```javascript
{
  "привет": {
    masteryLevel: 2,                    // 熟练程度数值（-∞到+∞）
    lastReview: "2024-01-25",          // 最后复习日期
    reviewCount: 3,                     // 点击"下一个"按钮的总次数
    masteryStatus: "掌握",              // 掌握状态：'未掌握'/'模糊'/'掌握'
    masteryStat: true                  // 掌握统计（布尔值）
  }
}
```

**关键代码实现：**

```javascript
// 标记单词掌握状态的核心方法
markWordMastery(choice) {
  const wordId = this.currentWord.word;
  const today = this.getLocalDate();
  
  // 初始化单词熟练程度数据
  if (!this.wordMasteryStatus[wordId]) {
    this.wordMasteryStatus[wordId] = {
      masteryLevel: 0, // 默认熟练程度为0
      lastReview: today,
      reviewCount: 0,
      masteryStatus: '未掌握',
      masteryStat: false
    };
  }
  
  // 根据用户选择更新熟练程度
  let masteryChange = 0;
  switch (choice) {
    case 'know': masteryChange = 1; break;      // 认识 +1
    case 'unclear': masteryChange = -1; break;  // 模糊 -1
    case 'forget': masteryChange = -2; break;   // 忘记 -2
  }
  
  // 更新熟练程度和状态
  this.wordMasteryStatus[wordId].masteryLevel += masteryChange;
  this.wordMasteryStatus[wordId].lastReview = today;
  this.wordMasteryStatus[wordId].reviewCount++;
  
  // 计算掌握状态
  const masteryLevel = this.wordMasteryStatus[wordId].masteryLevel;
  if (masteryLevel >= 2) {
    this.wordMasteryStatus[wordId].masteryStatus = '掌握';
    this.wordMasteryStatus[wordId].masteryStat = true;
  } else if (masteryLevel >= 1) {
    this.wordMasteryStatus[wordId].masteryStatus = '模糊';
  } else {
    this.wordMasteryStatus[wordId].masteryStatus = '未掌握';
  }
  
  // 保存到localStorage
  localStorage.setItem('wordMasteryStatus', JSON.stringify(this.wordMasteryStatus));
}
```

### 1.3 学习进度数据结构

**存储键：** `'studyProgress'`

```javascript
{
  totalWordsLearned: 517,        // 总学习单词数
  totalStudyTime: 0,             // 累计学习时间
  streakDays: 0,                 // 连续学习天数
  lastStudyDate: "2024-01-25",   // 最后学习日期
  learnedWords: [                // 历史学习记录
    {
      word: "привет",
      meaning: "你好",
      category: "大学俄语1",
      learnedAt: "2024-01-25T10:30:00Z",
      lastReviewedAt: "2024-01-25T15:20:00Z",
      masteryLevel: 2,
      masteryStatus: "掌握"
    }
  ],
  todayLearnedWords: [           // 今日学习记录
    {
      word: "привет",
      meaning: "你好",
      exampleRu: "Привет, как дела?",
      exampleCn: "你好，怎么样？",
      learnedAt: "2024-01-25T10:30:00Z",
      status: "know",
      mastery: { /* 完整掌握状态对象 */ },
      masteryLevel: 2,
      masteryStatus: "掌握",
      isReview: false
    }
  ]
}
```

### 1.4 服务端压力减轻机制

**本地缓存策略：**
- 所有学习数据完全存储在用户本地
- 减少服务器请求，提升响应速度
- 支持离线学习，无需网络连接
- 数据持久化，防止学习进度丢失

**关键实现代码：**

```javascript
// 自动保存学习进度
saveStudyProgress() {
  const progressData = {
    totalWordsLearned: this.totalWordsLearned,
    totalStudyTime: this.totalStudyTime,
    streakDays: this.streakDays,
    lastStudyDate: this.getLocalDate(),
    learnedWords: this.learnedWords,
    todayLearnedWords: this.todayLearnedWords
  };
  
  localStorage.setItem('studyProgress', JSON.stringify(progressData));
  console.log('学习进度已保存到本地');
}
```

---

## 📊 2. ECharts图表绘制技术

### 2.1 掌握度分析饼图实现

**核心代码：**

```javascript
// 初始化掌握度饼图
initMasteryPieChart() {
  const chartContainer = document.getElementById('masteryPieChart');
  if (!chartContainer) return;
  
  // 销毁现有图表
  if (this.masteryPieChart) {
    this.masteryPieChart.dispose();
    this.masteryPieChart = null;
  }
  
  // 计算掌握度数据
  const masteryData = this.calculateMasteryData();
  
  // 初始化ECharts实例
  this.masteryPieChart = echarts.init(chartContainer);
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'horizontal',
      bottom: '5%',
      data: ['已掌握', '模糊', '未掌握']
    },
    series: [{
      name: '掌握度',
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['50%', '45%'],
      data: [
        { value: masteryData.mastered, name: '已掌握', itemStyle: { color: '#4CAF50' } },
        { value: masteryData.unclear, name: '模糊', itemStyle: { color: '#FF9800' } },
        { value: masteryData.notMastered, name: '未掌握', itemStyle: { color: '#F44336' } }
      ],
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }]
  };
  
  this.masteryPieChart.setOption(option);
}
```

### 2.2 数据计算与更新机制

```javascript
// 计算掌握度数据
calculateMasteryData() {
  let mastered = 0;
  let unclear = 0;
  let notMastered = 0;
  
  // 遍历所有单词掌握状态
  Object.values(this.wordMasteryStatus).forEach(status => {
    if (status.masteryLevel >= 2) {
      mastered++;
    } else if (status.masteryLevel >= 1) {
      unclear++;
    } else {
      notMastered++;
    }
  });
  
  return { mastered, unclear, notMastered };
}

// 更新图表数据
updateMasteryPieChart() {
  if (this.masteryPieChart && this.currentPage === 'stats') {
    const masteryData = this.calculateMasteryData();
    
    const option = {
      series: [{
        data: [
          { value: masteryData.mastered, name: '已掌握', itemStyle: { color: '#4CAF50' } },
          { value: masteryData.unclear, name: '模糊', itemStyle: { color: '#FF9800' } },
          { value: masteryData.notMastered, name: '未掌握', itemStyle: { color: '#F44336' } }
        ]
      }]
    };
    
    this.masteryPieChart.setOption(option, true);
  }
}
```

### 2.3 响应式图表处理

```javascript
// 响应式处理
window.addEventListener('resize', () => {
  if (this.masteryPieChart) {
    this.masteryPieChart.resize();
  }
});
```

---

## 🧠 3. 复习策略与艾宾浩斯曲线实现

### 3.1 艾宾浩斯遗忘曲线理论基础

**遗忘规律：**
- 20分钟后：遗忘42%
- 1小时后：遗忘56%
- 1天后：遗忘74%
- 1周后：遗忘77%
- 1个月后：遗忘79%

**最佳复习时间点：**
- 第1次复习：学习后1天
- 第2次复习：学习后3天
- 第3次复习：学习后7天
- 第4次复习：学习后15天
- 第5次复习：学习后30天

### 3.2 复习策略实现

**核心代码：**

```javascript
// 生成复习单词列表
generateReviewWords(count) {
  if (this.learnedWords.length === 0) {
    this.reviewWords = [];
    return;
  }
  
  // 按优先级排序：最近学的单词优先复习
  const sortedWords = this.learnedWords
    .filter(word => word.firstLearned !== this.getLocalDate()) // 排除今天新学的
    .sort((a, b) => {
      // 按学习时间倒序，最近学的优先
      return new Date(b.firstLearned) - new Date(a.firstLearned);
    });
  
  // 选择前N个单词进行复习
  this.reviewWords = sortedWords.slice(0, count);
}

// 计算复习间隔
calculateReviewInterval(masteryLevel, reviewCount) {
  const baseInterval = 1; // 基础间隔1天
  
  // 根据掌握程度调整间隔
  if (masteryLevel >= 3) {
    return baseInterval * Math.pow(2, reviewCount); // 指数增长
  } else if (masteryLevel >= 2) {
    return baseInterval * (reviewCount + 1); // 线性增长
  } else {
    return baseInterval; // 保持1天间隔
  }
}

// 检查是否需要复习
shouldReviewWord(wordId) {
  const mastery = this.wordMasteryStatus[wordId];
  if (!mastery) return false;
  
  const today = this.getLocalDate();
  const lastReview = mastery.lastReview;
  const daysSinceReview = Math.floor((new Date(today) - new Date(lastReview)) / (1000 * 60 * 60 * 24));
  
  const requiredInterval = this.calculateReviewInterval(mastery.masteryLevel, mastery.reviewCount);
  
  return daysSinceReview >= requiredInterval;
}
```

### 3.3 智能复习触发机制

```javascript
// 自动复习触发
if (this.newWordsCount >= this.maxNewWordsPerRound) {
  this.enterReviewMode();
}

// 进入复习模式
enterReviewMode() {
  this.isReviewMode = true;
  this.currentReviewIndex = 0;
  this.reviewWords = this.getPendingReviewWords();
  console.log('进入复习模式，待复习单词数:', this.reviewWords.length);
}

// 获取待复习单词
getPendingReviewWords() {
  const pendingWords = [];
  
  Object.entries(this.wordMasteryStatus).forEach(([wordId, mastery]) => {
    if (this.shouldReviewWord(wordId)) {
      const wordData = this.learnedWords.find(w => w.word === wordId);
      if (wordData) {
        pendingWords.push({
          word: wordData,
          reviewTime: new Date(),
          round: 'daily'
        });
      }
    }
  });
  
  return pendingWords;
}
```

---

## 🔧 4. 管理员页面文件上传技术

### 4.1 文件上传架构

**技术栈：**
- **前端**：HTML5 File API + 拖拽上传
- **后端**：Express.js + Multer中间件
- **存储**：本地文件系统

### 4.2 前端上传实现

```javascript
// 文件选择处理
function handleFileSelect(event) {
  const file = event.target.files[0];
  if (file && file.type === 'application/json') {
    selectedFile = file;
    showSelectedFile(file);
  } else {
    alert('请选择有效的JSON文件');
  }
}

// 文件上传
async function uploadFile() {
  if (!selectedFile) {
    alert('请先选择一个文件');
    return;
  }

  try {
    // 读取文件内容
    const fileContent = await readFileAsText(selectedFile);
    const jsonData = JSON.parse(fileContent);
    
    // 发送到后端
    const response = await fetch('/api/admin/update', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        filename: selectedFile.name,
        content: jsonData
      })
    });

    if (response.ok) {
      showStatus('文件上传成功！课程已更新。', 'success');
      loadFileList();
    } else {
      const error = await response.text();
      showStatus(`上传失败: ${error}`, 'error');
    }
  } catch (error) {
    showStatus(`上传失败: ${error.message}`, 'error');
  }
}
```

### 4.3 后端处理实现

```javascript
// 配置文件上传
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, './public/words/');
  },
  filename: function (req, file, cb) {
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

// 文件更新API
app.post('/api/admin/update', async (req, res) => {
  try {
    const { filename, content } = req.body;
    
    // 验证JSON结构
    if (!Array.isArray(content)) {
      throw new Error('JSON文件必须包含单词数组');
    }
    
    // 验证每个单词对象
    for (const word of content) {
      if (!word.word || !word.meaning) {
        throw new Error('每个单词对象必须包含word和meaning字段');
      }
    }
    
    // 保存文件
    const filePath = path.join('./public/words/', filename);
    await fs.writeFile(filePath, JSON.stringify(content, null, 2));
    
    res.json({ message: '文件更新成功' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});
```

### 4.4 遇到的问题与解决方案

**问题1：中文文件名编码问题**
- **问题**：中文文件名在URL传输时出现编码错误
- **解决方案**：使用`encodeURIComponent()`进行URL编码

```javascript
const encodedFileName = encodeURIComponent(fileName);
fetch(`/api/admin/file/${encodedFileName}`)
```

**问题2：文件格式验证**
- **问题**：用户可能上传非JSON格式文件
- **解决方案**：前端和后端双重验证

```javascript
// 前端验证
if (file.type !== 'application/json') {
  alert('请选择有效的JSON文件');
  return;
}

// 后端验证
if (!Array.isArray(content)) {
  throw new Error('JSON文件必须包含单词数组');
}
```

---

## 📤 5. 导出学习数据功能

### 5.1 数据收集与整理

```javascript
// 准备导出数据
function prepareExportData() {
  const progress = getStorageData(STORAGE_KEYS.PROGRESS);
  const mastery = getStorageData(STORAGE_KEYS.MASTERY);
  const words = getStorageData(STORAGE_KEYS.WORDS);
  const daily = getStorageData(STORAGE_KEYS.DAILY);
  
  const exportData = [];
  const allWords = new Set();
  
  // 从多个数据源收集单词信息
  if (progress && progress.learnedWords) {
    progress.learnedWords.forEach(word => {
      allWords.add(word.word);
    });
  }
  
  if (mastery) {
    Object.keys(mastery).forEach(word => {
      allWords.add(word);
    });
  }
  
  // 为每个单词创建导出记录
  allWords.forEach(word => {
    const wordData = {
      word: word,
      meaning: '',
      category: '',
      learnedAt: '',
      masteryLevel: calculateMasteryLevel(word, mastery),
      reviewCount: getReviewCount(word, mastery),
      isReviewed: isReviewed(word, mastery),
      firstLearned: mastery && mastery[word] ? formatDateToYMD(mastery[word].firstLearned) : '',
      lastReview: mastery && mastery[word] ? formatDateToYMD(mastery[word].lastReview) : ''
    };
    
    exportData.push(wordData);
  });
  
  return exportData;
}
```

### 5.2 JSON格式导出

```javascript
// 导出为JSON格式
function exportToJSON() {
  try {
    const data = prepareExportData();
    const jsonString = JSON.stringify(data, null, 2);
    
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `俄语学习记录_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showSuccess('JSON文件导出成功！');
  } catch (error) {
    showError('导出JSON失败: ' + error.message);
  }
}
```

### 5.3 CSV格式导出

```javascript
// 导出为CSV格式
function exportToCSV() {
  try {
    const data = prepareExportData();
    
    // CSV头部
    const headers = [
      '单词', '释义', '教程类别', '学习时间', '熟练程度',
      '复习次数', '是否已复习', '首次学习时间', '最后复习时间'
    ];
    
    // 转换为CSV格式
    const csvRows = [headers.join(',')];
    
    data.forEach(item => {
      const row = [
        `"${item.word}"`,
        `"${item.meaning}"`,
        `"${item.category}"`,
        `"${item.learnedAt}"`,
        `"${item.masteryLevel}"`,
        item.reviewCount,
        item.isReviewed ? '是' : '否',
        `"${item.firstLearned}"`,
        `"${item.lastReview}"`
      ];
      csvRows.push(row.join(','));
    });
    
    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `俄语学习记录_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showSuccess('CSV文件导出成功！');
  } catch (error) {
    showError('导出CSV失败: ' + error.message);
  }
}
```

---

## 🔗 6. 后端对接实现

### 6.1 用户认证系统

```javascript
// JWT令牌验证中间件
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: '访问令牌缺失' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: '令牌无效' });
    }
    req.user = user;
    next();
  });
};

// 用户注册
app.post('/api/register', async (req, res) => {
  try {
    const { username, password, email } = req.body;

    // 验证输入
    if (!username || !password) {
      return res.status(400).json({ error: '用户名和密码不能为空' });
    }

    // 检查用户名是否已存在
    db.get('SELECT id FROM users WHERE username = ?', [username], async (err, row) => {
      if (err) {
        return res.status(500).json({ error: '数据库查询失败' });
      }

      if (row) {
        return res.status(400).json({ error: '用户名已存在' });
      }

      // 加密密码
      const hashedPassword = await bcrypt.hash(password, 10);

      // 插入新用户
      db.run(
        'INSERT INTO users (username, password, email) VALUES (?, ?, ?)',
        [username, hashedPassword, email || null],
        function(err) {
          if (err) {
            return res.status(500).json({ error: '注册失败' });
          }

          // 生成JWT令牌
          const token = jwt.sign(
            { userId: this.lastID, username },
            JWT_SECRET,
            { expiresIn: '7d' }
          );

          res.json({
            message: '注册成功',
            token,
            user: {
              id: this.lastID,
              username,
              email
            }
          });
        }
      );
    });
  } catch (error) {
    res.status(500).json({ error: '服务器内部错误' });
  }
});
```

### 6.2 学习数据同步

```javascript
// 同步学习进度
app.post('/api/user/progress', authenticateToken, async (req, res) => {
  try {
    const { progressData } = req.body;
    const userId = req.user.userId;

    // 保存到数据库
    await db.run(
      'INSERT OR REPLACE INTO user_progress (user_id, progress_data, updated_at) VALUES (?, ?, ?)',
      [userId, JSON.stringify(progressData), new Date().toISOString()]
    );

    res.json({ message: '学习进度同步成功' });
  } catch (error) {
    res.status(500).json({ error: '同步失败' });
  }
});

// 获取学习统计
app.get('/api/user/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    const progress = await db.get(
      'SELECT progress_data FROM user_progress WHERE user_id = ?',
      [userId]
    );

    if (progress) {
      const progressData = JSON.parse(progress.progress_data);
      res.json({ stats: progressData });
    } else {
      res.json({ stats: null });
    }
  } catch (error) {
    res.status(500).json({ error: '获取统计失败' });
  }
});
```

---

## 🔊 7. 发音功能实现

### 7.1 Google TTS集成

```javascript
// 单词发音功能
async playWordAudio(word) {
  if (this.isPlaying) {
    console.log('音频正在播放中，忽略重复点击');
    return;
  }
  
  if (!word || !word.trim()) {
    console.error('单词为空');
    this.showAlert('提示', '没有可播放的单词');
    return;
  }
  
  console.log('开始播放单词发音:', word);
  this.isPlaying = true;
  
  try {
    // 检查本地是否已有音频缓存
    const audioKey = `word_${this.hashString(word)}`;
    const cachedAudio = localStorage.getItem(audioKey);
    
    if (cachedAudio) {
      // 使用缓存的音频
      console.log('使用缓存的单词音频');
      const audio = new Audio(cachedAudio);
      audio.onended = () => {
        console.log('缓存的单词音频播放完成');
        this.isPlaying = false;
      };
      audio.onerror = (error) => {
        console.error('缓存的单词音频播放失败:', error);
        this.isPlaying = false;
        this.fallbackTTS(word);
      };
      audio.play();
      return;
    }
    
    // 使用Google Translate TTS API
    console.log('调用Google Translate TTS API');
    const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=ru&client=tw-ob&q=${encodeURIComponent(word)}&ttsspeed=1.2`;
    
    const response = await fetch(ttsUrl);
    if (response.ok) {
      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      
      // 将音频转换为base64并缓存到本地
      const reader = new FileReader();
      reader.onload = function() {
        localStorage.setItem(audioKey, reader.result);
        console.log('单词音频已缓存到本地');
      };
      reader.readAsDataURL(audioBlob);
      
      // 播放音频
      const audio = new Audio(audioUrl);
      audio.onended = () => {
        console.log('Google TTS单词音频播放完成');
        URL.revokeObjectURL(audioUrl);
        this.isPlaying = false;
      };
      audio.onerror = (error) => {
        console.error('Google TTS单词音频播放失败:', error);
        URL.revokeObjectURL(audioUrl);
        this.isPlaying = false;
        this.fallbackTTS(word);
      };
      audio.play();
    } else {
      console.error('Google TTS API调用失败:', response.status);
      this.fallbackTTS(word);
    }
  } catch (error) {
    console.error('TTS API调用失败:', error);
    this.fallbackTTS(word);
  }
}
```

### 7.2 本地化音频缓存

```javascript
// 音频缓存管理
class AudioCacheManager {
  constructor() {
    this.cachePrefix = 'audio_cache_';
    this.maxCacheSize = 50 * 1024 * 1024; // 50MB
    this.cacheExpiry = 7 * 24 * 60 * 60 * 1000; // 7天
  }
  
  // 检查缓存
  getCachedAudio(key) {
    try {
      const cached = localStorage.getItem(this.cachePrefix + key);
      if (cached) {
        const data = JSON.parse(cached);
        if (Date.now() - data.timestamp < this.cacheExpiry) {
          return data.audioData;
        } else {
          // 缓存过期，删除
          localStorage.removeItem(this.cachePrefix + key);
        }
      }
    } catch (error) {
      console.error('读取音频缓存失败:', error);
    }
    return null;
  }
  
  // 保存缓存
  setCachedAudio(key, audioData) {
    try {
      const cacheData = {
        audioData: audioData,
        timestamp: Date.now()
      };
      localStorage.setItem(this.cachePrefix + key, JSON.stringify(cacheData));
      console.log('音频已缓存:', key);
    } catch (error) {
      console.error('保存音频缓存失败:', error);
    }
  }
  
  // 清理过期缓存
  cleanExpiredCache() {
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith(this.cachePrefix)) {
        try {
          const cached = localStorage.getItem(key);
          if (cached) {
            const data = JSON.parse(cached);
            if (Date.now() - data.timestamp >= this.cacheExpiry) {
              localStorage.removeItem(key);
            }
          }
        } catch (error) {
          localStorage.removeItem(key);
        }
      }
    });
  }
}
```

### 7.3 字符串哈希函数

```javascript
// 生成字符串哈希值
hashString(str) {
  let hash = 0;
  if (str.length === 0) return hash;
  
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // 转换为32位整数
  }
  
  return Math.abs(hash).toString(36);
}
```

---

## 🎯 技术总结

### 核心优势

1. **完全本地化**：所有学习数据存储在用户本地，无需服务器支持
2. **智能复习**：基于艾宾浩斯遗忘曲线的科学复习策略
3. **实时统计**：使用ECharts实现动态数据可视化
4. **音频缓存**：本地音频缓存减少网络请求
5. **数据导出**：支持JSON和CSV两种格式导出
6. **响应式设计**：完美适配各种设备

### 技术亮点

- **localStorage多键管理**：合理的数据结构设计
- **ECharts动态图表**：实时数据可视化
- **艾宾浩斯算法**：科学的复习时间安排
- **音频本地缓存**：提升用户体验
- **文件上传验证**：安全的数据管理
- **JWT认证**：安全的用户管理

这个项目展示了现代Web技术在教育应用中的完整实现，从数据存储到用户界面，从算法设计到系统架构，都体现了高质量的技术实现。

---

**秋秋俄语世界** - 让俄语学习更简单、更高效！ 🎓✨
