/**
 * @opencode-ai/plugin compatibility shim for Gemini CLI Extension.
 * 
 * Provides the same type signatures that the original OpenCode Plugin SDK exports,
 * allowing all existing source files to compile without modification.
 * 
 * Mapped via tsconfig.json paths: "@opencode-ai/plugin" → "./src/shims/opencode-plugin"
 */

// ---- TUI types ----
export interface ToastOptions {
  body: {
    title: string;
    message: string;
    variant?: "success" | "warning" | "error" | "info";
    duration?: number;
  };
}

export interface TuiClient {
  showToast(options: ToastOptions): Promise<void>;
  showNotification?(options: ToastOptions): Promise<void>;
}

// ---- Client types ----
// Uses `any` for deep sub-objects to avoid cascading unknown-type errors
// from the original SDK's complex nested type hierarchy.
export interface PluginClient {
  tui: TuiClient;
  session: {
    list: (...args: any[]) => Promise<any>;
    get: (...args: any[]) => Promise<any>;
    create: (...args: any[]) => Promise<any>;
    promptAsync: (...args: any[]) => Promise<any>;
    todo: ((...args: any[]) => Promise<any>) & {
      list: (...args: any[]) => Promise<any>;
      [key: string]: any;
    };
    status: (...args: any[]) => Promise<any>;
    abort: (...args: any[]) => Promise<any>;
    subscribe: (...args: any[]) => any;
    [key: string]: any;
  };
  message: {
    send: (...args: any[]) => Promise<any>;
    cancel: (...args: any[]) => Promise<any>;
    [key: string]: any;
  };
  agent: {
    list: (...args: any[]) => Promise<any>;
    [key: string]: any;
  };
  todo: {
    list: (...args: any[]) => Promise<any>;
    [key: string]: any;
  };
  event: (...args: any[]) => Promise<any>;
  [key: string]: any;
}

// ---- PluginInput (ctx) ----
export interface PluginInput {
  directory: string;
  client: PluginClient;
  [key: string]: any;
}

// ---- Schema types ----
interface SchemaChain {
  describe(desc: string): SchemaChain;
  optional(): SchemaChain;
  default(val: any): SchemaChain;
  min(val: number): SchemaChain;
  max(val: number): SchemaChain;
}

interface SchemaBuilder {
  string(): SchemaChain;
  number(): SchemaChain;
  boolean(): SchemaChain;
  array(item?: SchemaChain): SchemaChain;
  object(shape?: Record<string, SchemaChain>): SchemaChain;
  enum(values: string[]): SchemaChain;
  union(schemas: SchemaChain[]): SchemaChain;
  optional(): SchemaChain;
  literal(value: any): SchemaChain;
  toJSONSchema(schema: any): Record<string, unknown>;
}

// ---- Tool types ----
export interface ToolParameter {
  type: string;
  description?: string;
  enum?: string[];
  items?: ToolParameter;
  properties?: Record<string, ToolParameter>;
  required?: string[];
  default?: any;
}

export interface ToolDefinition {
  description: string;
  parameters?: Record<string, ToolParameter>;
  args?: Record<string, any> & { [key: string]: { _zod?: any; [k: string]: any } };
  execute: (input: Record<string, any>, ctx: any) => Promise<any>;
  [key: string]: any;
}

// ---- tool() factory ----
interface ToolOptions {
  description: string;
  args?: Record<string, any>;
  execute: (args: any, context: any) => Promise<any>;
}

function toolFactory(options: ToolOptions): ToolDefinition {
  return {
    description: options.description,
    args: options.args,
    execute: options.execute,
  } as ToolDefinition;
}

const schemaBuilder: SchemaBuilder = {
  string: () => createChain(),
  number: () => createChain(),
  boolean: () => createChain(),
  array: (_item?: SchemaChain) => createChain(),
  object: (_shape?: Record<string, SchemaChain>) => createChain(),
  enum: (_values: string[]) => createChain(),
  union: (_schemas: SchemaChain[]) => createChain(),
  optional: () => createChain(),
  literal: (_value: any) => createChain(),
  toJSONSchema: (_schema: any) => ({}),
};

function createChain(): SchemaChain {
  const chain: SchemaChain = {
    describe: (_desc: string) => chain,
    optional: () => chain,
    default: (_val: any) => chain,
    min: (_val: number) => chain,
    max: (_val: number) => chain,
  };
  return chain;
}

export const tool: typeof toolFactory & { schema: SchemaBuilder } = Object.assign(toolFactory, {
  schema: schemaBuilder,
});

// ---- Plugin type ----
export type Plugin = (ctx: PluginInput) => Promise<PluginInstance>;

export interface PluginInstance {
  name: string;
  tool?: Record<string, ToolDefinition>;
  "chat.params"?: (input: any, output: any) => Promise<void>;
  "chat.headers"?: (input: any, output: any) => Promise<void>;
  "chat.message"?: (input: any, output: any) => Promise<void>;
  "experimental.chat.messages.transform"?: (input: any, output: any) => Promise<void>;
  "experimental.chat.system.transform"?: (input: any, output: any) => Promise<void>;
  "experimental.session.compacting"?: (input: any, output: any) => Promise<void>;
  config?: (input: any, output: any) => Promise<any>;
  event?: (input: any) => Promise<void>;
  "tool.execute.before"?: (input: any, output: any) => Promise<void>;
  "tool.execute.after"?: (input: any, output: any) => Promise<void>;
  [key: string]: any;
}

// ---- Hooks type ----
export interface Hooks {
  "tool.execute.before"?: (input: any, output: any) => Promise<void>;
  "tool.execute.after"?: (input: any, output: any) => Promise<void>;
  "chat.message"?: (input: any, output: any) => Promise<void>;
  "chat.params"?: (input: any, output: any) => Promise<void>;
  event?: (input: any) => Promise<void>;
  [key: string]: any;
}

// ---- Re-exports ----
export type { PluginInput as PluginContext };
