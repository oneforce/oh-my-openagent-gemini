/**
 * Session end hook script for Gemini CLI.
 * Cleans up session state and saves session summary.
 * 
 * Triggered by: SessionEnd hook
 * 
 * TODO: Phase 2 - Port session cleanup from src/hooks/ modules
 */

import fs from 'fs';
import path from 'path';

const cwd = process.cwd();
const sessionId = process.env.GEMINI_SESSION_ID || '';

if (sessionId) {
  const sessionDir = path.join(cwd, '.omog', 'state', 'sessions', sessionId);
  if (fs.existsSync(sessionDir)) {
    const endMetadata = {
      endedAt: new Date().toISOString(),
    };
    try {
      const metadataPath = path.join(sessionDir, 'metadata.json');
      if (fs.existsSync(metadataPath)) {
        const existing = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
        fs.writeFileSync(metadataPath, JSON.stringify({ ...existing, ...endMetadata }, null, 2));
      }
    } catch {}
  }
}
