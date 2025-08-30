#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  McpError,
  ErrorCode,
} from '@modelcontextprotocol/sdk/types.js';
import { spawn } from 'child_process';
import { promises as fs } from 'fs';
import { join, dirname, extname, basename } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

class DocumentConverterServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: 'document-converter-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupToolHandlers();
  }

  private setupToolHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'convert_markdown_to_word',
            description: '將 Markdown 文件轉換為 Word (.docx) 文件',
            inputSchema: {
              type: 'object',
              properties: {
                inputPath: {
                  type: 'string',
                  description: 'Markdown 文件的完整路徑',
                },
                outputPath: {
                  type: 'string',
                  description: 'Word 文件的輸出路徑（可選，若未提供則使用相同檔名但副檔名為.docx）',
                },
                options: {
                  type: 'object',
                  description: 'Pandoc 轉換選項',
                  properties: {
                    standalone: {
                      type: 'boolean',
                      description: '產生完整的文件而非片段',
                      default: true,
                    },
                    toc: {
                      type: 'boolean',
                      description: '產生目錄',
                      default: false,
                    },
                    numberSections: {
                      type: 'boolean',
                      description: '自動編號章節',
                      default: false,
                    },
                    highlightStyle: {
                      type: 'string',
                      description: '程式碼語法高亮樣式',
                      default: 'pygments',
                    },
                  },
                },
              },
              required: ['inputPath'],
            },
          },
          {
            name: 'convert_word_to_markdown',
            description: '將 Word (.docx) 文件轉換為 Markdown 文件',
            inputSchema: {
              type: 'object',
              properties: {
                inputPath: {
                  type: 'string',
                  description: 'Word 文件的完整路徑',
                },
                outputPath: {
                  type: 'string',
                  description: 'Markdown 文件的輸出路徑（可選，若未提供則使用相同檔名但副檔名為.md）',
                },
                options: {
                  type: 'object',
                  description: 'Pandoc 轉換選項',
                  properties: {
                    extractMedia: {
                      type: 'string',
                      description: '提取媒體文件到指定目錄',
                    },
                    wrapText: {
                      type: 'string',
                      description: '文字換行方式（auto, none, preserve）',
                      default: 'auto',
                    },
                    atxHeaders: {
                      type: 'boolean',
                      description: '使用 ATX 樣式標題（# ## ###）',
                      default: true,
                    },
                  },
                },
              },
              required: ['inputPath'],
            },
          },
          {
            name: 'check_pandoc_installation',
            description: '檢查 pandoc 是否已安裝並顯示版本信息',
            inputSchema: {
              type: 'object',
              properties: {},
            },
          },
          {
            name: 'list_supported_formats',
            description: '列出 pandoc 支援的所有格式',
            inputSchema: {
              type: 'object',
              properties: {},
            },
          },
        ],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'convert_markdown_to_word':
            return await this.convertMarkdownToWord(args);
          case 'convert_word_to_markdown':
            return await this.convertWordToMarkdown(args);
          case 'check_pandoc_installation':
            return await this.checkPandocInstallation();
          case 'list_supported_formats':
            return await this.listSupportedFormats();
          default:
            throw new McpError(
              ErrorCode.MethodNotFound,
              `未知的工具: ${name}`
            );
        }
      } catch (error) {
        throw new McpError(
          ErrorCode.InternalError,
          `執行工具 ${name} 時發生錯誤: ${error instanceof Error ? error.message : String(error)}`
        );
      }
    });
  }

  private async convertMarkdownToWord(args: any) {
    const { inputPath, outputPath, options = {} } = args;

    // 檢查輸入文件是否存在
    try {
      await fs.access(inputPath);
    } catch {
      throw new Error(`找不到輸入文件: ${inputPath}`);
    }

    // 確定輸出路徑
    const finalOutputPath = outputPath || this.changeExtension(inputPath, '.docx');

    // 建構 pandoc 指令
    const pandocArgs = [
      inputPath,
      '-o',
      finalOutputPath,
      '-f',
      'markdown',
      '-t',
      'docx',
    ];

    // 添加選項
    if (options.standalone !== false) {
      pandocArgs.push('--standalone');
    }
    if (options.toc) {
      pandocArgs.push('--toc');
    }
    if (options.numberSections) {
      pandocArgs.push('--number-sections');
    }
    if (options.highlightStyle) {
      pandocArgs.push('--highlight-style', options.highlightStyle);
    }

    const result = await this.runPandoc(pandocArgs);

    return {
      content: [
        {
          type: 'text',
          text: `✅ 成功將 Markdown 轉換為 Word 文件\n` +
                `輸入文件: ${inputPath}\n` +
                `輸出文件: ${finalOutputPath}\n` +
                `轉換詳情:\n${result}`,
        },
      ],
    };
  }

  private async convertWordToMarkdown(args: any) {
    const { inputPath, outputPath, options = {} } = args;

    // 檢查輸入文件是否存在
    try {
      await fs.access(inputPath);
    } catch {
      throw new Error(`找不到輸入文件: ${inputPath}`);
    }

    // 確定輸出路徑
    const finalOutputPath = outputPath || this.changeExtension(inputPath, '.md');

    // 建構 pandoc 指令
    const pandocArgs = [
      inputPath,
      '-o',
      finalOutputPath,
      '-f',
      'docx',
      '-t',
      'markdown',
    ];

    // 添加選項
    if (options.extractMedia) {
      pandocArgs.push('--extract-media', options.extractMedia);
    }
    if (options.wrapText && options.wrapText !== 'auto') {
      pandocArgs.push('--wrap', options.wrapText);
    }
    if (options.atxHeaders !== false) {
      pandocArgs.push('--markdown-headings=atx');
    }

    const result = await this.runPandoc(pandocArgs);

    return {
      content: [
        {
          type: 'text',
          text: `✅ 成功將 Word 轉換為 Markdown 文件\n` +
                `輸入文件: ${inputPath}\n` +
                `輸出文件: ${finalOutputPath}\n` +
                `轉換詳情:\n${result}`,
        },
      ],
    };
  }

  private async checkPandocInstallation() {
    try {
      const result = await this.runCommand('pandoc', ['--version']);
      return {
        content: [
          {
            type: 'text',
            text: `✅ Pandoc 已安裝\n\n${result}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `❌ Pandoc 未安裝或無法執行\n\n` +
                  `錯誤信息: ${error instanceof Error ? error.message : String(error)}\n\n` +
                  `安裝指南:\n` +
                  `在 macOS 上，您可以使用 Homebrew 安裝:\n` +
                  `brew install pandoc\n\n` +
                  `或者從官方網站下載安裝程式:\n` +
                  `https://pandoc.org/installing.html`,
          },
        ],
      };
    }
  }

  private async listSupportedFormats() {
    try {
      const inputFormats = await this.runCommand('pandoc', ['--list-input-formats']);
      const outputFormats = await this.runCommand('pandoc', ['--list-output-formats']);

      return {
        content: [
          {
            type: 'text',
            text: `📋 Pandoc 支援的格式\n\n` +
                  `輸入格式:\n${inputFormats}\n\n` +
                  `輸出格式:\n${outputFormats}`,
          },
        ],
      };
    } catch (error) {
      throw new Error(`無法獲取支援的格式: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  private async runPandoc(args: string[]): Promise<string> {
    return this.runCommand('pandoc', args);
  }

  private async runCommand(command: string, args: string[]): Promise<string> {
    return new Promise((resolve, reject) => {
      const process = spawn(command, args, {
        stdio: ['pipe', 'pipe', 'pipe'],
      });

      let stdout = '';
      let stderr = '';

      process.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      process.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      process.on('close', (code) => {
        if (code === 0) {
          resolve(stdout || '轉換完成');
        } else {
          reject(new Error(`指令執行失敗 (退出碼 ${code}): ${stderr || stdout}`));
        }
      });

      process.on('error', (error) => {
        reject(new Error(`無法執行指令: ${error.message}`));
      });
    });
  }

  private changeExtension(filePath: string, newExt: string): string {
    const dir = dirname(filePath);
    const name = basename(filePath, extname(filePath));
    return join(dir, name + newExt);
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('Document Converter MCP Server 已啟動');
  }
}

const server = new DocumentConverterServer();
server.run().catch(console.error);
