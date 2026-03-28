/**
 * Hook script runner for Gemini CLI Extensions.
 * This CommonJS wrapper runs ESM hook scripts with proper error handling.
 * 
 * Usage: node run.cjs <script-path> [args...]
 * 
 * Environment variables passed by Gemini CLI:
 *   GEMINI_TOOL_NAME    - Current tool name (BeforeTool/AfterTool)
 *   GEMINI_TOOL_INPUT   - Tool input JSON (BeforeTool)
 *   GEMINI_TOOL_OUTPUT  - Tool output JSON (AfterTool)
 *   GEMINI_AGENT_PROMPT - Agent prompt (BeforeAgent)
 *   GEMINI_SESSION_ID   - Current session ID
 *   GEMINI_EXTENSION_PATH - Path to the extension directory
 */

'use strict';

const { execSync, spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const scriptPath = process.argv[2];

if (!scriptPath) {
  process.stderr.write('run.cjs: No script path provided\n');
  process.exit(1);
}

if (!fs.existsSync(scriptPath)) {
  process.stderr.write(`run.cjs: Script not found: ${scriptPath}\n`);
  process.exit(1);
}

// Detect Node.js path
let nodeBin = process.execPath;

// Set extension path env if not already set
if (!process.env.GEMINI_EXTENSION_PATH) {
  process.env.GEMINI_EXTENSION_PATH = path.resolve(__dirname, '..');
}

// Forward stdin to the child for hook input
const child = spawn(nodeBin, ['--experimental-vm-modules', scriptPath, ...process.argv.slice(3)], {
  stdio: ['pipe', 'pipe', 'pipe'],
  env: {
    ...process.env,
    NODE_NO_WARNINGS: '1',
  },
  cwd: process.cwd(),
});

// Pipe stdin to child
process.stdin.pipe(child.stdin);

// Collect stdout for Gemini CLI
let stdout = '';
child.stdout.on('data', (data) => {
  stdout += data.toString();
});

// Collect stderr for debugging
let stderr = '';
child.stderr.on('data', (data) => {
  stderr += data.toString();
});

child.on('close', (code) => {
  // Write collected stdout to process stdout for Gemini CLI to read
  if (stdout.trim()) {
    process.stdout.write(stdout);
  }

  // Log stderr to a debug file
  if (stderr.trim()) {
    try {
      const logDir = path.join(process.env.TMPDIR || '/tmp', 'oh-my-openagent');
      if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
      fs.appendFileSync(
        path.join(logDir, 'hooks.log'),
        `[${new Date().toISOString()}] ${path.basename(scriptPath)}: ${stderr}\n`
      );
    } catch {}
  }

  process.exit(code || 0);
});

// Handle timeout
const timeout = parseInt(process.env.GEMINI_HOOK_TIMEOUT || '10000', 10);
setTimeout(() => {
  child.kill('SIGTERM');
  process.stderr.write(`run.cjs: Script timed out after ${timeout}ms: ${scriptPath}\n`);
  process.exit(1);
}, timeout);
