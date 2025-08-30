# 部署指南

這個文件提供了 Document Converter MCP Server 的各種部署和安裝方式。

## 目錄

1. [本地安裝](#本地安裝)
2. [Docker 部署](#docker-部署)
3. [systemd 服務](#systemd-服務)
4. [npm 全域安裝](#npm-全域安裝)
5. [開發環境設置](#開發環境設置)

## 本地安裝

### 從原始碼安裝

```bash
# 克隆專案
git clone <repository-url>
cd document-converter-mcp-server

# 安裝依賴
npm install

# 建置專案
npm run build

# 執行
npm start
```

### 從 npm 包安裝

```bash
# 下載並安裝包檔案
npm install document-converter-mcp-server-1.0.0.tgz

# 或者如果已發佈到 npm registry
npm install -g document-converter-mcp-server
```

## Docker 部署

### 建置 Docker 映像

```bash
# 確保專案已建置
npm run build

# 建置 Docker 映像
docker build -t document-converter-mcp-server:latest .
```

### 執行 Docker 容器

```bash
# 基本執行
docker run --rm -it document-converter-mcp-server:latest

# 掛載工作目錄（用於檔案轉換）
docker run --rm -it \
  -v /path/to/documents:/workspace \
  document-converter-mcp-server:latest

# 背景執行
docker run -d \
  --name mcp-server \
  -v /path/to/documents:/workspace \
  --restart unless-stopped \
  document-converter-mcp-server:latest
```

### Docker Compose

建立 `docker-compose.yml`：

```yaml
version: '3.8'

services:
  mcp-server:
    build: .
    container_name: document-converter-mcp-server
    volumes:
      - ./documents:/workspace
    restart: unless-stopped
    # 如果需要網路埠，取消註解以下行
    # ports:
    #   - "3000:3000"
```

執行：

```bash
docker-compose up -d
```

## systemd 服務

在 Linux 系統上設置為系統服務：

### 1. 建立服務檔案

```bash
sudo nano /etc/systemd/system/document-converter-mcp.service
```

內容：

```ini
[Unit]
Description=Document Converter MCP Server
After=network.target

[Service]
Type=simple
User=mcp
Group=mcp
WorkingDirectory=/opt/document-converter-mcp-server
ExecStart=/usr/bin/node dist/index.js
Restart=always
RestartSec=10
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

### 2. 安裝和啟動服務

```bash
# 建立專用使用者
sudo useradd -r -s /bin/false mcp

# 複製程式檔案
sudo mkdir -p /opt/document-converter-mcp-server
sudo cp -r dist/ package.json /opt/document-converter-mcp-server/
sudo chown -R mcp:mcp /opt/document-converter-mcp-server

# 重新載入 systemd
sudo systemctl daemon-reload

# 啟動服務
sudo systemctl enable document-converter-mcp.service
sudo systemctl start document-converter-mcp.service

# 檢查狀態
sudo systemctl status document-converter-mcp.service
```

## npm 全域安裝

### 從本地包檔案

```bash
# 建立 npm 包
npm run pack

# 全域安裝
npm install -g document-converter-mcp-server-1.0.0.tgz

# 執行
document-converter-mcp-server
```

### 從 npm registry（如果已發佈）

```bash
# 安裝
npm install -g document-converter-mcp-server

# 執行
document-converter-mcp-server
```

## 開發環境設置

### 必要條件

- Node.js 18+ 
- npm 或 yarn
- pandoc（用於文件轉換）

### 開發流程

```bash
# 克隆專案
git clone <repository-url>
cd document-converter-mcp-server

# 安裝依賴
npm install

# 開發模式（自動重新建置和重啟）
npm run dev

# 測試
npm test
npm run test:mcp
```

### VS Code 整合

在 `.vscode/launch.json` 中添加調試配置：

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Launch MCP Server",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/dist/index.js",
      "preLaunchTask": "${workspaceFolder}:tsc:build",
      "outFiles": [
        "${workspaceFolder}/dist/**/*.js"
      ],
      "console": "integratedTerminal"
    }
  ]
}
```

## 生產環境建議

### 安全性

1. **執行權限**：使用專用的低權限使用者執行
2. **檔案權限**：限制檔案系統訪問權限
3. **網路安全**：如果暴露網路埠，使用防火牆規則

### 監控

1. **日誌管理**：使用 systemd journald 或其他日誌系統
2. **健康檢查**：定期檢查服務狀態
3. **效能監控**：監控內存和 CPU 使用情況

### 備份和恢復

1. **配置備份**：備份配置檔案
2. **資料備份**：備份處理的檔案（如果需要）

## 故障排除

### 常見問題

1. **pandoc 未找到**
   ```bash
   # 檢查安裝
   which pandoc
   pandoc --version
   
   # 安裝（macOS）
   brew install pandoc
   
   # 安裝（Ubuntu/Debian）
   sudo apt-get install pandoc
   ```

2. **權限問題**
   ```bash
   # 檢查檔案權限
   ls -la dist/index.js
   
   # 修正權限
   chmod +x dist/index.js
   ```

3. **Node.js 版本問題**
   ```bash
   # 檢查版本
   node --version
   
   # 需要 Node.js 18+
   ```

### 日誌查看

```bash
# systemd 服務日誌
sudo journalctl -u document-converter-mcp.service -f

# Docker 容器日誌
docker logs document-converter-mcp-server

# 本地執行日誌
npm start 2>&1 | tee mcp-server.log
```
