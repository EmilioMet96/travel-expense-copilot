import { createMcpExpressApp } from '@modelcontextprotocol/express';
import { NodeStreamableHTTPServerTransport } from '@modelcontextprotocol/node';
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import cors from 'cors';
import type { NextFunction, Request, Response } from 'express';
import { createServer } from './server.js';

async function startStreamableHttpServer(): Promise<void> {
  const port = Number.parseInt(process.env.PORT ?? '3001', 10);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer from 1 to 65535.');
  }

  const app = createMcpExpressApp({ host: '127.0.0.1' });
  app.use(cors({ origin: false }));
  app.use((request: Request, response: Response, next: NextFunction) => {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Referrer-Policy', 'no-referrer');
    if (request.method !== 'GET' && !request.is('application/json')) {
      response.status(415).json({ error: 'Content-Type must be application/json.' });
      return;
    }
    next();
  });

  app.get('/health', (_request: Request, response: Response) => {
    response.json({ status: 'ok', persistence: 'none' });
  });

  app.all('/mcp', async (request: Request, response: Response) => {
    const server = createServer();
    const transport = new NodeStreamableHTTPServerTransport({
      sessionIdGenerator: undefined
    });

    response.on('close', () => {
      void transport.close();
      void server.close();
    });

    try {
      await server.connect(transport);
      await transport.handleRequest(request, response, request.body);
    } catch {
      if (!response.headersSent) {
        response.status(500).json({
          jsonrpc: '2.0',
          error: { code: -32603, message: 'Internal server error.' },
          id: null
        });
      }
      console.error('MCP request failed.');
    }
  });

  const httpServer = app.listen(port, '127.0.0.1', () => {
    console.log(`Travel Expense MCP server listening at http://127.0.0.1:${port}/mcp`);
  });

  const shutdown = (): void => {
    httpServer.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

async function main(): Promise<void> {
  if (process.argv.includes('--stdio')) {
    await createServer().connect(new StdioServerTransport());
    return;
  }
  await startStreamableHttpServer();
}

void main().catch(() => {
  console.error(
    'Unable to start the Travel Expense MCP server.'
  );
  process.exitCode = 1;
});
