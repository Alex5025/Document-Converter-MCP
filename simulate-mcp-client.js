#!/usr/bin/env node

// 模擬 MCP client 與 Document Converter Server 的互動
// 這個腳本展示如何透過程式呼叫 MCP server 的功能

import { spawn } from 'child_process';
import { writeFile } from 'fs/promises';

async function simulateMCPClient() {
  console.log('🤖 模擬 MCP Client 與 Document Converter Server 互動\n');

  // 模擬的工具呼叫請求
  const testCases = [
    {
      name: '檢查 pandoc 安裝',
      tool: 'check_pandoc_installation',
      arguments: {}
    },
    {
      name: '列出支援格式',
      tool: 'list_supported_formats',
      arguments: {}
    },
    {
      name: 'Markdown 轉 Word',
      tool: 'convert_markdown_to_word',
      arguments: {
        inputPath: '/Users/alex/MCP_test/test.md',
        outputPath: '/Users/alex/MCP_test/test_mcp_output.docx',
        options: {
          toc: true,
          numberSections: true
        }
      }
    },
    {
      name: 'Word 轉 Markdown',
      tool: 'convert_word_to_markdown',
      arguments: {
        inputPath: '/Users/alex/MCP_test/TDD 簡介拷貝.docx',
        outputPath: '/Users/alex/MCP_test/TDD_mcp_output.md',
        options: {
          atxHeaders: true,
          wrapText: 'auto'
        }
      }
    }
  ];

  for (const testCase of testCases) {
    console.log(`\n📋 測試: ${testCase.name}`);
    console.log(`工具: ${testCase.tool}`);
    console.log(`參數: ${JSON.stringify(testCase.arguments, null, 2)}`);
    
    try {
      const result = await callMCPTool(testCase.tool, testCase.arguments);
      console.log('✅ 成功');
      console.log('回應預覽:', result.substring(0, 200) + (result.length > 200 ? '...' : ''));
    } catch (error) {
      console.log('❌ 失敗:', error.message);
    }
    
    console.log('---');
  }

  console.log('\n🎉 模擬測試完成！');
}

async function callMCPTool(toolName, args) {
  // 這裡模擬直接呼叫 pandoc 來展示預期行為
  // 在實際的 MCP 環境中，這會透過 MCP 協議進行通訊
  
  switch (toolName) {
    case 'check_pandoc_installation':
      return await runCommand('pandoc', ['--version']);
      
    case 'list_supported_formats':
      const inputFormats = await runCommand('pandoc', ['--list-input-formats']);
      const outputFormats = await runCommand('pandoc', ['--list-output-formats']);
      return `輸入格式:\n${inputFormats}\n\n輸出格式:\n${outputFormats}`;
      
    case 'convert_markdown_to_word':
      const { inputPath, outputPath, options } = args;
      const mdToDocxArgs = [inputPath, '-o', outputPath, '-f', 'markdown', '-t', 'docx'];
      
      if (options?.toc) mdToDocxArgs.push('--toc');
      if (options?.numberSections) mdToDocxArgs.push('--number-sections');
      if (options?.standalone !== false) mdToDocxArgs.push('--standalone');
      
      await runCommand('pandoc', mdToDocxArgs);
      return `成功將 ${inputPath} 轉換為 ${outputPath}`;
      
    case 'convert_word_to_markdown':
      const { inputPath: wordPath, outputPath: mdPath, options: wordOptions } = args;
      const docxToMdArgs = [wordPath, '-o', mdPath, '-f', 'docx', '-t', 'markdown'];
      
      if (wordOptions?.atxHeaders !== false) docxToMdArgs.push('--markdown-headings=atx');
      if (wordOptions?.wrapText && wordOptions.wrapText !== 'auto') {
        docxToMdArgs.push('--wrap', wordOptions.wrapText);
      }
      
      await runCommand('pandoc', docxToMdArgs);
      return `成功將 ${wordPath} 轉換為 ${mdPath}`;
      
    default:
      throw new Error(`未知的工具: ${toolName}`);
  }
}

function runCommand(command, args) {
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
        resolve(stdout || '執行完成');
      } else {
        reject(new Error(`指令執行失敗 (code ${code}): ${stderr || stdout}`));
      }
    });

    process.on('error', (error) => {
      reject(new Error(`無法執行指令: ${error.message}`));
    });
  });
}

simulateMCPClient().catch(console.error);
