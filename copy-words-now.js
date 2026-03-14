const fs = require('fs');
const path = require('path');

console.log('开始复制 words 目录...');

const sourceDir = '/home/devbox/project/public/words';
const targetDir = '/home/devbox/project/dist/words';

try {
  // 检查源目录是否存在
  if (!fs.existsSync(sourceDir)) {
    console.log('❌ 源目录不存在:', sourceDir);
    process.exit(1);
  }

  // 如果目标目录已存在，先删除
  if (fs.existsSync(targetDir)) {
    fs.rmSync(targetDir, { recursive: true, force: true });
    console.log('🗑️ 删除旧的 dist/words 目录');
  }

  // 复制目录
  fs.cpSync(sourceDir, targetDir, { recursive: true });
  console.log('✅ words 目录已复制到 dist/');

  // 验证复制结果
  const files = fs.readdirSync(targetDir);
  console.log(`📁 复制了 ${files.length} 个文件`);
  console.log('📋 文件列表:', files.slice(0, 5).join(', '), files.length > 5 ? '...' : '');

  // 验证关键文件
  const keyFile = path.join(targetDir, '大学俄语1.json');
  if (fs.existsSync(keyFile)) {
    console.log('✅ 关键文件验证成功: 大学俄语1.json');
  } else {
    console.log('❌ 关键文件验证失败');
  }

} catch (error) {
  console.error('❌ 复制失败:', error.message);
  process.exit(1);
}
