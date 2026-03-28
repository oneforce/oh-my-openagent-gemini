/**
 * @opencode-ai/sdk compatibility shim for Gemini CLI Extension.
 * 
 * Uses `any` for deep sub-objects to be compatible with the original SDK's
 * complex type hierarchy without cascading errors.
 * 
 * Mapped via tsconfig.json paths: "@opencode-ai/sdk" → "./src/shims/opencode-sdk"
 */

// ---- Message types ----
export interface TextPart {
  type: "text";
  text: string;
}

export interface ToolUsePart {
  type: "tool_use";
  id: string;
  name: string;
  input: Record<string, any>;
}

export interface ToolResultPart {
  type: "tool_result";
  tool_use_id: string;
  content: string | any[];
  is_error?: boolean;
}

export interface ThinkingPart {
  type: "thinking";
  thinking: string;
}

export type Part = TextPart | ToolUsePart | ToolResultPart | ThinkingPart | { type: string; [key: string]: any };

export interface Message {
  role: "user" | "assistant";
  content: string | Part[];
  [key: string]: any;
}

export interface AssistantMessage extends Message {
  role: "assistant";
}

export interface UserMessage extends Message {
  role: "user";
}

// ---- Agent types ----
export interface AgentConfig {
  name?: string;
  model?: string;
  system?: string;
  tools?: string[];
  maxTokens?: number;
  [key: string]: any;
}

// ---- Session types ----
export interface Todo {
  id: string;
  content: string;
  status: "pending" | "in_progress" | "done";
  [key: string]: any;
}

export interface Session {
  id: string;
  title?: string;
  messages: Message[];
  parentID?: string;
  agent?: string;
  todos?: Todo[];
  [key: string]: any;
}

// ---- Client types ----
export interface OpencodeClient {
  session: {
    list: (...args: any[]) => Promise<Session[]>;
    get: (...args: any[]) => Promise<Session>;
    create: (...args: any[]) => Promise<Session>;
    promptAsync: (...args: any[]) => Promise<any>;
    todo: ((...args: any[]) => Promise<Todo[]>) & {
      list: (...args: any[]) => Promise<Todo[]>;
      [key: string]: any;
    };
    status: (...args: any[]) => Promise<any>;
    abort: (...args: any[]) => Promise<any>;
    subscribe: (...args: any[]) => any;
    [key: string]: any;
  };
  message: {
    send: (...args: any[]) => Promise<void>;
    cancel: (...args: any[]) => Promise<any>;
    [key: string]: any;
  };
  agent: {
    list: () => Promise<AgentConfig[]>;
    [key: string]: any;
  };
  todo: {
    list: (sessionId: string) => Promise<Todo[]>;
    [key: string]: any;
  };
  event: (...args: any[]) => Promise<any>;
  [key: string]: any;
}

/**
 * Create an OpenCode client connected to the server.
 * In Gemini CLI Extension context, this returns a stub client.
 */
export function createOpencodeClient(_options?: Record<string, any>): OpencodeClient {
  const stub = (..._args: any[]) => Promise.reject(
    new Error("[OmO shim] Not available in Gemini CLI Extension mode")
  );

  return {
    session: {
      list: stub as any,
      get: stub as any,
      create: stub as any,
      promptAsync: stub as any,
      todo: Object.assign((..._: any[]) => stub(), { list: stub as any }),
      status: stub as any,
      abort: stub as any,
      subscribe: stub as any,
    },
    message: {
      send: stub as any,
      cancel: stub as any,
    },
    agent: { list: stub as any },
    todo: { list: stub as any },
    event: stub as any,
  };
}

/**
 * Create an OpenCode server instance.
 * In Gemini CLI Extension context, this is a no-op stub.
 */
export function createOpencode(_options?: Record<string, any>): Record<string, any> {
  throw new Error("[OmO shim] createOpencode() is not available in Gemini CLI Extension mode");
}

// ---- Re-exports ----
export type { AgentConfig as AgentDefinition };
