# Document Converter MCP Server Docker Image
FROM node:18-alpine

# 安裝 pandoc
RUN apk add --no-cache pandoc

# 設定工作目錄
WORKDIR /app

# 複製 package 文件
COPY package*.json ./

# 安裝依賴
RUN npm ci --only=production

# 複製建置後的檔案
COPY dist/ ./dist/
COPY README.md LICENSE ./

# 建立非 root 使用者
RUN addgroup -g 1001 -S mcp && \
    adduser -S mcp -u 1001

USER mcp

# 暴露預設埠（如果需要）
# EXPOSE 3000

# 設定執行指令
CMD ["node", "dist/index.js"]

# 健康檢查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -c dist/index.js || exit 1

# 標籤
LABEL maintainer="Alex"
LABEL description="MCP server for converting between Markdown and Word documents"
LABEL version="1.0.0"
