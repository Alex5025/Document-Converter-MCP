# MCP Server 使用示例

這個文件展示了如何使用 Document Converter MCP Server 進行文件轉換。

## 快速開始

### 啟動 MCP Server
```bash
cd /Users/alex/MCP_test
npm run build
npm start
```

### 基本使用範例

以下是一些使用這個 MCP server 的具體範例：

## 範例 1：檢查 pandoc 安裝

```json
{
  "tool": "check_pandoc_installation",
  "arguments": {}
}
```

預期回應：
```
✅ Pandoc 已安裝

pandoc 3.7.0.2
Features: +server +lua
Scripting engine: Lua 5.4
User data directory: /Users/alex/.local/share/pandoc
Copyright (C) 2006-2024 John MacFarlane. Web: https://pandoc.org
This is free software; see the source for copying conditions. There is no
warranty, not even for merchantability or fitness for a particular purpose.
```

## 範例 2：Markdown 轉 Word（基本轉換）

```json
{
  "tool": "convert_markdown_to_word",
  "arguments": {
    "inputPath": "/Users/alex/MCP_test/test.md"
  }
}
```

這會將 `test.md` 轉換為 `test.docx`。

## 範例 3：Markdown 轉 Word（進階選項）

```json
{
  "tool": "convert_markdown_to_word",
  "arguments": {
    "inputPath": "/Users/alex/MCP_test/test.md",
    "outputPath": "/Users/alex/MCP_test/power_automate_guide.docx",
    "options": {
      "toc": true,
      "numberSections": true,
      "highlightStyle": "github"
    }
  }
}
```

這會：
- 產生目錄 (`toc: true`)
- 自動編號章節 (`numberSections: true`)
- 使用 GitHub 風格的語法高亮 (`highlightStyle: "github"`)

## 範例 4：Word 轉 Markdown（基本轉換）

```json
{
  "tool": "convert_word_to_markdown",
  "arguments": {
    "inputPath": "/Users/alex/MCP_test/TDD 簡介拷貝.docx"
  }
}
```

這會將 Word 文件轉換為 `TDD 簡介拷貝.md`。

## 範例 5：Word 轉 Markdown（提取媒體）

```json
{
  "tool": "convert_word_to_markdown",
  "arguments": {
    "inputPath": "/Users/alex/MCP_test/TDD 簡介拷貝.docx",
    "outputPath": "/Users/alex/MCP_test/TDD_guide.md",
    "options": {
      "extractMedia": "./media",
      "wrapText": "none",
      "atxHeaders": true
    }
  }
}
```

這會：
- 將圖片等媒體文件提取到 `./media` 目錄
- 不自動換行 (`wrapText: "none"`)
- 使用 ATX 風格的標題（`# ## ###`）

## 範例 6：列出支援格式

```json
{
  "tool": "list_supported_formats",
  "arguments": {}
}
```

這會顯示 pandoc 支援的所有輸入和輸出格式。

## 轉換選項說明

### Markdown 轉 Word 選項

- `standalone` (boolean): 產生完整的文件而非片段 (預設: true)
- `toc` (boolean): 產生目錄 (預設: false)
- `numberSections` (boolean): 自動編號章節 (預設: false)
- `highlightStyle` (string): 程式碼語法高亮樣式，可選值：
  - pygments (預設)
  - kate, monochrome, breezeDark, espresso, zenburn, haddock, tango

### Word 轉 Markdown 選項

- `extractMedia` (string): 提取媒體文件到指定目錄
- `wrapText` (string): 文字換行方式
  - auto (預設): 自動換行
  - none: 不換行
  - preserve: 保持原始換行
- `atxHeaders` (boolean): 使用 ATX 樣式標題 (# ## ###) (預設: true)

## 使用注意事項

1. **文件路徑**: 使用絕對路徑可以避免路徑問題
2. **權限**: 確保您有讀取輸入文件和寫入輸出目錄的權限
3. **文件格式**: 確保輸入文件是有效的 Markdown 或 Word 格式
4. **pandoc 版本**: 不同版本的 pandoc 可能有不同的選項和行為

## 整合到 Claude Desktop

要在 Claude Desktop 中使用此 MCP server，請在配置文件中添加：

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

然後重啟 Claude Desktop，您就可以在對話中使用這些轉換工具了！

## 故障排除

### 常見錯誤和解決方案

1. **"找不到輸入文件"**
   - 檢查文件路徑是否正確
   - 使用絕對路徑
   - 確保文件真的存在

2. **"pandoc: command not found"**
   - 安裝 pandoc: `brew install pandoc`
   - 確保 pandoc 在 PATH 中

3. **轉換失敗**
   - 檢查輸入文件是否損壞
   - 查看詳細錯誤信息
   - 嘗試使用較簡單的選項
