#!/usr/bin/env node

import { readFile } from 'fs/promises';
import { spawn } from 'child_process';

async function testConversion() {
  console.log('🧪 測試文件轉換功能...\n');

  // 測試 Markdown 轉 Word
  console.log('📄 測試 Markdown 轉 Word...');
  try {
    const result = await runPandocCommand([
      '/Users/alex/MCP_test/test.md',
      '-o',
      '/Users/alex/MCP_test/test_converted.docx',
      '-f',
      'markdown',
      '-t',
      'docx',
      '--standalone'
    ]);
    console.log('✅ Markdown 轉 Word 成功');
    console.log('   輸出文件: test_converted.docx');
  } catch (error) {
    console.error('❌ Markdown 轉 Word 失敗:', error.message);
  }

  // 測試 Word 轉 Markdown
  console.log('\n📄 測試 Word 轉 Markdown...');
  try {
    const result = await runPandocCommand([
      '/Users/alex/MCP_test/TDD 簡介拷貝.docx',
      '-o',
      '/Users/alex/MCP_test/TDD_intro_converted.md',
      '-f',
      'docx',
      '-t',
      'markdown',
      '--markdown-headings=atx'
    ]);
    console.log('✅ Word 轉 Markdown 成功');
    console.log('   輸出文件: TDD_intro_converted.md');
  } catch (error) {
    console.error('❌ Word 轉 Markdown 失敗:', error.message);
  }

  console.log('\n🎉 轉換測試完成！');
}

function runPandocCommand(args) {
  return new Promise((resolve, reject) => {
    const process = spawn('pandoc', args, {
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
        reject(new Error(`pandoc 執行失敗 (退出碼 ${code}): ${stderr || stdout}`));
      }
    });

    process.on('error', (error) => {
      reject(new Error(`無法執行 pandoc: ${error.message}`));
    });
  });
}

testConversion().catch(console.error);
