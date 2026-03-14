/**
 * 音频文件管理器
 * 负责下载、缓存和管理本地音频文件
 */
class AudioManager {
  constructor() {
    this.cache = new Map(); // 内存缓存
    this.dbName = 'RussianVocabAudio';
    this.dbVersion = 1;
    this.db = null;
    this.initDB();
  }

  // 初始化IndexedDB
  async initDB() {
    return new Promise((resolve, reject) => {
      console.log('AudioManager: 开始初始化IndexedDB');
      
      if (!('indexedDB' in window)) {
        console.error('AudioManager: 浏览器不支持IndexedDB');
        reject(new Error('浏览器不支持IndexedDB'));
        return;
      }
      
      const request = indexedDB.open(this.dbName, this.dbVersion);
      
      request.onerror = () => {
        console.error('AudioManager: IndexedDB打开失败', request.error);
        reject(request.error);
      };
      
      request.onsuccess = () => {
        console.log('AudioManager: IndexedDB初始化成功');
        this.db = request.result;
        resolve(this.db);
      };
      
      request.onupgradeneeded = (event) => {
        console.log('AudioManager: IndexedDB需要升级');
        const db = event.target.result;
        if (!db.objectStoreNames.contains('audioCache')) {
          console.log('AudioManager: 创建audioCache表');
          const store = db.createObjectStore('audioCache', { keyPath: 'word' });
          store.createIndex('category', 'category', { unique: false });
          store.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };
    });
  }

  // 生成音频文件名
  generateAudioFileName(word, category = 'default') {
    // 移除特殊字符，创建安全的文件名
    const safeWord = word.replace(/[^a-zA-Z0-9\u0400-\u04FF]/g, '_');
    return `${category}_${safeWord}.mp3`;
  }

  // 生成Google TTS URL
  generateTTSUrl(word, language = 'ru') {
    return `https://translate.google.com/translate_tts?ie=UTF-8&tl=${language}&client=tw-ob&q=${encodeURIComponent(word)}&ttsspeed=1.2`;
  }

  // 从IndexedDB获取音频数据
  async getAudioFromDB(word) {
    if (!this.db) await this.initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['audioCache'], 'readonly');
      const store = transaction.objectStore('audioCache');
      const request = store.get(word);
      
      request.onsuccess = () => {
        if (request.result) {
          // 检查缓存是否过期（7天）
          const now = Date.now();
          const cacheTime = request.result.timestamp;
          const isExpired = (now - cacheTime) > (7 * 24 * 60 * 60 * 1000);
          
          if (!isExpired) {
            resolve(request.result.audioData);
          } else {
            // 缓存过期，删除
            this.deleteAudioFromDB(word);
            resolve(null);
          }
        } else {
          resolve(null);
        }
      };
      
      request.onerror = () => reject(request.error);
    });
  }

  // 保存音频数据到IndexedDB
  async saveAudioToDB(word, audioData, category = 'default') {
    if (!this.db) await this.initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['audioCache'], 'readwrite');
      const store = transaction.objectStore('audioCache');
      
      const audioRecord = {
        word: word,
        audioData: audioData,
        category: category,
        timestamp: Date.now()
      };
      
      const request = store.put(audioRecord);
      
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // 从IndexedDB删除音频数据
  async deleteAudioFromDB(word) {
    if (!this.db) await this.initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['audioCache'], 'readwrite');
      const store = transaction.objectStore('audioCache');
      const request = store.delete(word);
      
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // 下载音频文件
  async downloadAudio(word, category = 'default') {
    try {
      console.log(`AudioManager: 开始下载音频: ${word}`);
      
      const url = this.generateTTSUrl(word);
      console.log(`AudioManager: 下载URL: ${url}`);
      
      const response = await fetch(url);
      console.log(`AudioManager: 响应状态: ${response.status}`);
      
      if (!response.ok) {
        throw new Error(`下载失败: ${response.status} ${response.statusText}`);
      }
      
      const audioData = await response.arrayBuffer();
      console.log(`AudioManager: 音频下载成功: ${word}, 大小: ${audioData.byteLength} bytes`);
      
      // 保存到数据库
      await this.saveAudioToDB(word, audioData, category);
      console.log(`AudioManager: 音频已保存到数据库: ${word}`);
      
      return audioData;
    } catch (error) {
      console.error(`AudioManager: 下载音频失败: ${word}`, error);
      throw error;
    }
  }

  // 获取音频数据（优先从缓存，然后下载）
  async getAudio(word, category = 'default') {
    // 1. 先检查内存缓存
    if (this.cache.has(word)) {
      console.log(`从内存缓存获取音频: ${word}`);
      return this.cache.get(word);
    }

    // 2. 检查IndexedDB缓存
    const cachedAudio = await this.getAudioFromDB(word);
    if (cachedAudio) {
      console.log(`从数据库缓存获取音频: ${word}`);
      this.cache.set(word, cachedAudio);
      return cachedAudio;
    }

    // 3. 下载新音频
    try {
      const audioData = await this.downloadAudio(word, category);
      this.cache.set(word, audioData);
      return audioData;
    } catch (error) {
      console.error(`获取音频失败: ${word}`, error);
      return null;
    }
  }

  // 预下载单词列表的音频
  async preloadAudios(words, category = 'default') {
    console.log(`开始预下载 ${words.length} 个单词的音频`);
    
    const downloadPromises = words.map(async (wordObj) => {
      const word = typeof wordObj === 'string' ? wordObj : wordObj.word;
      try {
        await this.getAudio(word, category);
        return { word, success: true };
      } catch (error) {
        console.error(`预下载失败: ${word}`, error);
        return { word, success: false, error };
      }
    });

    const results = await Promise.allSettled(downloadPromises);
    const successCount = results.filter(r => r.status === 'fulfilled' && r.value.success).length;
    
    console.log(`预下载完成: ${successCount}/${words.length} 成功`);
    return results;
  }

  // 创建音频URL
  createAudioUrl(audioData) {
    const blob = new Blob([audioData], { type: 'audio/mpeg' });
    return URL.createObjectURL(blob);
  }

  // 清理过期的音频缓存
  async cleanExpiredCache() {
    if (!this.db) await this.initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['audioCache'], 'readwrite');
      const store = transaction.objectStore('audioCache');
      const index = store.index('timestamp');
      
      const now = Date.now();
      const expireTime = now - (7 * 24 * 60 * 60 * 1000); // 7天前
      
      const range = IDBKeyRange.upperBound(expireTime);
      const request = index.openCursor(range);
      
      request.onsuccess = (event) => {
        const cursor = event.target.result;
        if (cursor) {
          cursor.delete();
          cursor.continue();
        } else {
          resolve();
        }
      };
      
      request.onerror = () => reject(request.error);
    });
  }

  // 获取缓存统计信息
  async getCacheStats() {
    if (!this.db) await this.initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['audioCache'], 'readonly');
      const store = transaction.objectStore('audioCache');
      const request = store.count();
      
      request.onsuccess = () => {
        resolve({
          totalCached: request.result,
          memoryCached: this.cache.size
        });
      };
      
      request.onerror = () => reject(request.error);
    });
  }

  // 清空所有缓存
  async clearAllCache() {
    if (!this.db) await this.initDB();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['audioCache'], 'readwrite');
      const store = transaction.objectStore('audioCache');
      const request = store.clear();
      
      request.onsuccess = () => {
        this.cache.clear();
        resolve();
      };
      
      request.onerror = () => reject(request.error);
    });
  }
}

// 导出AudioManager类
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AudioManager;
} else {
  window.AudioManager = AudioManager;
}
