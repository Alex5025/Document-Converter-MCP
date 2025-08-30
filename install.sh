#!/bin/bash

echo "🚀 Document Converter MCP Server 安裝腳本"
echo "=========================================="

# 檢查 Node.js
echo "📦 檢查 Node.js..."
if command -v node &> /dev/null; then
    echo "✅ Node.js 已安裝: $(node --version)"
else
    echo "❌ Node.js 未安裝，請先安裝 Node.js: https://nodejs.org/"
    exit 1
fi

# 檢查 npm
echo "📦 檢查 npm..."
if command -v npm &> /dev/null; then
    echo "✅ npm 已安裝: $(npm --version)"
else
    echo "❌ npm 未安裝"
    exit 1
fi

# 檢查 pandoc
echo "📦 檢查 pandoc..."
if command -v pandoc &> /dev/null; then
    echo "✅ pandoc 已安裝: $(pandoc --version | head -1)"
else
    echo "❌ pandoc 未安裝"
    echo "在 macOS 上，您可以使用以下指令安裝："
    echo "brew install pandoc"
    echo ""
    echo "或者從官方網站下載: https://pandoc.org/installing.html"
    
    read -p "是否要使用 Homebrew 自動安裝 pandoc? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        if command -v brew &> /dev/null; then
            echo "正在安裝 pandoc..."
            brew install pandoc
            echo "✅ pandoc 安裝完成"
        else
            echo "❌ Homebrew 未安裝，請手動安裝 pandoc"
            exit 1
        fi
    else
        echo "請手動安裝 pandoc 後重新執行此腳本"
        exit 1
    fi
fi

# 安裝 npm 依賴
echo "📦 安裝 npm 依賴..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ npm 依賴安裝成功"
else
    echo "❌ npm 依賴安裝失敗"
    exit 1
fi

# 建置 TypeScript
echo "🏗️ 建置 TypeScript..."
npm run build

if [ $? -eq 0 ]; then
    echo "✅ TypeScript 建置成功"
else
    echo "❌ TypeScript 建置失敗"
    exit 1
fi

# 執行測試
echo "🧪 執行基本測試..."
node test-conversion.js

if [ $? -eq 0 ]; then
    echo "✅ 基本測試通過"
else
    echo "❌ 基本測試失敗"
    exit 1
fi

echo ""
echo "🎉 安裝完成！"
echo ""
echo "📋 下一步:"
echo "1. 啟動 MCP Server: npm start"
echo "2. 或運行開發模式: npm run dev"
echo "3. 查看使用範例: cat USAGE_EXAMPLES.md"
echo ""
echo "📁 MCP 配置文件已建立: mcp-config.json"
echo "   將此配置添加到您的 MCP 客戶端（如 Claude Desktop）"
echo ""
echo "🔧 測試工具:"
echo "   node test-conversion.js      # 基本轉換測試"
echo "   node simulate-mcp-client.js  # 模擬 MCP 客戶端"
echo ""
