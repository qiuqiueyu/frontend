#!/bin/bash
app_env=${1:-development}

echo "🚀 启动俄语学习应用 (Vue.js项目)"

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

# 显示版本信息
echo "📋 环境信息:"
echo "  - Node.js版本: $(node --version)"
echo "  - npm版本: $(npm --version)"
echo "  - 应用版本: V1.2.0 (Vue.js项目)"

# Development environment commands
dev_commands() {
    echo "🔧 启动Vue.js开发环境..."
    echo "  - 主应用: http://localhost:3000"
    echo "  - 管理员界面: http://localhost:3000/admin.html"
    npm run dev
}

# Production environment commands
prod_commands() {
    echo "🔧 构建并启动Vue.js生产环境..."
    echo "  - 构建Vue.js应用..."
    npm run build
    echo "  - 启动生产服务器..."
    echo "  - 主应用: http://localhost:3000"
    echo "  - 管理员界面: http://localhost:3000/admin.html"
    npm run preview
}

# Check environment variables to determine the running environment
if [ "$app_env" = "production" ] || [ "$app_env" = "prod" ] ; then
    echo "✅ 生产环境检测到"
    prod_commands
else
    echo "✅ 开发环境检测到"
    dev_commands
fi
