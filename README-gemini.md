# Oh My OpenAgent — Gemini CLI Extension

> **Branch:** `gemini-cli` · **Version:** 3.11.0

将 [oh-my-openagent](https://github.com/code-yeongyu/oh-my-openagent)（原 Bun + OpenCode 插件架构）迁移为 **Gemini Code CLI Extension**，在 Node.js 环境下运行。

---

## 目录

- [迁移概述](#迁移概述)
- [架构变化](#架构变化)
- [快速开始](#快速开始)
- [项目结构](#项目结构)
- [构建指南](#构建指南)
- [Hook 系统](#hook-系统)
- [MCP 工具集](#mcp-工具集)
- [Agent 体系](#agent-体系)
- [技术细节](#技术细节)
- [已知限制](#已知限制)

---

## 迁移概述

### 从 Bun Plugin → Gemini CLI Extension

| 维度 | 原始 (OpenCode/Bun) | 迁移后 (Gemini CLI) |
|------|---------------------|---------------------|
| **运行时** | Bun | Node.js ≥ 20 |
| **插件规范** | `opencode-plugin` | `gemini-extension.json` |
| **工具注册** | Plugin SDK | MCP Server (stdio) |
| **生命周期钩子** | Plugin Events | `hooks/hooks.json` |
| **系统提示注入** | `OPENCODE.md` | `GEMINI.md` |
| **打包工具** | Bun bundler | esbuild |
| **类型检查** | `bun build --check` | `tsc --noEmit` |

### 迁移统计

- TypeScript 编译错误：**369 → 0**
- 新建 Shim 文件：**4 个**（`bun.d.ts`, `bun-polyfill.ts`, `opencode-sdk`, `opencode-plugin`）
- Hook 脚本：**9 个**
- 构建产物：`bridge/cli.cjs` (1.6MB) + `bridge/mcp-server.cjs` (488.7KB)

---

## 架构变化

```
oh-my-openagent/
├── gemini-extension.json    ← 扩展清单（入口）
├── GEMINI.md                ← 系统提示注入
├── .mcp.json                ← MCP Server 配置
├── hooks/
│   └── hooks.json           ← 生命周期钩子定义
├── scripts/                 ← Hook 实现脚本
│   ├── run.cjs              ← 通用 ESM 加载器
│   ├── keyword-detector.mjs ← 关键词触发检测
│   ├── skill-injector.mjs   ← Skill 注入
│   ├── session-start.mjs    ← 会话初始化
│   ├── session-end.mjs      ← 会话清理
│   ├── pre-tool-enforcer.mjs← 工具调用前置检查
│   ├── post-tool-verifier.mjs← 工具调用后置验证
│   ├── pre-compact.mjs      ← 上下文压缩前处理
│   ├── context-guard-stop.mjs← 上下文守卫
│   └── persistent-mode.cjs  ← 持久模式管理
├── bridge/                  ← esbuild 打包产物
│   ├── cli.cjs              ← CLI 核心逻辑包
│   └── mcp-server.cjs       ← MCP Server 包
├── src/
│   ├── shims/               ← Bun → Node.js 桥接层
│   │   ├── bun.d.ts         ← Bun 运行时类型声明
│   │   ├── bun-polyfill.ts  ← Bun API 运行时 polyfill
│   │   ├── opencode-sdk/    ← @opencode-ai/sdk 垫片
│   │   └── opencode-plugin/ ← @opencode-ai/plugin 垫片
│   ├── mcp/                 ← MCP Server 入口
│   ├── tools/               ← 工具实现
│   ├── agents/              ← Agent 定义
│   ├── hooks/               ← Hook 业务逻辑
│   └── ...
└── skills/                  ← Skill 定义文件
```

---

## 快速开始

### 前提条件

- **Node.js** ≥ 20
- **Gemini CLI** 已安装

### 安装为 Gemini CLI Extension

#### 方式一：本地开发安装

```bash
# 1. 克隆仓库并切换到 gemini-cli 分支
git clone https://github.com/code-yeongyu/oh-my-openagent.git
cd oh-my-openagent
git checkout gemini-cli

# 2. 安装依赖
npm install

# 3. 构建
npm run build

# 4. 将扩展链接到 Gemini CLI
# 在 ~/.gemini/extensions/ 或你的 Gemini CLI 配置目录中添加：
ln -s "$(pwd)" ~/.gemini/extensions/oh-my-openagent
```

#### 方式二：直接引用

在你的 Gemini CLI 配置中添加扩展路径：

```json
{
  "extensions": [
    "/path/to/oh-my-openagent"
  ]
}
```

### 验证安装

启动 Gemini CLI 后，你应该看到：
- `GEMINI.md` 中的系统提示被自动注入
- MCP 工具 `omog-tools` 已注册
- Hook 脚本在相应事件时执行

---

## 构建指南

```bash
# 完整构建（类型检查 + bridge + mcp-server）
npm run build

# 仅类型检查
npm run typecheck

# 仅打包 CLI bridge
npm run build:bridge

# 仅打包 MCP Server
npm run build:mcp-server
```

### 构建产物

| 文件 | 描述 | 大小 |
|------|------|------|
| `bridge/cli.cjs` | CLI 核心逻辑 (CommonJS) | ~1.6MB |
| `bridge/mcp-server.cjs` | MCP Server (CommonJS) | ~488KB |
| `dist/` | TypeScript 编译输出 | — |

---

## Hook 系统

通过 `hooks/hooks.json` 注册，Gemini CLI 在对应生命周期阶段自动调用：

| Hook 事件 | 脚本 | 功能 |
|-----------|------|------|
| `SessionStart` | `session-start.mjs` | 初始化会话状态、加载配置 |
| `BeforeAgent` | `keyword-detector.mjs` | 检测关键词触发模式切换（ultrawork, ralph 等） |
| `BeforeAgent` | `skill-injector.mjs` | 注入匹配的 Skill 上下文 |
| `BeforeTool` | `pre-tool-enforcer.mjs` | 工具调用前的参数校验和强制规则 |
| `AfterTool` | `post-tool-verifier.mjs` | 工具调用后的结果验证 |
| `AfterAgent` | `context-guard-stop.mjs` | 上下文窗口守卫 |
| `AfterAgent` | `persistent-mode.cjs` | 持久执行模式管理 |
| `PreCompress` | `pre-compact.mjs` | 上下文压缩前的状态保存 |
| `SessionEnd` | `session-end.mjs` | 会话结束清理和日志记录 |

---

## MCP 工具集

通过 `bridge/mcp-server.cjs` 以 MCP stdio 协议暴露：

### LSP 工具
- `lsp_hover` — 获取符号悬停信息
- `lsp_goto_definition` — 跳转到定义
- `lsp_find_references` — 查找所有引用
- `lsp_diagnostics` — 获取文件诊断信息
- `lsp_rename` — 符号重命名

### AST 工具
- `ast_grep_search` — AST 模式搜索
- `ast_grep_replace` — AST 模式替换

### 后台任务
- `background_task` — 启动后台 Agent
- `background_output` — 获取后台任务输出
- `background_cancel` — 取消后台任务

### 会话管理
- `session_list` — 列出会话
- `session_read` — 读取会话内容
- `session_search` — 搜索会话

### 其他
- `python_repl` — Python REPL 执行

---

## Agent 体系

OmO 提供多个专业化 Agent，通过子代理委托协调：

| Agent | 角色 | 说明 |
|-------|------|------|
| **Sisyphus** | 主编排器 | 规划、委托、监督全流程 |
| **Hephaestus** | 自主深度工作者 | 端到端执行复杂任务 |
| **Oracle** | 架构/调试专家 | 复杂设计决策和故障分析 |
| **Prometheus** | 战略规划师 | 访谈模式，构建详细计划 |
| **Atlas** | 调试大师 | 系统化根因分析 |
| **Librarian** | 文档搜索器 | 外部文档和参考资料搜索 |
| **Explore** | 代码搜索器 | 快速内部代码 grep |
| **Momus** | 代码评审员 | 深度质量分析 |
| **Metis** | 计划顾问 | 审查和完善 Prometheus 计划 |
| **Multimodal Looker** | 视觉分析 | UI 截图和图像分析 |

### 关键词触发

在对话中使用以下关键词自动激活对应模式：

```
"ultrawork" / "ulw"  → 全力模式（启动所有 Agent）
"ralph"              → 自我循环（直到 100% 完成）
"autopilot"          → 自动驾驶模式
"/start-work"        → Prometheus 战略规划
"/init-deep"         → 生成层级 AGENTS.md
```

---

## 技术细节

### Shim 层设计

由于原项目深度依赖 Bun 运行时和 OpenCode 的 Plugin/SDK API，迁移采用 **Shim 层** 策略在不修改核心业务逻辑的前提下完成适配：

#### `src/shims/bun.d.ts`
声明 Bun 全局类型（`Bun.write`, `Bun.spawn`, `Bun.serve`, `Bun.hash`, `Bun.file`, `Bun.sleep` 等），确保 TypeScript 编译通过。

#### `src/shims/bun-polyfill.ts`
在 Node.js 运行时提供 Bun API 的实际实现：
- `Bun.write()` → `fs.writeFileSync()`
- `Bun.spawn()` → `child_process.spawn()`
- `Bun.file()` → `fs` 操作封装
- `Bun.sleep()` → `setTimeout` Promise 封装
- `Bun.hash.xxHash32()` → 简单哈希实现

#### `src/shims/opencode-sdk/index.ts`
模拟 `@opencode-ai/sdk` 的客户端接口，包括 `createOpencodeClient` 和 `createOpencode`。返回 Proxy 对象，所有方法调用返回空 Promise。

#### `src/shims/opencode-plugin/index.ts`
模拟 `@opencode-ai/plugin` 的插件注册 API，包括 `definePlugin`、`PluginClient`、`SchemaBuilder` 等。

### 类型断言策略

迁移中使用了约 40 处 `as any` 类型断言来解决：
1. **联合类型缩窄失败** — TypeScript 无法在 `!ok` 分支中自动缩窄到 error 类型
2. **PluginClient ↔ 内部客户端类型不匹配** — Shim 的通用 Proxy 无法满足具体接口
3. **Bun 子进程类型不兼容** — `BunSubprocess.kill(signal: number)` vs `SpawnedProcess.kill(signal: Signals)`

> 这些断言是临时性的，后续会逐步替换为正确的类型定义。

---

## 已知限制

1. **部分测试需要人工干预** — 已通过批量 codemod 自动迁移了绝大部分 `bun:test` 到 `vitest`，但在某些特定 Node/Bun mock 环境差异下仍有少量测试无法对齐，需要人工解决。
2. **Bun API Polyfill 不完整** — `bun-polyfill.ts` 仅实现了编译通过所需的最小 API 集。
3. **SDK Shim 为空壳** — `opencode-sdk` 和 `opencode-plugin` 的 shim 返回空 Promise，实际功能需要接入 Gemini CLI 的对应 API。
4. **遗留类型断言** — 逐步消除了核心 Hook 中的 `as any`，但单元测试中仍有不少历史遗留的类型强制转换。
5. **完整集成未验证** — 构建出的包已验证可成功通过 Node 解释器运行并提供基础 CLI 服务，但尚未与 Gemini CLI Extension 环境的底层 API 全面联调。

---

## 开发路线图

- [x] 构建基础设施搭建
- [x] Shim 层实现
- [x] TypeScript 编译通过（0 error）
- [x] esbuild 打包成功
- [x] Hook 脚本实现
- [x] `bun:test` → `vitest` 测试迁移 (AST 层级转化已完成)
- [x] Node.js 原生运行时验证 (bridge & mcp-server)
- [x] 逐步替换核心逻辑的 `as any` 类型断言
- [ ] 发布到 npm / Gemini Extension Registry

---

## 许可证

[SUL-1.0](LICENSE.md)
