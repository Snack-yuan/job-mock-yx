#!/bin/bash
# ==========================================
# JR Community 服务器管理脚本（本地运行）
# 运行环境：Git Bash (Windows)
# 用法：
#   bash server-manage.sh status   查看服务状态
#   bash server-manage.sh restart  重启后端
#   bash server-manage.sh logs     查看最近日志
#   bash server-manage.sh logs-f   实时查看日志
#   bash server-manage.sh help     查看帮助
# ==========================================

SSH_KEY="/d/Others/job-mock-yx/id_rsa/jobmock.pem"
SERVER="root@1.12.219.191"

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

case "${1:-help}" in
    status)
        echo -e "${YELLOW}服务状态：${NC}"
        ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$SERVER" \
            "systemctl status jrcommunity --no-pager | head -25"
        ;;
    restart)
        echo -e "${YELLOW}重启后端服务...${NC}"
        ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$SERVER" \
            "systemctl restart jrcommunity && echo '已重启，等待 5 秒...' && sleep 5 && systemctl status jrcommunity --no-pager | head -20"
        echo -e "${GREEN}完成 ✓${NC}"
        ;;
    logs)
        echo -e "${YELLOW}最近 50 行日志：${NC}"
        ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$SERVER" \
            "journalctl -u jrcommunity -n 50 --no-pager"
        ;;
    logs-f)
        echo -e "${YELLOW}实时日志（Ctrl+C 退出）：${NC}"
        ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$SERVER" \
            "journalctl -u jrcommunity -f"
        ;;
    *)
        echo -e "${GREEN}JR Community 服务器管理${NC}"
        echo "用法: bash server-manage.sh <命令>"
        echo ""
        echo "  命令："
        echo "    status    查看服务状态"
        echo "    restart   重启后端服务"
        echo "    logs      查看最近 50 行日志"
        echo "    logs-f    实时追踪日志（Ctrl+C 退出）"
        echo "    help      显示此帮助"
        ;;
esac