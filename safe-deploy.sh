#!/bin/bash

echo "🚀 安全部署俄语学习应用..."

# 1. 清理旧文件
echo "🧹 清理旧的构建文件..."
rm -rf dist

# 2. 构建应用
echo "📦 构建应用..."
npm run build

# 3. 强制复制 words 目录（关键步骤）
echo "📁 强制复制 words 目录..."
if [ -d "public/words" ]; then
    cp -r public/words dist/
    echo "✅ words 目录已复制到 dist/"
    
    # 验证复制结果
    if [ -d "dist/words" ]; then
        word_count=$(ls dist/words/*.json 2>/dev/null | wc -l)
        echo "📊 成功复制 $word_count 个单词文件"
        echo "📋 文件列表:"
        ls dist/words/ | head -5
    else
        echo "❌ 复制失败：dist/words 目录不存在"
        exit 1
    fi
else
    echo "❌ 源目录不存在：public/words"
    exit 1
fi

# 4. 最终验证
echo "🔍 最终验证..."
if [ -f "dist/words/大学俄语1.json" ]; then
    echo "✅ 验证成功：单词文件可以访问"
    echo "🎉 部署准备完成！现在可以安全上线了。"
else
    echo "❌ 验证失败：单词文件不存在"
    exit 1
fi

echo ""
echo "📝 部署说明："
echo "   - 将整个 dist/ 目录上传到服务器"
echo "   - 确保 words/ 目录在 dist/ 目录下"
echo "   - 访问路径：/words/大学俄语1.json"
