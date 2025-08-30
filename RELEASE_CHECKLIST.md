# 發佈檢查清單

在發佈 Document Converter MCP Server 新版本之前，請確保完成以下所有項目：

## 📋 發佈前檢查

### 🏗️ 建置和測試
- [ ] 執行完整建置：`npm run rebuild`
- [ ] 所有測試通過：`npm test` 和 `npm run test:mcp`
- [ ] TypeScript 編譯無錯誤
- [ ] 檢查 `dist/` 目錄內容完整

### 📝 文件更新
- [ ] 更新 `README.md` 中的版本和功能說明
- [ ] 檢查並更新 `USAGE_EXAMPLES.md`
- [ ] 確認 `MCP_INTEGRATION_GUIDE.md` 內容正確
- [ ] 更新 `DEPLOYMENT.md` 部署說明
- [ ] 檢查所有文件中的路徑和指令

### 📦 包配置
- [ ] 確認 `package.json` 版本號正確
- [ ] 檢查 `files` 欄位包含所有必要檔案
- [ ] 驗證 `main` 和 `bin` 欄位設置正確
- [ ] 檢查依賴版本和安全性

### 🔒 安全檢查
- [ ] 執行 `npm audit` 檢查安全漏洞
- [ ] 確認 `.npmignore` 排除敏感檔案
- [ ] 檢查 `LICENSE` 檔案存在且正確

### 🐳 Docker 測試
- [ ] Docker 映像建置成功
- [ ] 容器執行測試通過
- [ ] 檢查映像大小合理

## 🚀 發佈步驟

### 1. 版本管理
```bash
# 更新版本號（選擇其一）
npm version patch  # 修復版本 (1.0.0 -> 1.0.1)
npm version minor  # 功能版本 (1.0.0 -> 1.1.0)
npm version major  # 主要版本 (1.0.0 -> 2.0.0)
```

### 2. 建置和打包
```bash
# 使用打包腳本執行完整流程
./build-package.sh --all
```

### 3. 發佈到 npm（如果適用）
```bash
# 發佈到 npm registry
npm publish

# 或發佈測試版本
npm publish --tag beta
```

### 4. 建立 Git 標籤和發佈
```bash
# 提交變更
git add .
git commit -m "Release v1.0.0"

# 建立標籤
git tag -a v1.0.0 -m "Version 1.0.0"

# 推送到遠端
git push origin main
git push origin v1.0.0
```

### 5. GitHub 發佈（如果使用 GitHub）
- [ ] 建立 GitHub Release
- [ ] 上傳 `.tgz` 檔案作為附件
- [ ] 撰寫發佈說明

## 🧪 發佈後驗證

### 本地驗證
- [ ] 從 npm 包安裝測試：`npm install -g ./document-converter-mcp-server-1.0.0.tgz`
- [ ] 執行基本功能測試
- [ ] 測試 MCP 客戶端整合

### CI/CD 驗證
- [ ] GitHub Actions 工作流程執行成功
- [ ] 所有測試環境通過
- [ ] Docker 映像建置成功

### 文件驗證
- [ ] 檢查發佈的 README 顯示正確
- [ ] 確認安裝指令有效
- [ ] 驗證使用範例可以執行

## 📊 發佈後行動

### 通知和溝通
- [ ] 更新專案文件
- [ ] 通知使用者新版本可用
- [ ] 更新相關系統的配置

### 監控
- [ ] 監控新版本的使用情況
- [ ] 收集使用者反饋
- [ ] 注意任何錯誤報告

## 🔄 回滾計劃

如果發佈後發現嚴重問題：

### npm 回滾
```bash
# 撤銷 npm 發佈（24小時內）
npm unpublish document-converter-mcp-server@1.0.0

# 或發佈修復版本
npm version patch
npm publish
```

### Git 回滾
```bash
# 回滾提交
git revert HEAD

# 或重置標籤
git tag -d v1.0.0
git push origin :refs/tags/v1.0.0
```

## 📋 版本發佈模板

### 發佈說明模板

```markdown
# Document Converter MCP Server v1.0.0

## 🚀 新功能
- 功能描述

## 🐛 修復
- 修復的問題

## 🔧 改進
- 效能改進
- 程式碼最佳化

## 📦 安裝

### npm 安裝
```bash
npm install -g document-converter-mcp-server@1.0.0
```

### 從原始碼
```bash
wget https://github.com/username/repo/releases/download/v1.0.0/document-converter-mcp-server-1.0.0.tgz
npm install -g document-converter-mcp-server-1.0.0.tgz
```

## 🔄 升級說明
- 升級注意事項
- 設定變更說明

## 📚 文件
- [README](README.md)
- [部署指南](DEPLOYMENT.md)
- [使用範例](USAGE_EXAMPLES.md)
```

---

## ✅ 檢查清單範本

複製此清單用於每次發佈：

```
發佈版本：v_______
發佈日期：_______

建置和測試：
□ 建置成功
□ 測試通過
□ 文件更新
□ 安全檢查

發佈步驟：
□ 版本更新
□ 打包完成
□ 發佈到 npm
□ Git 標籤建立
□ GitHub 發佈

驗證：
□ 本地驗證
□ CI/CD 通過
□ 文件正確

完成人：_______
```
