#!/bin/bash

# 启动管理员服务器
echo "启动管理员服务器..."
cd /home/devbox/project
cp admin-package.json package.json
npm install > /dev/null 2>&1
npm run dev &
ADMIN_PID=$!

# 等待管理员服务器启动
sleep 3

# 启动Vue.js应用
echo "启动Vue.js应用..."
cp vue-package.json package.json
npm install > /dev/null 2>&1
npm run dev &
VUE_PID=$!

echo "两个服务器都已启动："
echo "- 管理员界面: http://localhost:3000/admin.html"
echo "- Vue.js应用: http://localhost:3000"
echo ""
echo "按 Ctrl+C 停止所有服务器"

# 等待用户中断
trap "kill $ADMIN_PID $VUE_PID; exit" INT
wait
