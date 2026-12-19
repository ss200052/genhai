/** The package names the plugin manager protects, hides, orders, or marks experimental. */

/**
 * Plugin packages the plugin manager refuses to disable or remove, because management itself needs them; a bundle that
 * contains one is read-only as well. Removing a name drops only this `management-required` refusal; the manager's own
 * entry, installation-carried bundles, and unaddressable rows stay protected by their own rules.
 */
export const PROTECTED_PLUGINS: ReadonlySet<string> = new Set([
  '@ss200052/genhai-plugin-manager', '@ss200052/cordis-plugin-loader',
  '@ss200052/cordis-plugin-include', '@ss200052/genhai-api-gateway',
  '@ss200052/genhai-host-webserver', '@ss200052/genhai-client-modules',
  '@ss200052/genhai-client-ui-plugin-manager',
  '@ss200052/genhai-host-plugin-inventory', '@ss200052/genhai-typert-registry',
  '@ss200052/genhai-api-remotes', '@ss200052/genhai-api-remote-access',
  '@ss200052/cordis-plugin-timer', '@ss200052/genhai-client-connection',
  '@ss200052/genhai-host-frontend-static', '@ss200052/genhai-tools',
  '@ss200052/genhai-hmr',
])

/**
 * Built-in profile bundles, the standalone worktree tool, and the execution host option,
 * which have no plugin manager page, also while enabled. Their Host availability and activation stay intact, so a deployment's
 * configuration still enables them.
 */
export const HIDDEN_BUNDLES: ReadonlySet<string> = new Set([
  '@ss200052/genhai-base',
  '@ss200052/genhai-web-app',
  '@ss200052/genhai-desktop-host',
  '@ss200052/genhai-headless',
  '@ss200052/genhai-sdk-app',
  '@ss200052/genhai-sdk-preset',
  '@ss200052/genhai-acp-app',
  '@ss200052/genhai-sdk-minimal',
  '@ss200052/genhai-cua-mcp',
  '@ss200052/genhai-experimental-tool-worktree',
  '@ss200052/genhai-client-ui-exec-host',
])

/** Bundles whose plugin manager cards and details require the Desktop renderer. */
export const DESKTOP_ONLY_BUNDLES: ReadonlySet<string> = new Set([
  '@ss200052/genhai-office-frame-forwarding-bundle',
])

/**
 * The optional bundles the plugin manager's main and More lists rank first, in this order. {@link MORE_BUNDLES}, not
 * this list, decides whether a bundle appears on the main list.
 */
export const EXTENSION_BUNDLES: readonly string[] = [
  '@ss200052/genhai-experimental-voice-input-bundle',
  '@ss200052/genhai-read-aloud-bundle',
  '@ss200052/genhai-experimental-plugin-market-bundle',
  '@ss200052/genhai-experimental-auto-review',
]

/**
 * The optional bundles the plugin manager's main list leaves out until the profile enables them; its More list,
 * which includes every eligible bundle, ranks them last in this order.
 */
export const MORE_BUNDLES: readonly string[] = [
  '@ss200052/genhai-experimental-inspector-profile',
  '@ss200052/genhai-timeline',
  '@ss200052/genhai-experimental-terminal-bundle',
  '@ss200052/genhai-experimental-cot-translation-bundle',
  '@ss200052/genhai-experimental-session-search',
  '@ss200052/genhai-experimental-session-titles-bundle',
  '@ss200052/genhai-experimental-badge-skill-bundle',
  '@ss200052/genhai-office-frame-forwarding-bundle',
  '@ss200052/genhai-session-auto-resume',
  '@ss200052/genhai-subagent-codex',
  '@ss200052/genhai-subagent-claude-code',
]

/** Official bundles the plugin manager marks with the Experimental badge. */
export const EXPERIMENTAL_BUNDLES: ReadonlySet<string> = new Set([
  '@ss200052/genhai-timeline',
  '@ss200052/genhai-experimental-terminal-bundle',
  '@ss200052/genhai-experimental-voice-input-bundle',
  '@ss200052/genhai-read-aloud-bundle',
  '@ss200052/genhai-experimental-auto-review',
  '@ss200052/genhai-experimental-inspector-profile',
  '@ss200052/genhai-experimental-forge-bundle',
  '@ss200052/genhai-experimental-tool-worktree',
  '@ss200052/genhai-experimental-cot-translation-bundle',
  '@ss200052/genhai-experimental-session-search',
  '@ss200052/genhai-experimental-session-titles-bundle',
  '@ss200052/genhai-experimental-badge-skill-bundle',
  '@ss200052/genhai-experimental-plugin-market-bundle',
  '@ss200052/genhai-experimental-liveshare',
  '@ss200052/genhai-session-auto-resume',
  '@ss200052/genhai-client-ui-connectors',
  '@ss200052/genhai-client-ui-exec-host',
  '@ss200052/genhai-office-frame-forwarding-bundle',
])
