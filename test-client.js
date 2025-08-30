#!/usr/bin/env node

import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { spawn } from 'child_process';

async function testMCPServer() {
  console.log('🧪 開始測試 Document Converter MCP Server...\n');

  // 啟動 MCP server
  const serverProcess = spawn('node', ['dist/index.js'], {
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  const transport = new StdioClientTransport({
    readable: serverProcess.stdout,
    writable: serverProcess.stdin,
  });

  const client = new Client(
    {
      name: 'test-client',
      version: '1.0.0',
    },
    {
      capabilities: {},
    }
  );

  try {
    await client.connect(transport);
    console.log('✅ 成功連接到 MCP server');

    // 測試列出工具
    console.log('\n📋 測試列出可用工具...');
    const toolsResult = await client.listTools();
    console.log(`發現 ${toolsResult.tools.length} 個工具:`);
    toolsResult.tools.forEach((tool, index) => {
      console.log(`  ${index + 1}. ${tool.name} - ${tool.description}`);
    });

    // 測試檢查 pandoc 安裝
    console.log('\n🔍 測試檢查 pandoc 安裝...');
    const pandocCheckResult = await client.callTool({
      name: 'check_pandoc_installation',
      arguments: {},
    });
    console.log('Pandoc 檢查結果:');
    console.log(pandocCheckResult.content[0].text);

    // 測試列出支援格式
    console.log('\n📋 測試列出支援格式...');
    try {
      const formatsResult = await client.callTool({
        name: 'list_supported_formats',
        arguments: {},
      });
      console.log('支援格式結果:');
      console.log(formatsResult.content[0].text);
    } catch (error) {
      console.log('❌ 列出格式失敗 (可能 pandoc 未安裝):', error.message);
    }

    console.log('\n✅ 所有基本測試完成');

  } catch (error) {
    console.error('❌ 測試失敗:', error);
  } finally {
    serverProcess.kill();
    await client.close();
  }
}

testMCPServer().catch(console.error);
