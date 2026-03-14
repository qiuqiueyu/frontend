#!/bin/bash

echo "🚀 开始构建和部署俄语学习应用..."

# 1. 清理旧的构建文件
echo "🧹 清理旧的构建文件..."
rm -rf dist

# 2. 构建应用
echo "📦 构建应用..."
npm run build

# 3. 强制复制 words 目录
echo "📁 复制 words 目录到 dist..."
if [ -d "public/words" ]; then
    cp -r public/words dist/
    echo "✅ words 目录已复制到 dist/"
    
    # 验证复制结果
    word_count=$(ls dist/words/*.json 2>/dev/null | wc -l)
    echo "📊 复制了 $word_count 个单词文件"
else
    echo "❌ 源 words 目录不存在"
    exit 1
fi

# 4. 验证部署文件
echo "🔍 验证部署文件..."
if [ -d "dist/words" ]; then
    echo "✅ dist/words 目录存在"
    echo "📋 文件列表:"
    ls -la dist/words/ | head -5
else
    echo "❌ dist/words 目录不存在"
    exit 1
fi

echo "🎉 构建完成！现在可以安全部署了。"
echo "📝 部署说明："
echo "   - 将整个 dist/ 目录上传到服务器"
echo "   - 确保 words/ 目录在 dist/ 目录下"
echo "   - 访问应用时单词文件路径为 /words/文件名.json"
