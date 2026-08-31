#!/bin/bash
# ==========================================
# JR Community 服务器管理脚本（服务器端）
# 上传到服务器后用宝塔终端执行：
#   bash /opt/jrcompany/server-manage.sh status
# ==========================================

APP_DIR="/opt/jrcompany"
JAR_NAME="jr-community-api-1.0.0.jar"
SERVICE_NAME="jrcommunity"

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

case "${1:-help}" in
    status)
        echo -e "${YELLOW}服务状态：${NC}"
        systemctl status "$SERVICE_NAME" --no-pager | head -25
        echo ""
        echo -e "${YELLOW}磁盘占用：${NC}"
        du -sh "$APP_DIR"
        ;;
    restart)
        echo -e "${YELLOW}重启后端服务...${NC}"
        systemctl restart "$SERVICE_NAME"
        sleep 5
        systemctl status "$SERVICE_NAME" --no-pager | head -15
        echo -e "${GREEN}完成 ✓${NC}"
        ;;
    start)
        echo -e "${YELLOW}启动后端服务...${NC}"
        systemctl start "$SERVICE_NAME"
        systemctl status "$SERVICE_NAME" --no-pager | head -15
        ;;
    stop)
        echo -e "${YELLOW}停止后端服务...${NC}"
        systemctl stop "$SERVICE_NAME"
        echo -e "${GREEN}已停止 ✓${NC}"
        ;;
    logs)
        echo -e "${YELLOW}最近 50 行日志：${NC}"
        journalctl -u "$SERVICE_NAME" -n 50 --no-pager
        ;;
    logs-f)
        echo -e "${YELLOW}实时日志（Ctrl+C 退出）：${NC}"
        journalctl -u "$SERVICE_NAME" -f
        ;;
    version)
        echo -e "${YELLOW}JAR 版本信息：${NC}"
        ls -lh "$APP_DIR/$JAR_NAME"
        echo ""
        echo -e "${YELLOW}构建时间：${NC}"
        unzip -p "$APP_DIR/$JAR_NAME" META-INF/MANIFEST.MF 2>/dev/null | head -10
        ;;
    nginx)
        echo -e "${YELLOW}Nginx 配置检查：${NC}"
        nginx -t 2>&1
        echo ""
        echo -e "${YELLOW}Nginx 状态：${NC}"
        nginx -s status 2>/dev/null || systemctl status nginx --no-pager | head -5
        ;;
    *)
        echo -e "${GREEN}JR Community 服务器管理${NC}"
        echo "用法: bash $0 <命令>"
        echo ""
        echo "  命令："
        echo "    status    查看服务状态 + 磁盘占用"
        echo "    restart   重启后端服务"
        echo "    start     启动后端服务"
        echo "    stop      停止后端服务"
        echo "    logs      查看最近 50 行日志"
        echo "    logs-f    实时追踪日志"
        echo "    version   查看 JAR 版本信息"
        echo "    nginx     检查 Nginx 配置"
        echo "    help      显示此帮助"
        ;;
esac