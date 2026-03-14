#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔧 执行构建后处理...');

// 确保 dist 目录存在
const distDir = path.join(__dirname, 'dist');
if (!fs.existsSync(distDir)) {
  console.error('❌ dist 目录不存在，请先运行 npm run build');
  process.exit(1);
}

// 复制 words 目录到 dist
const sourceWordsDir = path.join(__dirname, 'public', 'words');
const targetWordsDir = path.join(distDir, 'words');

if (fs.existsSync(sourceWordsDir)) {
  // 如果目标目录已存在，先删除
  if (fs.existsSync(targetWordsDir)) {
    fs.rmSync(targetWordsDir, { recursive: true, force: true });
  }
  
  // 复制目录
  fs.cpSync(sourceWordsDir, targetWordsDir, { recursive: true });
  console.log('✅ words 目录已复制到 dist/words');
  
  // 验证复制结果
  const files = fs.readdirSync(targetWordsDir);
  console.log(`📁 复制了 ${files.length} 个文件到 dist/words`);
  console.log('📋 文件列表:', files.slice(0, 5).join(', '), files.length > 5 ? '...' : '');
} else {
  console.error('❌ 源 words 目录不存在:', sourceWordsDir);
  process.exit(1);
}

console.log('🎉 构建后处理完成！');
