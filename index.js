#!/usr/bin/env node
/**
 * CimiData MCP Server
 * 次幽数据 API - 微信公众号数据分析 MCP 服务器
 *
 * API 文档: https://www.showdoc.com.cn/2265380957870963/11559023150418150
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import dotenv from 'dotenv';
import axios from 'axios';

dotenv.config();

const API_HOST = process.env.host || 'https://www.cimidata.com/';
const APP_ID = process.env.app_id;
const APP_SECRET = process.env.app_secret;

let accessToken = null;

/**
 * 获取 access token
 * @returns {Promise<string>}
 */
async function getAccessToken() {
  if (accessToken) return accessToken;

  try {
    const response = await axios.post(`${API_HOST}api/token`, {
      app_id: APP_ID,
      app_secret: APP_SECRET,
    });
    accessToken = response.data.data.access_token;
    return accessToken;
  } catch (error) {
    throw new Error(`获取 token 失败: ${error.message}`);
  }
}

// 创建 MCP 服务器实例
const server = new Server(
  {
    name: 'cimi-data-mcp-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

/**
 * 列出所有可用工具
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      // ============ 公众号相关 ============
      {
        name: 'get_account_info',
        description: '获取公众号基本信息，包括公众号名称、头像、简介、粉丝数等（价格：0.04/次）',
        inputSchema: {
          type: 'object',
          properties: {
            nickname: {
              type: 'string',
              description: '公众号名称（与 biz 至少提供一个）',
            },
            biz: {
              type: 'string',
              description: '公众号的 biz（推荐使用，与 nickname 至少提供一个）',
            },
          },
        },
      },
      {
        name: 'get_today_articles',
        description: '获取公众号当天发文情况（价格：0.04/次）',
        inputSchema: {
          type: 'object',
          properties: {
            nickname: {
              type: 'string',
              description: '公众号名称（与 biz 至少提供一个）',
            },
            biz: {
              type: 'string',
              description: '公众号的 biz（推荐使用，与 nickname 至少提供一个）',
            },
          },
        },
      },
      {
        name: 'get_history_articles',
        description: '获取公众号历史文章列表，每次返回最近10条（价格：0.05/次）',
        inputSchema: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: '公众号的唯一ID或者公众号名称（必填）',
            },
            last_id: {
              type: 'string',
              description: '分页参数，用于获取下一页',
            },
          },
          required: ['id'],
        },
      },

      // ============ 文章数据相关 ============
      {
        name: 'get_article_stats',
        description: '实时获取公众号文章阅读量、点赞、在看数（价格：0.02/次）',
        inputSchema: {
          type: 'object',
          properties: {
            url: {
              type: 'string',
              description: '公众号文章链接（支持短链接和长链接，长链接响应更快）',
            },
          },
          required: ['url'],
        },
      },
      {
        name: 'get_article_full_stats',
        description: '实时获取文章阅读量、点赞、在看、评论、分享数（价格：0.03/次）',
        inputSchema: {
          type: 'object',
          properties: {
            url: {
              type: 'string',
              description: '公众号文章链接（支持短链接和长链接，长链接响应更快）',
            },
          },
          required: ['url'],
        },
      },
      {
        name: 'get_article_content_full',
        description: '获取文章完整内容（包含标题、作者信息的HTML标签）（价格：0.01/次）',
        inputSchema: {
          type: 'object',
          properties: {
            url: {
              type: 'string',
              description: '公众号文章链接地址',
            },
          },
          required: ['url'],
        },
      },
      {
        name: 'get_article_body',
        description: '获取文章正文内容（只含正文内容HTML）（价格：0.01/次）',
        inputSchema: {
          type: 'object',
          properties: {
            url: {
              type: 'string',
              description: '公众号文章链接地址',
            },
          },
          required: ['url'],
        },
      },
      {
        name: 'get_article_comments',
        description: '获取文章评论列表（价格：0.02/次）',
        inputSchema: {
          type: 'object',
          properties: {
            url: {
              type: 'string',
              description: '公众号文章链接',
            },
            buffer: {
              type: 'string',
              description: '分页参数（从上次返回结果中获取）',
            },
          },
          required: ['url'],
        },
      },

      // ============ 搜索相关 ============
      {
        name: 'search_articles_wechat',
        description: '通过关键字搜索文章（微信搜一搜）（价格：0.05/次）',
        inputSchema: {
          type: 'object',
          properties: {
            keyword: {
              type: 'string',
              description: '搜索关键字',
            },
            page: {
              type: 'number',
              description: '分页参数，范围 1-5',
            },
          },
          required: ['keyword'],
        },
      },

      // ============ 爆款文章相关 ============
      {
        name: 'get_wechat_hot_articles',
        description: '获取微信爆款文章（价格：0.1/次）',
        inputSchema: {
          type: 'object',
          properties: {
            category: {
              type: 'string',
              description: '分类代码，如: keji(科技)、qinggan(情感)、yule(娱乐)、caijing(财经)等',
            },
            read_num: {
              type: 'number',
              description: '最低阅读量筛选',
            },
            published_at: {
              type: 'string',
              description: '最早发布时间筛选，格式: YYYY-MM-DD',
            },
            last_id: {
              type: 'number',
              description: '分页 ID',
            },
          },
        },
      },
      {
        name: 'get_toutiao_hot_articles',
        description: '获取头条爆款文章（价格：0.1/次）',
        inputSchema: {
          type: 'object',
          properties: {
            category: {
              type: 'number',
              description: '分类代码，如: 7(科技)、26(情感)、4(娱乐)、8(财经)等',
            },
            read_num: {
              type: 'number',
              description: '最低阅读量筛选',
            },
            published_at: {
              type: 'string',
              description: '最早发布时间筛选，格式: YYYY-MM-DD',
            },
            last_id: {
              type: 'number',
              description: '分页 ID',
            },
          },
        },
      },

      // ============ 热榜相关 ============
      {
        name: 'get_hot_ranking',
        description: '获取网络热榜（价格：0.01/次）',
        inputSchema: {
          type: 'object',
          properties: {
            channel_id: {
              type: 'number',
              description: '热榜渠道：1=微博, 2=知乎, 3=百度, 4=抖音, 5=头条',
              enum: [1, 2, 3, 4, 5],
            },
          },
        },
      },

      // ============ 余额查询 ============
      {
        name: 'check_balance',
        description: '查询账户余额（在 API 响应中返回 balance 字段）',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
    ],
  };
});

/**
 * 处理工具调用
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    const token = await getAccessToken();

    let config = {};
    let params = { access_token: token };

    // 根据不同的工具设置请求配置
    // 注意：access_token 必须作为 query 参数传递，不能放在 body 中
    switch (name) {
      // ============ POST 请求，参数在 body 中 ============
      case 'get_account_info':
        config = {
          method: 'POST',
          url: `${API_HOST}api/v2/accounts/search`,
          params: { access_token: token },
          data: args,
        };
        break;

      case 'get_today_articles':
        config = {
          method: 'POST',
          url: `${API_HOST}api/v2/articles/current`,
          params: { access_token: token },
          data: args,
        };
        break;

      case 'get_history_articles':
        config = {
          method: 'POST',
          url: `${API_HOST}api/v2/articles/history`,
          params: { access_token: token, last_id: args.last_id },
          data: { id: args.id },
        };
        break;

      case 'get_article_stats':
        config = {
          method: 'POST',
          url: `${API_HOST}api/v2/articles/data`,
          params: { access_token: token },
          data: { url: args.url },
        };
        break;

      case 'get_article_full_stats':
        config = {
          method: 'POST',
          url: `${API_HOST}api/v2/articles/data2`,
          params: { access_token: token },
          data: { url: args.url },
        };
        break;

      case 'get_article_content_full':
        config = {
          method: 'POST',
          url: `${API_HOST}api/v2/articles/detail`,
          params: { access_token: token },
          data: { url: args.url },
        };
        break;

      case 'get_article_body':
        config = {
          method: 'POST',
          url: `${API_HOST}api/v3/articles/detail`,
          params: { access_token: token },
          data: { url: args.url },
        };
        break;

      case 'get_article_comments':
        config = {
          method: 'POST',
          url: `${API_HOST}api/v3/articles/comments`,
          params: { access_token: token },
          data: { url: args.url, buffer: args.buffer },
        };
        break;

      case 'search_articles_wechat':
        config = {
          method: 'POST',
          url: `${API_HOST}api/v3/articles/search`,
          params: { access_token: token },
          data: { keyword: args.keyword, page: args.page },
        };
        break;

      case 'get_wechat_hot_articles':
        config = {
          method: 'POST',
          url: `${API_HOST}api/v2/hot/articles`,
          params: { access_token: token },
          data: args,
        };
        break;

      case 'get_toutiao_hot_articles':
        config = {
          method: 'POST',
          url: `${API_HOST}api/v2/hot/tt/articles`,
          params: { access_token: token },
          data: args,
        };
        break;

      // ============ GET 请求 ============
      case 'get_hot_ranking':
        config = {
          method: 'GET',
          url: `${API_HOST}api/v3/hotrank`,
          params: { access_token: token, channel_id: args.channel_id || 1 },
        };
        break;

      case 'check_balance':
        // 余额在大多数 API 响应中都会返回
        // 这里调用一个简单的 API 来获取余额
        config = {
          method: 'GET',
          url: `${API_HOST}api/v3/hotrank`,
          params: { access_token: token, channel_id: 1 },
        };
        break;

      default:
        throw new Error(`未知的工具: ${name}`);
    }

    // 发送 API 请求
    const response = await axios(config);

    // 如果是 check_balance，从响应中提取余额
    if (name === 'check_balance') {
      const balance = response.data.balance || response.data.data?.balance;
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              code: 200,
              balance: balance,
              msg: 'success',
              note: '余额信息从 API 响应中获取',
            }, null, 2),
          },
        ],
      };
    }

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(response.data, null, 2),
        },
      ],
    };
  } catch (error) {
    const errorMessage = `错误: ${error.message}`;
    const errorDetails = error.response?.data
      ? `\n${JSON.stringify(error.response.data, null, 2)}`
      : '';

    return {
      content: [
        {
          type: 'text',
          text: errorMessage + errorDetails,
        },
      ],
      isError: true,
    };
  }
});

/**
 * 启动服务器
 */
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('🚀 CimiData MCP server running on stdio');
  console.error(`📊 API Host: ${API_HOST}`);
  console.error(`🔑 App ID: ${APP_ID}`);
}

main().catch((error) => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});
