import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  registerAppResource,
  registerAppTool,
  RESOURCE_MIME_TYPE
} from '@modelcontextprotocol/ext-apps/server';
import {
  McpServer,
  type CallToolResult,
  type ReadResourceResult
} from '@modelcontextprotocol/server';
import { expenseReportInputSchema } from '../shared/expenseSchema.js';
import {
  buildExpenseToolResult,
  EXPENSE_RESOURCE_URI,
  EXPENSE_TOOL_NAME
} from './expenseTool.js';

const SERVER_DIR = path.dirname(fileURLToPath(import.meta.url));
const WIDGET_HTML_PATH = path.resolve(SERVER_DIR, '..', 'widget', 'index.html');

export function createServer(): McpServer {
  const server = new McpServer({
    name: 'Travel Expense Copilot',
    version: '0.1.0'
  });

  registerAppTool(
    server,
    EXPENSE_TOOL_NAME,
    {
      title: 'Show travel expense report',
      description:
        'Use after the agent has extracted and normalized accessible travel receipts into at least ' +
        'one expense. Opens an editable review dashboard with a simulated submit. Do not use for ' +
        'general expense information, when no expense exists, or to submit, save, approve, or reimburse.',
      inputSchema: expenseReportInputSchema,
      _meta: {
        ui: {
          resourceUri: EXPENSE_RESOURCE_URI,
          visibility: ['model']
        }
      }
    },
    async (input): Promise<CallToolResult> => buildExpenseToolResult(input)
  );

  registerAppResource(
    server,
    EXPENSE_RESOURCE_URI,
    EXPENSE_RESOURCE_URI,
    {
      mimeType: RESOURCE_MIME_TYPE
    },
    async (): Promise<ReadResourceResult> => {
      const html = await fs.readFile(WIDGET_HTML_PATH, 'utf8');
      return {
        contents: [
          {
            uri: EXPENSE_RESOURCE_URI,
            mimeType: RESOURCE_MIME_TYPE,
            text: html,
            _meta: {
              ui: {
                csp: {
                  connectDomains: [],
                  resourceDomains: [],
                  frameDomains: [],
                  baseUriDomains: []
                },
                permissions: {}
              }
            }
          }
        ]
      };
    }
  );

  return server;
}
