var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// src/shims/bun-polyfill.ts
var crypto = __toESM(require("node:crypto"), 1);
var fs = __toESM(require("node:fs"), 1);
var childProcess = __toESM(require("node:child_process"), 1);
if (typeof globalThis.Bun === "undefined") {
  const BunPolyfill = {
    env: process.env,
    hash(data, algorithm) {
      const algo = algorithm ?? "sha256";
      return crypto.createHash(algo === "wyhash" ? "sha256" : algo).update(data).digest("hex");
    },
    file(path) {
      return {
        text: () => fs.promises.readFile(path, "utf8"),
        json: () => fs.promises.readFile(path, "utf8").then(JSON.parse),
        arrayBuffer: () => fs.promises.readFile(path).then((buf) => buf.buffer),
        exists: () => fs.existsSync(path),
        size: fs.existsSync(path) ? fs.statSync(path).size : 0
      };
    },
    write(path, data) {
      return fs.promises.writeFile(path, data).then(() => {
        if (typeof data === "string") return Buffer.byteLength(data);
        return data.length;
      });
    },
    sleep(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms));
    },
    spawn(cmd, options) {
      const args = Array.isArray(cmd) ? cmd : cmd.split(" ");
      const [command, ...rest] = args;
      return childProcess.spawn(command, rest, {
        stdio: options?.stdio ?? "pipe",
        cwd: options?.cwd,
        env: { ...process.env, ...options?.env }
      });
    },
    which(name) {
      try {
        return childProcess.execSync(`which ${name}`, { encoding: "utf8" }).trim();
      } catch {
        return null;
      }
    },
    version: `node-polyfill/${process.version}`,
    // CryptoHasher polyfill
    CryptoHasher: class CryptoHasher {
      _hash;
      constructor(algorithm) {
        this._hash = crypto.createHash(algorithm);
      }
      update(data) {
        this._hash.update(data);
        return this;
      }
      digest(encoding) {
        return this._hash.digest(encoding ?? "hex");
      }
    }
  };
  globalThis.Bun = BunPolyfill;
}

// src/mcp/mcp-entry.ts
var import_server = require("@modelcontextprotocol/sdk/server/index.js");
var import_stdio = require("@modelcontextprotocol/sdk/server/stdio.js");
var import_types = require("@modelcontextprotocol/sdk/types.js");
var server = new import_server.Server(
  { name: "omog-tools", version: "3.11.0" },
  { capabilities: { tools: {} } }
);
var TOOL_DEFINITIONS = [
  {
    name: "lsp_hover",
    description: "Get hover information (type, docs) for a symbol at a file position",
    inputSchema: {
      type: "object",
      properties: {
        filePath: { type: "string", description: "Absolute path to the file" },
        line: { type: "number", description: "Line number (0-indexed)" },
        character: { type: "number", description: "Character offset (0-indexed)" }
      },
      required: ["filePath", "line", "character"]
    }
  },
  {
    name: "lsp_goto_definition",
    description: "Jump to the definition of a symbol",
    inputSchema: {
      type: "object",
      properties: {
        filePath: { type: "string", description: "Absolute path to the file" },
        line: { type: "number", description: "Line number (0-indexed)" },
        character: { type: "number", description: "Character offset (0-indexed)" }
      },
      required: ["filePath", "line", "character"]
    }
  },
  {
    name: "lsp_find_references",
    description: "Find all references to a symbol across the project",
    inputSchema: {
      type: "object",
      properties: {
        filePath: { type: "string", description: "Absolute path to the file" },
        line: { type: "number", description: "Line number (0-indexed)" },
        character: { type: "number", description: "Character offset (0-indexed)" }
      },
      required: ["filePath", "line", "character"]
    }
  },
  {
    name: "lsp_diagnostics",
    description: "Get diagnostics (errors, warnings) for a file",
    inputSchema: {
      type: "object",
      properties: {
        filePath: { type: "string", description: "Absolute path to the file" }
      },
      required: ["filePath"]
    }
  },
  {
    name: "lsp_rename",
    description: "Rename a symbol across the project using LSP",
    inputSchema: {
      type: "object",
      properties: {
        filePath: { type: "string", description: "Absolute path to the file" },
        line: { type: "number", description: "Line number (0-indexed)" },
        character: { type: "number", description: "Character offset (0-indexed)" },
        newName: { type: "string", description: "New name for the symbol" }
      },
      required: ["filePath", "line", "character", "newName"]
    }
  },
  {
    name: "ast_grep_search",
    description: "Search code using AST patterns (structural, not text-based)",
    inputSchema: {
      type: "object",
      properties: {
        pattern: { type: "string", description: "AST-grep pattern to search" },
        language: { type: "string", description: "Language (typescript, javascript, python, etc.)" },
        path: { type: "string", description: "Directory or file path to search" }
      },
      required: ["pattern", "language"]
    }
  },
  {
    name: "ast_grep_replace",
    description: "Replace code matching an AST pattern",
    inputSchema: {
      type: "object",
      properties: {
        pattern: { type: "string", description: "AST-grep pattern to match" },
        replacement: { type: "string", description: "Replacement pattern" },
        language: { type: "string", description: "Language" },
        path: { type: "string", description: "Directory or file path" }
      },
      required: ["pattern", "replacement", "language"]
    }
  }
];
server.setRequestHandler(
  import_types.ListToolsRequestSchema,
  async () => ({ tools: TOOL_DEFINITIONS })
);
server.setRequestHandler(
  import_types.CallToolRequestSchema,
  async (request) => {
    const { name, arguments: args } = request.params;
    return {
      content: [{
        type: "text",
        text: `[OmOG MCP] Tool "${name}" registered but not yet connected to implementation.
Args: ${JSON.stringify(args, null, 2)}`
      }]
    };
  }
);
async function main() {
  const transport = new import_stdio.StdioServerTransport();
  await server.connect(transport);
}
main().catch((error) => {
  process.stderr.write(`OmOG MCP Server error: ${error.message}
`);
  process.exit(1);
});
