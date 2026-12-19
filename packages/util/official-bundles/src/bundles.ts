/** The bundle package names the genhai installation selects, offers, installs on demand, or retires. */

/** Installation-owned defaults used when a shipped profile is first opened. */
export interface ProfileTemplate {
  /** Ordered bundle layer list. */
  bundles: readonly string[]
}

/** The shipped profile templates auto-initialized on first use, by name. */
export const PROFILE_TEMPLATES = {
  acp: {
    bundles: ['@ss200052/genhai-base', '@ss200052/genhai-acp-app'],
  },
  web: {
    bundles: ['@ss200052/genhai-base', '@ss200052/genhai-web-app'],
  },
  headless: {
    bundles: ['@ss200052/genhai-base', '@ss200052/genhai-headless'],
  },
  sdk: {
    bundles: ['@ss200052/genhai-base', '@ss200052/genhai-sdk-app'],
  },
  'sdk-preset': {
    bundles: ['@ss200052/genhai-base', '@ss200052/genhai-sdk-app', '@ss200052/genhai-sdk-preset'],
  },
  'sdk-minimal': {
    bundles: ['@ss200052/genhai-sdk-minimal'],
  },
  'cua-mcp': {
    bundles: ['@ss200052/genhai-cua-mcp'],
  },
} as const satisfies Record<string, ProfileTemplate>

/**
 * Installation-owned bundle tuples that an earlier release wrote into a shipped profile; app-boot replaces an exact
 * match with the {@link PROFILE_TEMPLATES} entry of the same name and leaves every other list untouched.
 */
export const INSTALLATION_OWNED_PROFILE_TUPLES: Readonly<Record<string, readonly string[]>> = {
  headless: ['@ss200052/genhai-base', '@ss200052/genhai-web-app', '@ss200052/genhai-headless'],
}

/** Bundles an earlier release shipped and the installation no longer carries; app-boot removes them from profiles. */
export const RETIRED_BUNDLES: ReadonlySet<string> = new Set([
  // The Web composition mounts Schedule itself
  // ([upgrade guide](../../../../docs/upgrade-guide/v0.2.0-rc.2/schedule-bundle-retired/guide.md)).
  '@ss200052/genhai-experimental-schedule-bundle',
  '@ss200052/genhai-experimental-agent-team-profile',
  '@ss200052/genhai-experimental-ralph-bundle',
  // The Web composition mounts personalized recommendations itself
  // ([upgrade guide](../../../../docs/upgrade-guide/v0.2.2-rc.5/personalized-recommendations-bundle-retired/guide.md)).
  '@ss200052/genhai-personalized-recommendations',
  // The Web composition mounts the ss200052 chat import row itself; the package stays installed as its plugin
  // ([upgrade guide](../../../../docs/upgrade-guide/v0.2.3-alpha.4/deepseek-chat-import-bundle-retired/guide.md)).
  '@ss200052/genhai-deepseek-chat-import',
])

/** The bundle list a `genhai plugin` init uses for a name with no shipped template. */
export const DEFAULT_PROFILE_BUNDLES: readonly string[] = ['@ss200052/genhai-base']

/**
 * The bundles the genhai installation ships for a person to switch on: each a
 * runtime dependency of the installation that declares `genhai.bundle.patch`,
 * an `icon`, and `./locale/*.json` display metadata, selected by no shipped
 * template, and offered switched off by the plugin manager when listed
 * ([rationale](../../../../.agents/notes/archived/process/2026-09-15-shipped-optional-bundles.md),
 * [admission](../../../../.agents/notes/implemented/architecture/2026-09-21-experimental-capabilities-as-optional-bundles.md)).
 */
export const OPTIONAL_BUNDLES = [
  '@ss200052/genhai-timeline',
  '@ss200052/genhai-office-frame-forwarding-bundle',
  '@ss200052/genhai-experimental-session-search',
  '@ss200052/genhai-experimental-terminal-bundle',
  '@ss200052/genhai-experimental-badge-skill-bundle',
  '@ss200052/genhai-experimental-session-titles-bundle',
  '@ss200052/genhai-experimental-voice-input-bundle',
  '@ss200052/genhai-read-aloud-bundle',
  '@ss200052/genhai-experimental-cot-translation-bundle',
  '@ss200052/genhai-experimental-auto-review',
  '@ss200052/genhai-experimental-inspector-profile',
  '@ss200052/genhai-experimental-liveshare',
  '@ss200052/genhai-experimental-plugin-market-bundle',
  '@ss200052/genhai-experimental-tool-worktree',
  '@ss200052/genhai-experimental-forge-bundle',
  '@ss200052/genhai-session-auto-resume',
  '@ss200052/genhai-client-ui-connectors',
  '@ss200052/genhai-client-ui-exec-host',
] as const satisfies readonly string[]

/** Public GENHAI release members available through the ordinary on-demand bundle installer. */
export const ON_DEMAND_BUNDLES = [
  '@ss200052/genhai-subagent-claude-code',
  '@ss200052/genhai-subagent-codex',
] as const satisfies readonly string[]

/**
 * The official connector bundles: public GENHAI release members published at the GENHAI version and installed separately.
 * The installation does not ship them, and the plugin manager does not list one until a profile installs it.
 * `OFFICIAL_CONNECTOR_CATALOG` embeds their metadata in this order.
 */
export const CONNECTOR_BUNDLES = [
  '@ss200052/genhai-feishu',
  '@ss200052/genhai-wecom',
  '@ss200052/genhai-dingtalk',
  '@ss200052/genhai-tencent-meeting',
  '@ss200052/genhai-notion',
  '@ss200052/genhai-tencent-docs',
  '@ss200052/genhai-linear',
] as const satisfies readonly string[]
