/**
 * Bun runtime compatibility polyfills for Node.js.
 * 
 * Provides stubs/polyfills for Bun-specific APIs used throughout the codebase:
 * - Bun.hash() → Node.js crypto
 * - Bun.file() → Node.js fs
 * - Bun.spawn() → Node.js child_process
 * - Bun.write() → Node.js fs
 * - Bun.env → process.env
 * - Bun.sleep() → setTimeout promise wrapper
 * 
 * Import this file at the top of the Gemini CLI entry point.
 */

import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as childProcess from "node:child_process";

// Only inject if Bun is not available (i.e., running on Node.js)
if (typeof globalThis.Bun === "undefined") {
  const BunPolyfill = {
    env: process.env,

    hash(data: string | Buffer, algorithm?: string): string {
      const algo = algorithm ?? "sha256";
      return crypto
        .createHash(algo === "wyhash" ? "sha256" : algo)
        .update(data)
        .digest("hex");
    },

    file(path: string) {
      return {
        text: () => fs.promises.readFile(path, "utf8"),
        json: () => fs.promises.readFile(path, "utf8").then(JSON.parse),
        arrayBuffer: () => fs.promises.readFile(path).then((buf) => buf.buffer),
        exists: () => fs.existsSync(path),
        size: fs.existsSync(path) ? fs.statSync(path).size : 0,
      };
    },

    write(path: string, data: string | Buffer | Uint8Array): Promise<number> {
      return fs.promises.writeFile(path, data).then(() => {
        if (typeof data === "string") return Buffer.byteLength(data);
        return data.length;
      });
    },

    sleep(ms: number): Promise<void> {
      return new Promise((resolve) => setTimeout(resolve, ms));
    },

    spawn(cmd: string | string[], options?: Record<string, unknown>) {
      const args = Array.isArray(cmd) ? cmd : cmd.split(" ");
      const [command, ...rest] = args;
      return childProcess.spawn(command, rest, {
        stdio: (options?.stdio as childProcess.StdioOptions) ?? "pipe",
        cwd: options?.cwd as string,
        env: { ...process.env, ...(options?.env as Record<string, string>) },
      });
    },

    which(name: string): string | null {
      try {
        return childProcess
          .execSync(`which ${name}`, { encoding: "utf8" })
          .trim();
      } catch {
        return null;
      }
    },

    version: `node-polyfill/${process.version}`,

    // CryptoHasher polyfill
    CryptoHasher: class CryptoHasher {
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
    },
  };

  // @ts-expect-error -- Injecting Bun polyfill into globalThis
  globalThis.Bun = BunPolyfill;
}

export {};
