/**
 * Vitest-compatible module shim for `import { ... } from "bun"`.
 * Re-exports Bun-compatible APIs backed by Node.js equivalents.
 */

import * as childProcess from "node:child_process";
import * as crypto from "node:crypto";
import * as fs from "node:fs";

export function spawn(cmd: string | string[], options?: Record<string, unknown>) {
  const args = Array.isArray(cmd) ? cmd : cmd.split(" ");
  const [command, ...rest] = args;
  return childProcess.spawn(command, rest, {
    stdio: (options?.stdio as childProcess.StdioOptions) ?? "pipe",
    cwd: options?.cwd as string,
    env: { ...process.env, ...(options?.env as Record<string, string>) },
  });
}

export function spawnSync(cmd: string | string[], options?: Record<string, unknown>) {
  const args = Array.isArray(cmd) ? cmd : cmd.split(" ");
  const [command, ...rest] = args;
  return childProcess.spawnSync(command, rest, {
    stdio: (options?.stdio as childProcess.StdioOptions) ?? "pipe",
    cwd: options?.cwd as string,
    env: { ...process.env, ...(options?.env as Record<string, string>) },
  });
}

export function file(path: string) {
  return {
    text: () => fs.promises.readFile(path, "utf8"),
    json: () => fs.promises.readFile(path, "utf8").then(JSON.parse),
    arrayBuffer: () => fs.promises.readFile(path).then((buf) => buf.buffer),
    exists: () => fs.existsSync(path),
    size: fs.existsSync(path) ? fs.statSync(path).size : 0,
  };
}

export function write(path: string, data: string | Buffer | Uint8Array): Promise<number> {
  return fs.promises.writeFile(path, data).then(() => {
    if (typeof data === "string") return Buffer.byteLength(data);
    return data.length;
  });
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function which(name: string): string | null {
  try {
    return childProcess.execSync(`which ${name}`, { encoding: "utf8" }).trim();
  } catch {
    return null;
  }
}

export const env = process.env;

export const hash = {
  xxHash32(data: string | Buffer): number {
    const h = crypto.createHash("sha256").update(data).digest();
    return h.readUInt32LE(0);
  },
};

export class CryptoHasher {
  private _hash: crypto.Hash;
  constructor(algorithm: string) {
    this._hash = crypto.createHash(algorithm);
  }
  update(data: string | Buffer) {
    this._hash.update(data);
    return this;
  }
  digest(encoding?: "hex" | "base64") {
    return this._hash.digest(encoding ?? "hex");
  }
}

export const version = `node-polyfill/${process.version}`;

// Default export for `import Bun from "bun"` pattern
export default {
  spawn,
  spawnSync,
  file,
  write,
  sleep,
  which,
  env,
  hash,
  CryptoHasher,
  version,
};
