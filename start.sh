#!/bin/bash
# 财经内容引擎 — Mac/Linux 一键启动脚本

echo ""
echo "  ╔══════════════════════════════════╗"
echo "  ║     🔥 财经内容引擎  v0.1.0      ║"
echo "  ║   Finance Content Engine        ║"
echo "  ╚══════════════════════════════════╝"
echo ""
echo "  正在启动..."

# 检查 config.yaml
if [ ! -f "config.yaml" ]; then
    echo "  [错误] 未找到 config.yaml，请先复制并编辑配置文件"
    exit 1
fi

# 获取脚本所在目录
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# 启动后端
echo "  [1/2] 启动后端服务 (localhost:8000)..."
cd "$DIR/backend"
python run.py &
BACKEND_PID=$!

# 启动前端
echo "  [2/2] 启动前端界面 (localhost:3000)..."
cd "$DIR/frontend"
npm run dev &
FRONTEND_PID=$!

# 等待启动后打开浏览器
sleep 5
if command -v xdg-open &> /dev/null; then
    xdg-open http://localhost:3000
elif command -v open &> /dev/null; then
    open http://localhost:3000
fi

echo ""
echo "  ✅ 启动完成！"
echo "  📱 前端：http://localhost:3000"
echo "  🔧 后端：http://localhost:8000"
echo ""
echo "  按 Ctrl+C 停止所有服务"

# 捕获退出信号，清理子进程
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM
wait
