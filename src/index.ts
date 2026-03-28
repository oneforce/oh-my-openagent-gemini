/**
 * Oh My OpenAgent - Gemini CLI Extension Entry Point
 * 
 * This replaces the original @opencode-ai/plugin entry point.
 * Instead of exporting a Plugin function, it exports a module that
 * can be used by the bridge scripts and MCP server.
 */

// Initialize Bun polyfills first (must be top-level import)
import "./shims/bun-polyfill"

import { initConfigContext } from "./cli/config-manager/config-context"
import type { HookName } from "./config"
import { createHooks } from "./create-hooks"
import { createManagers } from "./create-managers"
import { createTools } from "./create-tools"
import { createPluginInterface } from "./plugin-interface"
import { createPluginDispose, type PluginDispose } from "./plugin-dispose"
import { loadPluginConfig } from "./plugin-config"
import { createModelCacheState } from "./plugin-state"
import { createFirstMessageVariantGate } from "./shared/first-message-variant"
import { log } from "./shared"
import { startTmuxCheck } from "./tools"

import type { PluginInput } from "@opencode-ai/plugin"

let activePluginDispose: PluginDispose | null = null

/**
 * Initialize the OmO extension with a context object.
 * This is the Gemini CLI equivalent of the old Plugin entry point.
 */
export async function initializeOmo(ctx: PluginInput) {
  initConfigContext("gemini-cli", null)
  log("[OmO] Initializing for Gemini CLI Extension", {
    directory: ctx.directory,
  })

  startTmuxCheck()
  await activePluginDispose?.()

  const pluginConfig = loadPluginConfig(ctx.directory, ctx)
  const disabledHooks = new Set(pluginConfig.disabled_hooks ?? [])
  const isHookEnabled = (hookName: HookName): boolean => !disabledHooks.has(hookName)
  const safeHookEnabled = pluginConfig.experimental?.safe_hook_creation ?? true
  const firstMessageVariantGate = createFirstMessageVariantGate()

  const tmuxConfig = {
    enabled: pluginConfig.tmux?.enabled ?? false,
    layout: pluginConfig.tmux?.layout ?? "main-vertical" as const,
    main_pane_size: pluginConfig.tmux?.main_pane_size ?? 60,
    main_pane_min_width: pluginConfig.tmux?.main_pane_min_width ?? 120,
    agent_pane_min_width: pluginConfig.tmux?.agent_pane_min_width ?? 40,
  }

  const modelCacheState = createModelCacheState()

  const managers = createManagers({
    ctx,
    pluginConfig,
    tmuxConfig,
    modelCacheState,
    backgroundNotificationHookEnabled: isHookEnabled("background-notification"),
  })

  const toolsResult = await createTools({ ctx, pluginConfig, managers })

  const hooks = createHooks({
    ctx,
    pluginConfig,
    modelCacheState,
    backgroundManager: managers.backgroundManager,
    isHookEnabled,
    safeHookEnabled,
    mergedSkills: toolsResult.mergedSkills,
    availableSkills: toolsResult.availableSkills,
  })

  const dispose = createPluginDispose({
    backgroundManager: managers.backgroundManager,
    skillMcpManager: managers.skillMcpManager,
    disposeHooks: hooks.disposeHooks,
  })

  const pluginInterface = createPluginInterface({
    ctx,
    pluginConfig,
    firstMessageVariantGate,
    managers,
    hooks,
    tools: toolsResult.filteredTools,
  })

  activePluginDispose = dispose

  return {
    name: "oh-my-openagent",
    ...pluginInterface,
    dispose,
    hooks,
    managers,
    tools: toolsResult,
    config: pluginConfig,
  }
}

/**
 * Get the current extension version.
 */
export function getVersion(): string {
  return "3.11.0"
}

// Re-export types for consumers
export type {
  OhMyOpenCodeConfig,
  AgentName,
  AgentOverrideConfig,
  AgentOverrides,
  McpName,
  HookName,
  BuiltinCommandName,
} from "./config"

export type { ConfigLoadError } from "./shared/config-errors"
