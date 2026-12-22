import express from 'express';
import cors from 'cors';
import { randomUUID } from 'node:crypto';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { z } from 'zod';

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Mcp-Session-Id', 'Mcp-Protocol-Version'],
  exposedHeaders: ['Mcp-Session-Id', 'Mcp-Protocol-Version']
}));
app.use(express.json({ limit: '1mb' }));

function rewritePrompt(input, style) {
  const text = input.trim();
  const instructions = {
    professional: 'Rewrite the prompt in a professional, clear, and polished tone. Preserve its original intent.',
    simple: 'Rewrite the prompt using simple, direct, easy-to-understand language. Preserve its original intent.',
    creative: 'Rewrite the prompt with a more creative and engaging approach while preserving its original intent.',
    detailed: 'Improve the prompt by adding useful structure, context, and specific instructions. Do not invent facts or requirements.',
    concise: 'Make the prompt concise and direct. Remove repetition while preserving all essential requirements.'
  };
  return `${instructions[style]}\n\nOriginal prompt:\n${text}\n\nRewritten prompt:`;
}

function createMcpServer() {
  const server = new McpServer({ name: 'mcp-prompt-manager', version: '1.0.0' });
  server.registerTool(
    'rewrite_prompt',
    {
      title: 'Rewrite Prompt',
      description: 'Rewrite and improve a prompt in a selected style. Returns clear instructions for an AI model.',
      inputSchema: {
        prompt: z.string().min(1).max(20000).describe('The original prompt to rewrite'),
        style: z.enum(['professional', 'simple', 'creative', 'detailed', 'concise']).default('professional').describe('Desired rewriting style')
      }
    },
    async ({ prompt, style }) => ({
      content: [{ type: 'text', text: rewritePrompt(prompt, style) }]
    })
  );
  return server;
}

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'mcp-prompt-manager', version: '1.0.0' });
});

// Stateless Streamable HTTP: each request gets a fresh MCP transport.
app.post('/mcp', async (req, res) => {
  const mcpServer = createMcpServer();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  res.on('close', () => {
    void transport.close();
    void mcpServer.close();
  });
  try {
    await mcpServer.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (error) {
    console.error('MCP request failed:', error);
    if (!res.headersSent) {
      res.status(500).json({ jsonrpc: '2.0', error: { code: -32603, message: 'Internal server error' }, id: null });
    }
  }
});

app.get('/mcp', (_req, res) => {
  res.status(405).json({ error: 'This stateless MCP endpoint accepts POST requests.' });
});
app.delete('/mcp', (_req, res) => {
  res.status(405).json({ error: 'This stateless MCP endpoint does not use sessions.' });
});

app.get('/', (_req, res) => {
  res.type('text').send('MCP Prompt Manager is running. MCP endpoint: /mcp');
});

app.listen(port, '0.0.0.0', () => {
  console.log(`MCP Prompt Manager listening on port ${port}`);
});
