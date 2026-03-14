const fs = require('fs');
const path = require('path');

// 复制 words 目录
const sourceDir = '/home/devbox/project/public/words';
const targetDir = '/home/devbox/project/dist/words';

if (fs.existsSync(sourceDir)) {
  if (fs.existsSync(targetDir)) {
    fs.rmSync(targetDir, { recursive: true, force: true });
  }
  fs.cpSync(sourceDir, targetDir, { recursive: true });
  console.log('Words directory copied successfully');
} else {
  console.log('Source directory not found');
}
