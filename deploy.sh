#!/bin/bash
# ==========================================
# JR Community 一键发版脚本
# 运行环境：Git Bash (Windows)
# 用法：cd d:\Others\job-mock-yx && bash deploy.sh
# ==========================================

set -e

# ========== 配置 ==========
SSH_KEY="/d/Others/job-mock-yx/id_rsa/jobmock.pem"
SERVER="root@1.12.219.191"
FRONTEND_DIR="/d/Others/job-mock-yx"
BACKEND_DIR="/d/Others/job-mock-yx-code"
REMOTE_DIR="/opt/jrcompany"
REMOTE_FRONTEND_DIR="/opt/jrcompany/frontend"
REMOTE_JAR="jr-community-api-1.0.0.jar"

# 颜色
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  JR Community 一键发版脚本${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

# ========== 1. 构建前端 ==========
echo -e "${YELLOW}[1/4] 构建前端...${NC}"
cd "$FRONTEND_DIR"
npm run build
if [ $? -ne 0 ]; then
    echo -e "${RED}前端构建失败！${NC}"
    exit 1
fi
echo -e "${GREEN}前端构建完成 ✓${NC}"
echo ""

# ========== 2. 构建后端 ==========
echo -e "${YELLOW}[2/4] 构建后端...${NC}"
cd "$BACKEND_DIR"
# 使用项目自带的 Maven Wrapper (Windows cmd)，不需要全局 Maven
./mvnw.cmd clean package -DskipTests
if [ $? -ne 0 ]; then
    echo -e "${RED}后端构建失败！${NC}"
    exit 1
fi
echo -e "${GREEN}后端构建完成 ✓${NC}"
echo ""

# ========== 3. 上传到服务器 ==========
echo -e "${YELLOW}[3/4] 上传文件到服务器...${NC}"

# 上传前端
echo "上传前端文件..."
# 先清理远端旧文件，再上传新文件
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$SERVER" \
    "rm -rf $REMOTE_FRONTEND_DIR/*"
scp -i "$SSH_KEY" -o StrictHostKeyChecking=no -r \
    "$FRONTEND_DIR/dist/"* \
    "$SERVER:$REMOTE_FRONTEND_DIR/"
echo -e "${GREEN}前端上传完成 ✓${NC}"

# 上传后端
echo "上传后端 JAR..."
scp -i "$SSH_KEY" -o StrictHostKeyChecking=no \
    "$BACKEND_DIR/target/$REMOTE_JAR" \
    "$SERVER:$REMOTE_DIR/"
echo -e "${GREEN}后端上传完成 ✓${NC}"

echo ""

# ========== 4. 重启服务 ==========
echo -e "${YELLOW}[4/4] 重启后端服务...${NC}"
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$SERVER" \
    "systemctl restart jrcommunity && sleep 3 && systemctl status jrcommunity --no-pager | head -20"
echo -e "${GREEN}后端重启完成 ✓${NC}"
echo ""

# ========== 完成 ==========
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  部署完成！${NC}"
echo -e "${GREEN}  访问地址：http://jobmock.cloud${NC}"
echo -e "${GREEN}========================================${NC}"

# 清理
unset SSH_KEY SERVER FRONTEND_DIR BACKEND_DIR REMOTE_DIR REMOTE_FRONTEND_DIR REMOTE_JAR