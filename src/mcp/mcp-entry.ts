/**
 * MCP Server Entry Point for Gemini CLI Extension.
 * 
 * This is the TypeScript source that gets bundled into bridge/mcp-server.cjs.
 * It bridges OmOG's built-in tools (LSP, AST-Grep, background tasks, session management)
 * into Gemini CLI via the MCP (Model Context Protocol) standard.
 */

import "../shims/bun-polyfill"
import { Server } from "@modelcontextprotocol/sdk/server/index.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { ListToolsRequestSchema, CallToolRequestSchema } from "@modelcontextprotocol/sdk/types.js"

const server = new Server(
  { name: "omog-tools", version: "3.11.0" },
  { capabilities: { tools: {} } }
)

// Tool definitions — these mirror the tools registered in src/create-tools.ts
const TOOL_DEFINITIONS = [
  {
    name: "lsp_hover",
    description: "Get hover information (type, docs) for a symbol at a file position",
    inputSchema: {
      type: "object" as const,
      properties: {
        filePath: { type: "string", description: "Absolute path to the file" },
        line: { type: "number", description: "Line number (0-indexed)" },
        character: { type: "number", description: "Character offset (0-indexed)" },
      },
      required: ["filePath", "line", "character"],
    },
  },
  {
    name: "lsp_goto_definition",
    description: "Jump to the definition of a symbol",
    inputSchema: {
      type: "object" as const,
      properties: {
        filePath: { type: "string", description: "Absolute path to the file" },
        line: { type: "number", description: "Line number (0-indexed)" },
        character: { type: "number", description: "Character offset (0-indexed)" },
      },
      required: ["filePath", "line", "character"],
    },
  },
  {
    name: "lsp_find_references",
    description: "Find all references to a symbol across the project",
    inputSchema: {
      type: "object" as const,
      properties: {
        filePath: { type: "string", description: "Absolute path to the file" },
        line: { type: "number", description: "Line number (0-indexed)" },
        character: { type: "number", description: "Character offset (0-indexed)" },
      },
      required: ["filePath", "line", "character"],
    },
  },
  {
    name: "lsp_diagnostics",
    description: "Get diagnostics (errors, warnings) for a file",
    inputSchema: {
      type: "object" as const,
      properties: {
        filePath: { type: "string", description: "Absolute path to the file" },
      },
      required: ["filePath"],
    },
  },
  {
    name: "lsp_rename",
    description: "Rename a symbol across the project using LSP",
    inputSchema: {
      type: "object" as const,
      properties: {
        filePath: { type: "string", description: "Absolute path to the file" },
        line: { type: "number", description: "Line number (0-indexed)" },
        character: { type: "number", description: "Character offset (0-indexed)" },
        newName: { type: "string", description: "New name for the symbol" },
      },
      required: ["filePath", "line", "character", "newName"],
    },
  },
  {
    name: "ast_grep_search",
    description: "Search code using AST patterns (structural, not text-based)",
    inputSchema: {
      type: "object" as const,
      properties: {
        pattern: { type: "string", description: "AST-grep pattern to search" },
        language: { type: "string", description: "Language (typescript, javascript, python, etc.)" },
        path: { type: "string", description: "Directory or file path to search" },
      },
      required: ["pattern", "language"],
    },
  },
  {
    name: "ast_grep_replace",
    description: "Replace code matching an AST pattern",
    inputSchema: {
      type: "object" as const,
      properties: {
        pattern: { type: "string", description: "AST-grep pattern to match" },
        replacement: { type: "string", description: "Replacement pattern" },
        language: { type: "string", description: "Language" },
        path: { type: "string", description: "Directory or file path" },
      },
      required: ["pattern", "replacement", "language"],
    },
  },
]

// Register tool listing
server.setRequestHandler(
  ListToolsRequestSchema,
  async () => ({ tools: TOOL_DEFINITIONS })
)

// Register tool execution handler
server.setRequestHandler(
  CallToolRequestSchema,
  async (request) => {
    const { name, arguments: args } = request.params

    // TODO: Phase 2 - Connect to actual tool implementations
    // For now, return a placeholder response
    return {
      content: [{
        type: "text",
        text: `[OmOG MCP] Tool "${name}" registered but not yet connected to implementation.\nArgs: ${JSON.stringify(args, null, 2)}`,
      }],
    }
  }
)

// Start the server
async function main() {
  const transport = new StdioServerTransport()
  await server.connect(transport)
}

main().catch((error) => {
  process.stderr.write(`OmOG MCP Server error: ${error.message}\n`)
  process.exit(1)
})
