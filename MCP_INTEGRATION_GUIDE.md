# MCP 服務整合指南

本指南詳細說明如何將 Document Converter MCP Server 整合到各種 MCP 客戶端中。

## 🖥️ Claude Desktop 整合

### 步驟 1: 定位配置文件

**macOS:**
```bash
~/Library/Application Support/Claude/claude_desktop_config.json
```

**Windows:**
```cmd
%APPDATA%\Claude\claude_desktop_config.json
```

### 步驟 2: 編輯配置文件

如果配置文件不存在，請創建一個新文件。添加或修改配置如下：

```json
{
  "mcpServers": {
    "document-converter": {
      "command": "node",
      "args": ["/Users/alex/MCP_test/dist/index.js"],
      "env": {}
    }
  }
}
```

### 步驟 3: 重啟 Claude Desktop

完全關閉並重新啟動 Claude Desktop 應用程式。

### 步驟 4: 驗證整合

在 Claude Desktop 中，您應該能夠看到以下工具：
- 📄 convert_markdown_to_word
- 📄 convert_word_to_markdown  
- 🔍 check_pandoc_installation
- 📋 list_supported_formats

## 🛠️ 其他 MCP 客戶端

### 通用配置參數

所有 MCP 客戶端都需要以下基本參數：

- **指令**: `node`
- **參數**: `["/Users/alex/MCP_test/dist/index.js"]`
- **協議**: stdio
- **環境變數**: 無特殊要求

### VS Code MCP Extension

如果使用 VS Code 的 MCP 擴展：

```json
{
  "mcp.servers": [
    {
      "name": "document-converter",
      "command": "node",
      "args": ["/Users/alex/MCP_test/dist/index.js"],
      "cwd": "/Users/alex/MCP_test"
    }
  ]
}
```

### 自定義 MCP 客戶端

對於自定義客戶端，使用以下程式碼範例：

```javascript
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { spawn } from 'child_process';

const serverProcess = spawn('node', ['/Users/alex/MCP_test/dist/index.js']);
const transport = new StdioClientTransport({
  readable: serverProcess.stdout,
  writable: serverProcess.stdin,
});

const client = new Client({
  name: 'document-converter-client',
  version: '1.0.0',
}, {
  capabilities: {},
});

await client.connect(transport);
```

## 🔧 服務管理

### 使用服務管理腳本

我們提供了一個便利的服務管理腳本：

```bash
# 啟動服務
./mcp-service.sh start

# 檢查狀態
./mcp-service.sh status

# 查看日誌
./mcp-service.sh logs

# 停止服務
./mcp-service.sh stop

# 重啟服務
./mcp-service.sh restart

# 測試功能
./mcp-service.sh test
```

### 手動管理

```bash
# 啟動（前台）
npm start

# 啟動（後台）
nohup npm start > mcp-server.log 2>&1 &

# 停止
pkill -f "node.*dist/index.js"
```

## 🧪 測試整合

### 1. 測試 MCP Server 連接

```bash
node test-client.js
```

### 2. 測試轉換功能

```bash
node test-conversion.js
```

### 3. 模擬完整 MCP 流程

```bash
node simulate-mcp-client.js
```

## 🚨 故障排除

### 常見整合問題

1. **客戶端無法找到 MCP server**
   - 檢查路徑 `/Users/alex/MCP_test/dist/index.js` 是否存在
   - 確保已執行 `npm run build`

2. **權限問題**
   ```bash
   chmod +x /Users/alex/MCP_test/dist/index.js
   ```

3. **Node.js 版本不兼容**
   - 確保使用 Node.js 18+ 版本
   - 檢查 ES modules 支援

4. **MCP 協議版本問題**
   - 確保客戶端支援 MCP SDK 0.6.0+

### 調試技巧

1. **查看詳細日誌**:
   ```bash
   DEBUG=mcp* node dist/index.js
   ```

2. **檢查進程狀態**:
   ```bash
   ps aux | grep node
   ```

3. **測試網絡連接**:
   ```bash
   netstat -an | grep node
   ```

## 📋 配置範例

### 完整的 Claude Desktop 配置

```json
{
  "mcpServers": {
    "document-converter": {
      "command": "node",
      "args": ["/Users/alex/MCP_test/dist/index.js"],
      "env": {
        "NODE_ENV": "production"
      }
    },
    "other-server": {
      "command": "python",
      "args": ["/path/to/other/server.py"]
    }
  }
}
```

### 開發環境配置

```json
{
  "mcpServers": {
    "document-converter-dev": {
      "command": "node",
      "args": ["/Users/alex/MCP_test/dist/index.js"],
      "env": {
        "NODE_ENV": "development",
        "DEBUG": "mcp*"
      }
    }
  }
}
```

## 🎯 最佳實踐

1. **始終使用絕對路徑** - 避免相對路徑問題
2. **定期重啟 MCP 客戶端** - 確保配置更新生效
3. **監控日誌文件** - 及時發現和解決問題
4. **保持依賴更新** - 定期更新 pandoc 和 Node.js
5. **備份配置文件** - 避免配置丟失

## 📞 支援

如果遇到整合問題：

1. 檢查 [README.md](./README.md) 的故障排除章節
2. 運行 `./mcp-service.sh test` 進行診斷
3. 查看日誌文件 `mcp-server.log`
4. 確保所有依賴都已正確安裝
