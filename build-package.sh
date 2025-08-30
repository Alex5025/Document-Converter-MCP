#!/bin/bash

# Document Converter MCP Server 打包腳本
# 使用方式: ./build-package.sh [選項]
# 選項:
#   --clean: 清理舊的建置檔案
#   --test:  執行測試
#   --pack:  建立 npm 包
#   --all:   執行所有步驟

set -e  # 遇到錯誤時停止

# 顏色定義
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 函數定義
log_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

log_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

log_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

log_error() {
    echo -e "${RED}❌ $1${NC}"
}

# 檢查依賴
check_dependencies() {
    log_info "檢查系統依賴..."
    
    if ! command -v node &> /dev/null; then
        log_error "Node.js 未安裝"
        exit 1
    fi
    
    if ! command -v npm &> /dev/null; then
        log_error "npm 未安裝"
        exit 1
    fi
    
    if ! command -v pandoc &> /dev/null; then
        log_warning "pandoc 未安裝，但不影響打包"
    fi
    
    log_success "依賴檢查完成"
}

# 安裝 Node.js 依賴
install_dependencies() {
    log_info "安裝 Node.js 依賴..."
    npm install
    log_success "依賴安裝完成"
}

# 清理舊檔案
clean() {
    log_info "清理舊的建置檔案..."
    rm -rf dist/
    rm -f *.tgz
    log_success "清理完成"
}

# 建置專案
build() {
    log_info "建置 TypeScript 專案..."
    npm run build
    log_success "建置完成"
}

# 執行測試
run_tests() {
    log_info "執行測試..."
    
    # 檢查測試檔案是否存在
    if [ -f "test-conversion.js" ]; then
        log_info "執行轉換功能測試..."
        node test-conversion.js
    else
        log_warning "未找到測試檔案 test-conversion.js"
    fi
    
    if [ -f "simulate-mcp-client.js" ]; then
        log_info "執行 MCP 客戶端模擬測試..."
        node simulate-mcp-client.js
    else
        log_warning "未找到測試檔案 simulate-mcp-client.js"
    fi
    
    log_success "測試完成"
}

# 驗證建置結果
validate_build() {
    log_info "驗證建置結果..."
    
    if [ ! -f "dist/index.js" ]; then
        log_error "建置失敗：找不到 dist/index.js"
        exit 1
    fi
    
    # 檢查語法
    node -c dist/index.js
    log_success "建置驗證通過"
}

# 建立 npm 包
create_package() {
    log_info "建立 npm 包..."
    npm pack
    
    # 找到生成的 .tgz 檔案
    PACKAGE_FILE=$(ls *.tgz | head -n1)
    if [ -n "$PACKAGE_FILE" ]; then
        log_success "npm 包已建立: $PACKAGE_FILE"
        
        # 顯示包內容
        log_info "包內容:"
        tar -tzf "$PACKAGE_FILE" | head -20
        if [ $(tar -tzf "$PACKAGE_FILE" | wc -l) -gt 20 ]; then
            echo "... 以及其他檔案"
        fi
    else
        log_error "npm 包建立失敗"
        exit 1
    fi
}

# 顯示專案資訊
show_project_info() {
    log_info "專案資訊:"
    echo "  名稱: $(node -p "require('./package.json').name")"
    echo "  版本: $(node -p "require('./package.json').version")"
    echo "  描述: $(node -p "require('./package.json').description")"
    echo ""
}

# 顯示使用說明
show_usage() {
    echo "Document Converter MCP Server 打包腳本"
    echo ""
    echo "使用方式: $0 [選項]"
    echo ""
    echo "選項:"
    echo "  --clean     清理舊的建置檔案"
    echo "  --deps      安裝相依套件"
    echo "  --build     建置專案"
    echo "  --test      執行測試"
    echo "  --pack      建立 npm 包"
    echo "  --validate  驗證建置結果"
    echo "  --all       執行所有步驟"
    echo "  --help      顯示此說明"
    echo ""
    echo "範例:"
    echo "  $0 --all              # 執行完整打包流程"
    echo "  $0 --clean --build    # 清理並重新建置"
    echo "  $0 --test --pack      # 測試並打包"
}

# 主程序
main() {
    show_project_info
    
    # 如果沒有參數，顯示使用說明
    if [ $# -eq 0 ]; then
        show_usage
        exit 0
    fi
    
    # 處理命令列參數
    CLEAN=false
    DEPS=false
    BUILD=false
    TEST=false
    PACK=false
    VALIDATE=false
    ALL=false
    
    while [[ $# -gt 0 ]]; do
        case $1 in
            --clean)
                CLEAN=true
                ;;
            --deps)
                DEPS=true
                ;;
            --build)
                BUILD=true
                ;;
            --test)
                TEST=true
                ;;
            --pack)
                PACK=true
                ;;
            --validate)
                VALIDATE=true
                ;;
            --all)
                ALL=true
                ;;
            --help)
                show_usage
                exit 0
                ;;
            *)
                log_error "未知選項: $1"
                show_usage
                exit 1
                ;;
        esac
        shift
    done
    
    # 執行步驟
    check_dependencies
    
    if [ "$ALL" = true ]; then
        CLEAN=true
        DEPS=true
        BUILD=true
        VALIDATE=true
        TEST=true
        PACK=true
    fi
    
    if [ "$CLEAN" = true ]; then
        clean
    fi
    
    if [ "$DEPS" = true ]; then
        install_dependencies
    fi
    
    if [ "$BUILD" = true ]; then
        build
    fi
    
    if [ "$VALIDATE" = true ]; then
        validate_build
    fi
    
    if [ "$TEST" = true ]; then
        run_tests
    fi
    
    if [ "$PACK" = true ]; then
        create_package
    fi
    
    log_success "打包流程完成！"
}

# 執行主程序
main "$@"
