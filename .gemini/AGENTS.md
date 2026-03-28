# Gemini CLI 扩展层 - Agent 规则

本文件定义了在 `Gemini CLI` 或其子集运行该扩展时的本地环境及代理特化规则。

## 上下文感知 (Context Awareness)
- **Extension Hooks**: Agent 在 Gemini CLI 中不仅受到会话显式指令的影响，还将受制于 `hooks.json` 配置的声明周期方法。
  - `SessionStart`: 首位初始化时获取工作区元信息。
  - `BeforeAgent` / `BeforeTool`: 关键词拦截、触发模式状态切换。
  - `AfterAgent` / `AfterTool`: 上下文守卫检查，日志存档记录。

## 能力边界限制
1. **MCP (Model Context Protocol) 优先级**
   - 必须尽可能使用环境中注册的 `mcp_server` 工具，例如：`ast_grep_search`, `lsp_goto_definition`, 等进行精准调用，而非直接采用基础的 CLI 工具 (如 `cat`, `grep`, `find`)。
2. **避免重复基建**
   - 验证和审查行为应最大限度地复用插件提供的标准化后置动作。

## 模型路由策略 (Model Routing)
Gemini 命令行调用支持智能级别拆分原则，请通过参数选用恰当的子模型：
- **`haiku` (Claude 3 Haiku / Gemini Flash):** 用于快速查询词法、元数据读取、基于大批量的 Librarian 初筛和探索性搜索。
- **`sonnet` (Claude 3.5 Sonnet / Gemini Pro):** 大量日常代码编辑、业务实现、单文件或轻量跨文件级别的修改重构（也是 Hephaestus 的主力引擎）。
- **`opus` (Claude 3 Opus / Gemini Ultra):** 深层次的代码架构解藕、超大上下文梳理、重大的全量代码评审、以及关键策略的 Oracle 设计。
