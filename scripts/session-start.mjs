/**
 * Session start hook script for Gemini CLI.
 * Initializes session state, loads project context, and sets up
 * the working environment for Oh My OpenAgent.
 * 
 * Triggered by: SessionStart hook
 * 
 * TODO: Phase 2 - Port session initialization from src/hooks/ modules
 */

import fs from 'fs';
import path from 'path';

const cwd = process.cwd();
const sessionId = process.env.GEMINI_SESSION_ID || `session-${Date.now()}`;

// Create .omog state directory if needed
const omgDir = path.join(cwd, '.omog');
const stateDir = path.join(omgDir, 'state');
const sessionDir = path.join(stateDir, 'sessions', sessionId);

for (const dir of [omgDir, stateDir, path.join(stateDir, 'sessions'), sessionDir]) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// Write session metadata
const metadata = {
  sessionId,
  startedAt: new Date().toISOString(),
  cwd,
  extensionVersion: '3.11.0',
};

fs.writeFileSync(
  path.join(sessionDir, 'metadata.json'),
  JSON.stringify(metadata, null, 2)
);

console.log(`<system-reminder>Oh My OpenAgent session initialized: ${sessionId}</system-reminder>`);
