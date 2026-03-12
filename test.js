#!/usr/bin/env node
/**
 * 测试 CimiData MCP 服务器
 */

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 启动 MCP 服务器
const server = spawn('node', [join(__dirname, 'index.js')], {
  stdio: ['pipe', 'pipe', 'pipe'],
});

let serverOutput = '';
let serverError = '';

server.stdout.on('data', (data) => {
  serverOutput += data.toString();
  console.log('📤 Server Output:', data.toString().trim());
});

server.stderr.on('data', (data) => {
  serverError += data.toString();
  console.log('📝 Server Log:', data.toString().trim());
});

// 等待服务器启动
setTimeout(() => {
  console.log('\n✅ 服务器已启动，发送测试请求...\n');

  // 发送初始化请求
  const initRequest = {
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: {
        name: 'test-client',
        version: '1.0.0',
      },
    },
  };

  server.stdin.write(JSON.stringify(initRequest) + '\n');

  // 等待初始化完成
  setTimeout(() => {
    // 请求工具列表
    const listToolsRequest = {
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/list',
    };

    server.stdin.write(JSON.stringify(listToolsRequest) + '\n');

    // 等待响应后结束测试
    setTimeout(() => {
      console.log('\n✅ 测试完成！');
      server.kill();
      process.exit(0);
    }, 2000);
  }, 1000);
}, 1000);

server.on('error', (error) => {
  console.error('❌ 服务器错误:', error);
  process.exit(1);
});

server.on('exit', (code) => {
  if (code !== 0 && code !== null) {
    console.error(`❌ 服务器异常退出，代码: ${code}`);
  }
});
