#!/bin/bash

echo "🚀 开始部署俄语学习应用..."

# 1. 构建应用
echo "📦 构建应用..."
npm run build

# 2. 确保 words 目录被复制
echo "📁 复制 words 目录..."
if [ -d "public/words" ]; then
    cp -r public/words dist/
    echo "✅ words 目录已复制到 dist/"
else
    echo "❌ 源 words 目录不存在"
    exit 1
fi

# 3. 验证部署文件
echo "🔍 验证部署文件..."
if [ -d "dist/words" ]; then
    word_count=$(ls dist/words/*.json | wc -l)
    echo "✅ 发现 $word_count 个单词文件"
else
    echo "❌ dist/words 目录不存在"
    exit 1
fi

# 4. 启动预览服务器
echo "🌐 启动预览服务器..."
echo "访问地址: http://localhost:3000"
npm run preview
