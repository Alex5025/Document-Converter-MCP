#!/bin/bash

# Document Converter MCP Server 服務管理腳本

PROJECT_DIR="/Users/alex/MCP_test"
PID_FILE="$PROJECT_DIR/mcp-server.pid"
LOG_FILE="$PROJECT_DIR/mcp-server.log"

case "$1" in
    start)
        echo "🚀 啟動 Document Converter MCP Server..."
        cd "$PROJECT_DIR"
        
        # 檢查是否已經在運行
        if [ -f "$PID_FILE" ]; then
            PID=$(cat "$PID_FILE")
            if ps -p "$PID" > /dev/null 2>&1; then
                echo "❌ MCP Server 已在運行 (PID: $PID)"
                exit 1
            else
                rm -f "$PID_FILE"
            fi
        fi
        
        # 確保項目已建置
        if [ ! -f "dist/index.js" ]; then
            echo "📦 建置項目..."
            npm run build
        fi
        
        # 啟動服務
        nohup node dist/index.js > "$LOG_FILE" 2>&1 &
        PID=$!
        echo $PID > "$PID_FILE"
        
        echo "✅ MCP Server 已啟動 (PID: $PID)"
        echo "📋 日誌文件: $LOG_FILE"
        ;;
        
    stop)
        echo "🛑 停止 Document Converter MCP Server..."
        if [ -f "$PID_FILE" ]; then
            PID=$(cat "$PID_FILE")
            if ps -p "$PID" > /dev/null 2>&1; then
                kill "$PID"
                rm -f "$PID_FILE"
                echo "✅ MCP Server 已停止"
            else
                echo "❌ MCP Server 未在運行"
                rm -f "$PID_FILE"
            fi
        else
            echo "❌ 找不到 PID 文件，MCP Server 可能未啟動"
        fi
        ;;
        
    restart)
        $0 stop
        sleep 2
        $0 start
        ;;
        
    status)
        echo "📊 Document Converter MCP Server 狀態"
        echo "======================================"
        
        if [ -f "$PID_FILE" ]; then
            PID=$(cat "$PID_FILE")
            if ps -p "$PID" > /dev/null 2>&1; then
                echo "✅ 狀態: 運行中"
                echo "🔢 PID: $PID"
                echo "📁 工作目錄: $PROJECT_DIR"
                echo "📋 日誌文件: $LOG_FILE"
                
                # 顯示內存使用
                echo "💾 內存使用:"
                ps -o pid,ppid,pmem,rss,vsz,comm -p "$PID"
                
                # 檢查端口使用情況（如果有的話）
                echo "🌐 網絡連接:"
                lsof -p "$PID" -i 2>/dev/null || echo "   無網絡連接"
                
            else
                echo "❌ 狀態: 已停止（PID 文件存在但進程不存在）"
                rm -f "$PID_FILE"
            fi
        else
            echo "❌ 狀態: 已停止"
        fi
        
        # 檢查 pandoc
        echo ""
        echo "🔧 系統依賴:"
        if command -v pandoc &> /dev/null; then
            echo "✅ pandoc: $(pandoc --version | head -1)"
        else
            echo "❌ pandoc: 未安裝"
        fi
        
        if command -v node &> /dev/null; then
            echo "✅ Node.js: $(node --version)"
        else
            echo "❌ Node.js: 未安裝"
        fi
        ;;
        
    logs)
        echo "📋 顯示 MCP Server 日誌..."
        if [ -f "$LOG_FILE" ]; then
            tail -f "$LOG_FILE"
        else
            echo "❌ 日誌文件不存在: $LOG_FILE"
        fi
        ;;
        
    test)
        echo "🧪 測試 MCP Server 功能..."
        cd "$PROJECT_DIR"
        
        echo "1. 基本轉換測試..."
        node test-conversion.js
        
        echo ""
        echo "2. MCP 客戶端模擬測試..."
        node simulate-mcp-client.js
        ;;
        
    *)
        echo "Document Converter MCP Server 服務管理"
        echo ""
        echo "用法: $0 {start|stop|restart|status|logs|test}"
        echo ""
        echo "指令:"
        echo "  start   - 啟動 MCP server"
        echo "  stop    - 停止 MCP server"
        echo "  restart - 重啟 MCP server"
        echo "  status  - 顯示服務狀態"
        echo "  logs    - 顯示實時日誌"
        echo "  test    - 運行功能測試"
        echo ""
        echo "範例:"
        echo "  $0 start    # 啟動服務"
        echo "  $0 status   # 檢查狀態"
        echo "  $0 logs     # 查看日誌"
        exit 1
        ;;
esac

exit 0
