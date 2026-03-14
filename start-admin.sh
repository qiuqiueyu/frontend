#!/bin/bash
# 俄语学习应用 V1.2 - 管理员服务器启动脚本

echo "🚀 启动俄语学习应用 (管理员模式)"

# 检查Node.js环境
if ! command -v node &> /dev/null; then
    echo "❌ 错误: 未安装Node.js，请先安装Node.js"
    exit 1
fi

# 检查npm
if ! command -v npm &> /dev/null; then
    echo "❌ 错误: 未安装npm，请先安装npm"
    exit 1
fi

# 安装依赖
echo "📦 安装依赖..."
npm install

# 启动服务器
echo "🔧 启动服务器..."
echo "  - 主应用: http://localhost:3000"
echo "  - 管理员界面: http://localhost:3000/admin.html"
echo ""

node admin-server.js
