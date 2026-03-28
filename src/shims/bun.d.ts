/**
 * Global type declarations for Bun APIs used in the codebase.
 * Runtime polyfills are in src/shims/bun-polyfill.ts.
 */

// ---- Module "bun" ----
declare module "bun" {
  export const env: Record<string, string | undefined>;
  export function hash(data: string | Buffer, algorithm?: string): string;
  export namespace hash {
    function xxHash32(data: string | Buffer, seed?: number): number;
    function xxHash64(data: string | Buffer, seed?: bigint): bigint;
    function wyhash(data: string | Buffer, seed?: bigint): bigint;
  }
  export function file(path: string): BunFile;
  export function write(path: string, data: string | Buffer | Uint8Array): Promise<number>;
  export function sleep(ms: number): Promise<void>;
  export function spawn(cmd: string | string[], options?: any): BunSubprocess;
  export function spawnSync(cmd: string | string[], options?: any): BunSyncSubprocess;
  export function which(name: string): string | null;
  export function resolveSync(specifier: string, parent: string): string;
  export const version: string;
  export const main: string;
  export const argv: string[];

  export interface BunFile {
    text(): Promise<string>;
    json(): Promise<any>;
    arrayBuffer(): Promise<ArrayBuffer>;
    exists(): boolean;
    delete(): Promise<void>;
    size: number;
    type: string;
    name: string;
    writer(): any;
    stream(): ReadableStream;
    slice(start?: number, end?: number): BunFile;
  }

  export interface BunSubprocess {
    stdin: any;
    stdout: any;
    stderr: any;
    pid: number;
    exitCode: number | null;
    exited: Promise<number>;
    signalCode: string | null;
    killed: boolean;
    kill(signal?: number): void;
    ref(): void;
    unref(): void;
  }

  export interface BunSyncSubprocess {
    stdout: Buffer;
    stderr: Buffer;
    exitCode: number;
    success: boolean;
  }

  export class CryptoHasher {
    constructor(algorithm: string);
    update(data: string | Buffer): CryptoHasher;
    digest(encoding?: "hex" | "base64"): string;
  }

  export class Glob {
    constructor(pattern: string);
    scan(options?: any): AsyncIterableIterator<string>;
    scanSync(options?: any): IterableIterator<string>;
    match(str: string): boolean;
  }

  export const Transpiler: any;
  export const TOML: { parse(text: string): any };
  export function serve(options: any): any;
  export function peek(promise: Promise<any>): any;
  export function gc(force?: boolean): void;
}

// ---- Module "bun:test" ----
declare module "bun:test" {
  export function describe(name: string, fn: () => void): void;
  export namespace describe {
    function skip(name: string, fn: () => void): void;
    function only(name: string, fn: () => void): void;
    function todo(name: string, fn?: () => void): void;
    function each<T>(table: T[]): (name: string, fn: (arg: T) => void | Promise<void>) => void;
  }

  export function it(name: string, fn: () => void | Promise<void>): void;
  export namespace it {
    function skip(name: string, fn: () => void | Promise<void>): void;
    function only(name: string, fn: () => void | Promise<void>): void;
    function todo(name: string, fn?: () => void | Promise<void>): void;
    function each<T>(table: T[]): (name: string, fn: (arg: T) => void | Promise<void>) => void;
  }

  export const test: typeof it;

  export function expect(value: any): any;
  export namespace expect {
    function any(constructor: any): any;
    function anything(): any;
    function arrayContaining(expected: any[]): any;
    function objectContaining(expected: Record<string, any>): any;
    function stringContaining(expected: string): any;
    function stringMatching(expected: RegExp | string): any;
  }

  export function beforeAll(fn: () => void | Promise<void>): void;
  export function afterAll(fn: () => void | Promise<void>): void;
  export function beforeEach(fn: () => void | Promise<void>): void;
  export function afterEach(fn: () => void | Promise<void>): void;
  export function mock(fn?: (...args: any[]) => any): any;
  export function spyOn(object: any, method: string): any;
  export function jest_fn(fn?: (...args: any[]) => any): any;
  export function setSystemTime(time: Date | number): void;
}

// ---- Module "bun:sqlite" ----
declare module "bun:sqlite" {
  export class Database {
    constructor(filename?: string, options?: any);
    query(sql: string): Statement;
    exec(sql: string): void;
    prepare(sql: string): Statement;
    close(): void;
    transaction<T>(fn: () => T): () => T;
    [key: string]: any;
  }

  export class Statement {
    run(...args: any[]): any;
    get(...args: any[]): any;
    all(...args: any[]): any[];
    values(...args: any[]): any[][];
    [key: string]: any;
  }

  export default Database;
}

// ---- Global namespace Bun ----
declare namespace Bun {
  const env: Record<string, string | undefined>;
  function hash(data: string | Buffer, algorithm?: string): string;
  namespace hash {
    function xxHash32(data: string | Buffer, seed?: number): number;
    function xxHash64(data: string | Buffer, seed?: bigint): bigint;
    function wyhash(data: string | Buffer, seed?: bigint): bigint;
  }
  function file(path: string): {
    text(): Promise<string>;
    json(): Promise<any>;
    arrayBuffer(): Promise<ArrayBuffer>;
    exists(): boolean;
    delete(): Promise<void>;
    size: number;
    type: string;
    name: string;
    writer(): any;
    stream(): ReadableStream;
    slice(start?: number, end?: number): any;
  };
  function write(path: string, data: string | Buffer | Uint8Array): Promise<number>;
  function sleep(ms: number): Promise<void>;
  function spawn(cmd: string | string[], options?: any): {
    stdin: any;
    stdout: any;
    stderr: any;
    pid: number;
    exitCode: number | null;
    exited: Promise<number>;
    signalCode: string | null;
    killed: boolean;
    kill(signal?: number): void;
    ref(): void;
    unref(): void;
  };
  function spawnSync(cmd: string | string[], options?: any): {
    stdout: Buffer;
    stderr: Buffer;
    exitCode: number;
    success: boolean;
  };
  function which(name: string): string | null;
  function resolveSync(specifier: string, parent: string): string;
  const version: string;
  const main: string;
  const argv: string[];

  class CryptoHasher {
    constructor(algorithm: string);
    update(data: string | Buffer): CryptoHasher;
    digest(encoding?: "hex" | "base64"): string;
  }

  class Glob {
    constructor(pattern: string);
    scan(options?: any): AsyncIterableIterator<string>;
    scanSync(options?: any): IterableIterator<string>;
    match(str: string): boolean;
  }

  const Transpiler: any;
  const TOML: { parse(text: string): any };
  function serve(options: any): any;
  function peek(promise: Promise<any>): any;
  function gc(force?: boolean): void;
}
