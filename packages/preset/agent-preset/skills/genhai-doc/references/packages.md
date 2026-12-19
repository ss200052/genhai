# Loadable Harness plugin packages

This file is GENERATED from workspace manifests (`scripts/gen-plugin-packages.ts`) and verified fresh by `pnpm run verify-plugin-packages` (part of `doc-sync`); do not edit it by hand.

Every package below exports a Cordis plugin that a bundle patch can name in a Loader row. `Config` marks packages whose row accepts a `config` mapping; read the mounted schema from `Config.listConfigs` through `cordis_inspect` (filter by `name`, then query the `entry` id) when available, otherwise from the package README. Packages under `experimental` are pre-stable.

## account

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-deepseek-account` | yes | Sign in to ss200052 and manage account credentials and notifications |
| `@ss200052/genhai-deepseek-auth` | no | ss200052 request authentication (ctx.deepseekAuth): choose between the API key and the account sign-in for one ss200052 API request and release its headers |
| `@ss200052/genhai-deepseek-chat-import` | yes | Import ss200052 chat exports as stored Sessions in a chosen Workspace |

## acp

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-acp` | yes | Automation-only Agent Client Protocol server for driving genhai agents over JSON-RPC stdio |

## api

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-api-gateway` | yes | Typert Remote Host dispatcher and Client API endpoint |
| `@ss200052/genhai-api-job-controller` | yes | Job Remote observation stream and the reference-counted client job-output service |
| `@ss200052/genhai-api-remote-access` | no | Method-level Remote access control for non-owner Peers and the per-Peer access snapshot |
| `@ss200052/genhai-api-remotes` | no | Remote BFF assembly for application-selected Host capabilities |
| `@ss200052/genhai-api-session-controller` | yes | Session Remote commands, cold reads, and live control transport |
| `@ss200052/genhai-api-settings-controller` | yes | Remote owner for the configuration surfaces over the settings-domain seams |
| `@ss200052/genhai-api-terminal-controller` | yes | Session-owned interactive terminals with shell discovery, screen recovery and typed Remote control |
| `@ss200052/genhai-api-workspace-controller` | yes | Workspace Remote commands and reconnect-safe state transport |
| `@ss200052/genhai-api-workspace-files` | yes | Workspace file service and Client resource provider: bounded reads, directory listing, and live metadata over the workspaceFiles Remote namespace, plus verified native desktop opening over desktopFiles |

## attachment

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-attachment-local` | yes | Private content-addressed GENHAI_HOME attachment storage |

## boot

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-config-editor` | no | Persist plugin configuration through profile patches and Loader reconciliation |
| `@ss200052/genhai-hmr` | yes | Coordinated module and profile configuration hot reload |
| `@ss200052/genhai-plugin-manager` | yes | Current-profile plugin and bundle management shared by genhai CLI, Web and agent tools |
| `@ss200052/genhai-plugin-market` | yes | Configured plugin market indexes for the Web Discover page and the plugin_market agent tool |
| `@ss200052/genhai-remote-config` | yes | Periodic remote configuration retrieval with persistent validated snapshots |

## browser-use

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-browser-use` | no | Exclusive named browser-use provider registration |

## bundle

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-acp-app` | no | The genhai ACP profile bundle: automation-only JSON-RPC stdio and process lifecycle over genhai-base |
| `@ss200052/genhai-headless` | yes | The genhai one-shot bundle: a direct core Agent/Session runner over genhai-base with no Host, HTTP, or browser layer |
| `@ss200052/genhai-sdk-app` | yes | The genhai SDK profile bundle: stdio JSON-RPC serving and process lifecycle over genhai-base |
| `@ss200052/genhai-web-app` | yes | The genhai browser-surface bundle: the web patch layer over genhai-base plus the runtime glue plugin (frontend dist serving, bash runtime variables, URL line) |

## client

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-client-config` | no | Types of browser-synced plugin configuration |
| `@ss200052/genhai-client-connection` | yes | Authenticated RPC transport and generation lifecycle |
| `@ss200052/genhai-client-file-upload` | no | Agent-scoped browser file upload, streaming intake, and staged receipt service |
| `@ss200052/genhai-client-hmr` | yes | Web client graph and rebuilt-bundle delivery over an authenticated Remote stream |
| `@ss200052/genhai-client-locale` | no | Locale plugin: Host-backed preference, extensible language catalog, browser fallback, and typed built-in dictionaries |
| `@ss200052/genhai-client-modules` | no | Client module system, dual-face: node half composes the __GENHAI_BOOT__ entry graph (incremental genhai.client scan, bundle route, index tap, webPlugins service); browser half is the lazy-CJS module table the vendored cordis Loader consumes as its internal seam |
| `@ss200052/genhai-client-product-analytics` | yes | Desktop product event collection and authenticated Host reporting |
| `@ss200052/genhai-client-remote-connection` | yes | QR login, private login links, and owner-approved browser pairing |
| `@ss200052/genhai-client-resources` | no | Unified client resource model: protocol-registered providers turn URL addresses into live values, consumed through the useResource global standard hook |
| `@ss200052/genhai-client-script-realm` | no | Direct-reference script environments and Cordis-owned provider registration |
| `@ss200052/genhai-client-script-realm-iframe` | no | Optional iframe ScriptRealm provider |
| `@ss200052/genhai-client-shortcuts` | yes | Application keyboard command registry and physical-key routing |
| `@ss200052/genhai-client-ui-account-notifications` | yes | Display account notifications and refresh localized content |
| `@ss200052/genhai-client-ui-action-cards` | no | Action cards below completed answers: the shared card frame, kind bodies and the layer that hides the answer blocks offering them |
| `@ss200052/genhai-client-ui-agent-preset` | no | Agent-preset surfaces: the default for later sessions, this session's seat, and the composition editor |
| `@ss200052/genhai-client-ui-agent-team` | no | Web shared task board for a subagent tree |
| `@ss200052/genhai-client-ui-approval` | no | Approval composer takeover over the scoped Remote Event waterfall |
| `@ss200052/genhai-client-ui-attachment` | no | Dynamic attachment presentation plugin for conversation input, message-image, and trajectory image slots |
| `@ss200052/genhai-client-ui-brand-official` | no | Official genhai brand artwork and click-triggered home background |
| `@ss200052/genhai-client-ui-chat` | no | Chat Conversation target, node definitions, renderers, and details surface |
| `@ss200052/genhai-client-ui-commands` | no | Client command surface: global directory cache, '/' source, three command UI kinds, popupSelect registry |
| `@ss200052/genhai-client-ui-connector-account` | no | Connector account surfaces: the Host registry CLI app plugins and MCP connectors register their accounts with, and the Plugins page section, title tag, activation prompt, and notices it serves over one Remote |
| `@ss200052/genhai-client-ui-context-menu` | yes | Typed, plugin-extensible context menus with captured targets and shared Web presentation |
| `@ss200052/genhai-client-ui-conversation` | no | Target-neutral Conversation assembly, shell, composer, queue, and view navigation |
| `@ss200052/genhai-client-ui-creation-recommendations` | no | Body of the personalized page card: location choice, creation progress, Undo and Restore |
| `@ss200052/genhai-client-ui-deliverables` | no | Changed-files card with per-file comparison tabs, delivery cards, and clickable final-response file references for Web |
| `@ss200052/genhai-client-ui-device-info` | no | On-demand browser device information from User-Agent and browser APIs |
| `@ss200052/genhai-client-ui-directory-picker-browse` | no | In-app directory browsing surface: provider of the `directory.browser.web` Component Factory, rendering the host's listing and creation primitives |
| `@ss200052/genhai-client-ui-directory-picker-native` | no | Native directory-picker surface: provider of the `directory.browser.native` Component Factory, a renderless driver of the local Desktop or Host OS chooser |
| `@ss200052/genhai-client-ui-dockkit` | no | Docking layout kit: split-tree engine with invertible operations, and the React components that render and drive it (zero cordis) |
| `@ss200052/genhai-client-ui-entry-customization` | no | Customize plugin entries in the left sidebar, conversation views, and right sidebar, and quickly create new plugins. |
| `@ss200052/genhai-client-ui-file-actions` | no | Original-file saving and image clipboard actions for Web and Desktop |
| `@ss200052/genhai-client-ui-file-drag` | no | Application-owned file drag transfers and localized failure feedback |
| `@ss200052/genhai-client-ui-goal` | no | Session goal surface: GoalBar docked above the composer, read from the goal session projection |
| `@ss200052/genhai-client-ui-input-trigger` | no | Input trigger pipeline: '/' and '@' detection, candidate menu, pick routing to registered sources |
| `@ss200052/genhai-client-ui-jobs` | no | Session panel background-job list with on-demand streaming record panels |
| `@ss200052/genhai-client-ui-layout` | no | Shell plugin: three-column AppFrame with drag handles, ctx.layout viewing-state service (navigation + panels) |
| `@ss200052/genhai-client-ui-message-feedback` | no | The Web feedback surface: per-message Like/Dislike in the assistant-message action strip and the feedback dialog behind both ratings and /feedback, backed by the messageFeedback and sessionFeedback Host Remotes |
| `@ss200052/genhai-client-ui-model-selection` | no | Model selection over the shared model catalog, Session projection, and session.selectModel |
| `@ss200052/genhai-client-ui-open-in-app` | no | Session application submenus and native opening controls for directories and previewed files |
| `@ss200052/genhai-client-ui-permission-presets` | no | Permission surfaces: a new-session default in General settings and a current-session /permission popup over the permissions projection |
| `@ss200052/genhai-client-ui-plan` | no | Plan mode controls, persistent transcript plan cards, and sidebar Markdown previews |
| `@ss200052/genhai-client-ui-plugin-manager` | yes | Plugin management for the genhai web client: the sidebar Plugins panel installs, enables, disables, retries, and composes installed plugin packages |
| `@ss200052/genhai-client-ui-plugin-market` | no | Discover tab of the genhai web Plugins page: browse configured plugin market indexes and install their bundles |
| `@ss200052/genhai-client-ui-plugin-recommendations` | no | Official plugin card body with catalog text and enabling |
| `@ss200052/genhai-client-ui-primitives` | no | Pure React atoms for the genhai web UI: controls, icons, markdown, and JSON inspectors (zero cordis) |
| `@ss200052/genhai-client-ui-react` | no | React, React DOM, and TanStack Virtual, provided to the browser module table by one replaceable row |
| `@ss200052/genhai-client-ui-reference` | no | Unified Web @file and @session reference source |
| `@ss200052/genhai-client-ui-renderer` | no | Browser UI renderer: React slot bindings, ctx.uiRenderer, and the assembled application root |
| `@ss200052/genhai-client-ui-responsive` | no | Window media-query answers and mobile-device detection for every Web Client Slot component |
| `@ss200052/genhai-client-ui-schedule` | no | Host task management page and Session reminder catalog |
| `@ss200052/genhai-client-ui-secret-mask` | no | Web display masking for recognized credentials in sent user text |
| `@ss200052/genhai-client-ui-session` | no | Session Controller adapter for React and session-scoped slots |
| `@ss200052/genhai-client-ui-session-panel` | no | Floating Session panel opened from the Session header, composed of sections that plugins register |
| `@ss200052/genhai-client-ui-session-status` | no | Client Session status table over Host reading records: running state, the effective pending interaction, and read or unread reminders shared by clients of one Host |
| `@ss200052/genhai-client-ui-settings` | no | Settings domain base plugin: shared configuration forms and the canonical settings slot-type contract |
| `@ss200052/genhai-client-ui-settings-account` | yes | Manage ss200052 login and open Platform billing pages |
| `@ss200052/genhai-client-ui-settings-agent-loop` | no | Settings page of the agent loop on the genhai web client's Plugins page: the parallel tool-call cap of the agent-loop namespace |
| `@ss200052/genhai-client-ui-settings-general` | no | Settings ownerless-copy and product onboarding plugin: the General section, shell trigger/header chrome content, settings dictionaries, and the versioned welcome notice |
| `@ss200052/genhai-client-ui-settings-models` | yes | Models settings and shared product-onboarding dialogs over existing settings and credential joins |
| `@ss200052/genhai-client-ui-settings-session-log` | no | General settings control for Session-log upload with ss200052 API requests |
| `@ss200052/genhai-client-ui-settings-shell` | no | Settings page of the shell executor on the genhai web client's Plugins page: the command timeout and the per-stream output cap of the shell namespace |
| `@ss200052/genhai-client-ui-settings-subagent` | no | Settings page of Subagent delegation on the genhai web client's Plugins page: recursion depth, parallel capacity, the default Subagent model, and the models agents may choose for subagents |
| `@ss200052/genhai-client-ui-settings-web-search` | no | Settings page for web search and fetch on the genhai web client's Plugins page: the Search and Fetch provider menus, the ss200052 Search API result count, ss200052 Search and Fetch API billing, and legacy Messages search settings |
| `@ss200052/genhai-client-ui-shortcuts` | no | Keyboard shortcut reference, recording, and local preference editing |
| `@ss200052/genhai-client-ui-sidebar` | no | Sidebar plugin: session multi-level tree, search, grouping, state dots |
| `@ss200052/genhai-client-ui-sidebar-browser` | no | Sandboxed Web browser tabs for the right Sidebar |
| `@ss200052/genhai-client-ui-sidebar-documentpreview` | yes | Extensible Sidebar previews for Office documents, spreadsheets, Markdown, code, images, PDF, HTML, and plain text |
| `@ss200052/genhai-client-ui-sidebar-files` | no | The workspace files page and one workspace directory tree per pane beside docked and floating file previews, listed lazily over the workspaceFiles Remote namespace |
| `@ss200052/genhai-client-ui-sidebar-right` | no | Right Sidebar: the docking surface's session-bound state, its panel and header expand control, and the navigation service over it |
| `@ss200052/genhai-client-ui-sidebar-terminal` | no | Interactive shell tabs for the right Sidebar |
| `@ss200052/genhai-client-ui-skill` | no | Web skill references and the dedicated skill tool row |
| `@ss200052/genhai-client-ui-slots` | no | Slot registry pure core: typed ordinary Slots and reusable Component Factories, derived props, Store seats, and renderer installation |
| `@ss200052/genhai-client-ui-subagent` | no | Subagent conversation catalog, continuation routing UI, and '@' reference source |
| `@ss200052/genhai-client-ui-theme` | yes | Theme plugin: Host bootstrap for the pre-plugin palette; ThemeRuntime for light/dark/system state and icon replacements; --dsw-* token styles and Appearance settings row |
| `@ss200052/genhai-client-ui-tool` | no | Client Tool call-tree renderer and keyed per-tool presentation slot |
| `@ss200052/genhai-client-ui-trajectory` | yes | Trajectory event ledger and timing overview with live tool-result inspection |
| `@ss200052/genhai-client-ui-user-questions` | no | Web ask_user_question composer takeover and plan-review presentation UI |
| `@ss200052/genhai-client-ui-workspace` | no | Workspace picker plugin: one WorkspacePicker registered into the sidebar and empty-state workspace slots |

## compaction

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-command-compact` | no | Human-facing slash command for explicit session compaction |
| `@ss200052/genhai-compaction-basic` | yes | Token-meter-driven compaction policy and LLM summarization backend for the genhai |
| `@ss200052/genhai-compaction-image-offload` | no | Durable image offload for image-capable routes: replace over-budget request images with placeholders and retry |
| `@ss200052/genhai-compaction-tool-result-pruner` | yes | Replay-safe model-free head/middle/tail pruning for tool-result surface nodes |

## computer-use

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-app-cast` | yes | Agent application casting through Desktop shared textures |
| `@ss200052/genhai-computer-use` | no | Exclusive named computer-use provider registration |
| `@ss200052/genhai-cua` | yes | Shared Computer Use application objects, authorization, and logged tool execution |
| `@ss200052/genhai-cua-animations` | yes | Border and pointer animations on the windows that Computer Use operates |
| `@ss200052/genhai-cua-macos` | yes | macOS native provider for shared Computer Use application and window objects |
| `@ss200052/genhai-cua-mcp` | yes | Computer Use as an MCP stdio server: a genhai profile bundle that exposes cua_run_code to external agent harnesses |
| `@ss200052/genhai-cua-windows` | yes | Windows C# computer use through shared application and window objects |

## connector

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-cli-account` | yes | Host Service of CLI app plugins: each plugin registers its third-party CLI and account, and the Service gives the model the CLI's absolute path, runs one account operation at a time, and shows the account on the Plugins page |
| `@ss200052/genhai-dingtalk` | yes | DingTalk plugin: the official dws CLI with its skills, and sign-in from the Plugins page |
| `@ss200052/genhai-feishu` | yes | Feishu plugin: the official lark-cli with its embedded skills, and account connection from the Plugins page |
| `@ss200052/genhai-linear` | yes | Linear plugin: Linear's hosted MCP server, authorized through the shared MCP manager |
| `@ss200052/genhai-notion` | yes | Notion plugin: Notion's hosted MCP server, authorized through the shared MCP manager |
| `@ss200052/genhai-tencent-docs` | yes | Tencent Docs plugin: Tencent Docs' hosted MCP server, authorized through the shared MCP manager |
| `@ss200052/genhai-tencent-meeting` | yes | Tencent Meeting plugin: the official tmeet with its skill, and account connection from the Plugins page |
| `@ss200052/genhai-upstream-skills` | yes | Host Service of CLI app plugins: each plugin registers its entry skill and a pinned directory of the vendor's GitHub repository, and the Service downloads that directory into the GENHAI cache and lists the entry skill over it |
| `@ss200052/genhai-wecom` | yes | WeCom plugin: the official wecom-cli with its skills, and authorization from the Plugins page |

## context

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-agent-instructions` | yes | Workspace context loader for AGENTS.md/CLAUDE.md instruction files |
| `@ss200052/genhai-file-reference-local` | yes | ctx.fileReferences provider with bounded fuzzy indexes over the local filesystem or the selected execution host |
| `@ss200052/genhai-harness-dev-context` | no | Model context naming the genhai checkout and Web GUI URL without letting either change the system prompt |
| `@ss200052/genhai-latest-reminder` | yes | Durable per-turn user metadata in the ss200052 chat application's reminder format |
| `@ss200052/genhai-progress-updates` | no | Prompt the agent to report progress at natural checkpoints. |
| `@ss200052/genhai-session-reference` | yes | Cross-session snapshot references and durable untrusted model context (ctx.sessionReferenceResolver) |
| `@ss200052/genhai-time-context` | yes | Durable per-step context with the current time and elapsed time |
| `@ss200052/genhai-tmux-context` | yes | Opt-in durable per-step context with this agent's tmux pane and window location |
| `@ss200052/genhai-working-directory-context` | yes | Session working directory validation and runtime context |

## core

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-agent` | no | Agent interface, registry, initiator scope, and event vocabulary for the genhai |
| `@ss200052/genhai-agent-default-model` | yes | Default model selection shared by Agent entry points |
| `@ss200052/genhai-agent-loop` | yes | The concrete agent loop plugin for the genhai |
| `@ss200052/genhai-agent-tool-presentation` | yes | Deprecated tool presentation selector; use genhai-tool-registry-native or genhai-tool-registry-ptc directly |
| `@ss200052/genhai-session-store` | no | Event-sourced session store for the genhai: the plugin that provides ctx.sessions |
| `@ss200052/genhai-system-prompt` | yes | System prompt assembly registry for the genhai |
| `@ss200052/genhai-tool-registry-native` | yes | Native tool registry plugin |
| `@ss200052/genhai-tool-registry-ptc` | yes | PTC program execution, tool bindings, and generated SDK prompts |
| `@ss200052/genhai-tools` | no | Tool registry and execution pipeline for the genhai |

## credentials

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-authorization` | no | Authorization seam (ctx.authorization): plugin-owned flows that obtain a credential through a conversation with the human |
| `@ss200052/genhai-credentials-local` | yes | File-backed credentials provider ($GENHAI_HOME/.env under the live process environment) for the genhai |

## deliverables

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-deliverable-file-references` | no | Shared model guidance for file links and deliverables across genhai hosts |
| `@ss200052/genhai-tool-present` | yes | Explicit workspace file delivery declarations for the genhai |
| `@ss200052/genhai-workspace-changes` | yes | Per-turn workspace file changes recorded from git working-tree snapshots and whole-file captures, with per-file comparisons, for the genhai |

## document

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-office-kit` | yes | Shared Office rendering, conversion, and recalculation with bounded queues and caching |
| `@ss200052/genhai-tool-document` | yes | Model-facing Office tools for rendering, converting, and recalculating documents |

## experimental

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-client-ui-connectors` | no | Plugins page tab that lists, installs, and opens the official connectors and manages custom MCP servers |
| `@ss200052/genhai-client-ui-exec-host` | yes | Workspaces of folders on registered execution hosts, whose Sessions run their tool calls there |
| `@ss200052/genhai-client-ui-im-connector` | no | IM bots page in the sidebar: add Feishu/Lark or QQ bots by QR code or credentials in a dialog, edit access and dispatch, check readiness |
| `@ss200052/genhai-client-ui-office-frame-forwarding` | yes | Experimental Desktop Office native read-only preview |
| `@ss200052/genhai-client-ui-read-aloud` | no | Read assistant replies aloud from the message action row |
| `@ss200052/genhai-client-ui-sidechat` | no | Branch the conversation at its current point into a side conversation that opens in the right Sidebar |
| `@ss200052/genhai-client-ui-slot-inspector` | no | Experimental Slot and Factory tree inspector tab in the Developer tools bottom panel |
| `@ss200052/genhai-exec-host` | yes | Runs tool-owned functions in provider-managed execution processes, with calls back to host handlers |
| `@ss200052/genhai-exec-host-local` | yes | Local execution host provider using a managed Node process |
| `@ss200052/genhai-exec-host-policy` | yes | Limits the tool calls of a Session to the execution hosts added for it and lets the model switch among them |
| `@ss200052/genhai-exec-host-ssh` | yes | OpenSSH transport for the execution host, with strict host-key checking |
| `@ss200052/genhai-exec-host-ssh-config` | yes | Execution hosts contributed from OpenSSH configuration aliases |
| `@ss200052/genhai-experimental-api-speech-to-text` | yes | Authenticated experimental speech transcription for browser clients |
| `@ss200052/genhai-experimental-auto-review` | no | Per-tool LLM authorization review for the genhai Auto permission preset |
| `@ss200052/genhai-experimental-browser-use-chrome-devtools-mcp` | yes | Experimental per-Session Chromium browser tools through chrome-devtools-mcp |
| `@ss200052/genhai-experimental-browser-use-playwright-mcp` | yes | Experimental per-Session Chromium browser tools through @playwright/mcp |
| `@ss200052/genhai-experimental-browser-use-stagehand-native` | yes | Experimental Stagehand browser tools with separately configured native models |
| `@ss200052/genhai-experimental-claude-code-mods` | yes | Experimental bridge: load Claude Code mods (hooks modules) and run their hook chains on genhai extension points |
| `@ss200052/genhai-experimental-client-ui-claude-code-mods` | no | Web band above the prompt for Claude Code mods: draws each session's mod tree and sends button presses back to the bridge |
| `@ss200052/genhai-experimental-client-ui-cot-translation` | yes | Optional machine translation of expanded reasoning, preserving original Session text |
| `@ss200052/genhai-experimental-client-ui-forge` | yes | Session panel entries for a Session's change requests, with a worktree option for new Sessions and its Host Remote |
| `@ss200052/genhai-experimental-client-ui-stats` | no | Per-turn and per-step context, timing, cache, and tool-cost table contributed as an experimental conversation View |
| `@ss200052/genhai-experimental-client-ui-voice-input` | no | Record speech and insert editable text into the conversation draft |
| `@ss200052/genhai-experimental-computer-use-cua-driver-mcp` | yes | Experimental computer use through an installed Cua Driver MCP executable |
| `@ss200052/genhai-experimental-computer-use-cua-driver-native` | no | Experimental computer-use provider embedding the Cua Driver native npm SDK |
| `@ss200052/genhai-experimental-forge` | yes | Provider-neutral change request registry with shared status polling |
| `@ss200052/genhai-experimental-forge-github` | yes | GitHub provider for the experimental forge registry, read through the GitHub CLI on the host |
| `@ss200052/genhai-experimental-forge-session` | yes | Binds change requests to the Session that created, pushed, or tracked them |
| `@ss200052/genhai-experimental-inspector` | yes | Experimental cross-realm CDP hub for Host debugging and Client Runtime inspection |
| `@ss200052/genhai-experimental-session-inspector` | no | Experimental virtualized Session log and live Chat group/node inspectors |
| `@ss200052/genhai-experimental-speech-to-text` | yes | Experimental speech recognition with independently selectable providers |
| `@ss200052/genhai-experimental-speech-to-text-sensevoice` | yes | Local SenseVoice ONNX transcription with a managed sherpa-onnx process |
| `@ss200052/genhai-experimental-subagent-oar` | yes | Experimental one-shot subagents through OAR runtimes |
| `@ss200052/genhai-experimental-tool-subagent-oar` | yes | Delegate standalone tasks to configured external subagent providers |
| `@ss200052/genhai-experimental-tool-worktree` | no | Model tool that creates and enters a new Git worktree |
| `@ss200052/genhai-experimental-translator` | yes | Machine translation with reusable Session results |
| `@ss200052/genhai-experimental-worktree` | yes | Creates a named Git worktree and changes the calling Session working directory |
| `@ss200052/genhai-forge-gitlab` | yes | GitLab provider for the experimental forge registry, read and written through the GitLab CLI on the host |
| `@ss200052/genhai-hooks-claude-code` | yes | Bridge plugin: run a Claude Code hooks.json / settings hook config on the genhai interception seams |
| `@ss200052/genhai-hooks-codex` | yes | Bridge plugin: run a Codex hooks.json hook config on the genhai interception seams |
| `@ss200052/genhai-im` | yes | Platform-neutral IM host: intake, message store, im/message waterfall, hosted sessions, send funnel and output renderers |
| `@ss200052/genhai-im-connector` | no | IM bots created at run time: platform registration, bot records and secrets, adapter lifecycle and admission rules |
| `@ss200052/genhai-im-connector-lark` | no | Feishu / Lark bots for the IM connector: the lark platform, QR-code app registration and readiness checks |
| `@ss200052/genhai-im-connector-qq` | no | QQ official bots for the IM connector: the qq platform, QR-code bot binding and credential checks |
| `@ss200052/genhai-im-session-commands` | yes | Slash-command handling at the head of the genhai-im message waterfall |
| `@ss200052/genhai-im-telegram-store` | no | Durable session storage of the Telegram IM adapter: authorization keys as credential records, update cursors and caches in a storage domain |
| `@ss200052/genhai-llm-mock` | yes | Keyless mock model route that answers every call with fixed text |
| `@ss200052/genhai-read-aloud` | yes | Experimental paced read-aloud of assistant replies for browser clients |
| `@ss200052/genhai-sandbox-policy-git` | no | Grants a Session that works in a linked Git worktree write access to its repository's Git directory |
| `@ss200052/genhai-session-auto-resume` | yes | Resume the Sessions a Host restart interrupted, asking first when the previous Host process stopped soon after starting |
| `@ss200052/genhai-session-title-all-prompts-llm` | yes | All-user-messages LLM provider plugin for genhai session titles |
| `@ss200052/genhai-skill-badge` | no | Bundled genhai badge skill provider for genhai |
| `@ss200052/genhai-speech-to-text-deepseek` | yes | ss200052 speech recognition through the /v1/tools/asr API, authenticated by the ss200052 account or API key |
| `@ss200052/genhai-terminal-panel` | yes | Persistent Agent terminals shown in the Web sidebar, plus read-only access to the user's terminals |
| `@ss200052/genhai-text-to-speech` | yes | Experimental speech synthesis with independently registered providers |
| `@ss200052/genhai-text-to-speech-deepseek` | yes | ss200052 speech synthesis through the /v1/tools/tts API, authenticated by the ss200052 account or API key |
| `@ss200052/genhai-timeline` | yes | Replace Todo in long-running sessions with task trees, a live progress bar, and timed reports |
| `@ss200052/genhai-tool-session-query` | yes | Workspace-authorized model-facing session history search, trace, and event read tools |
| `@ss200052/genhai-tool-terminal` | yes | Six model-facing persistent PTY tools with owner isolation and generic background-job integration |
| `@ss200052/genhai-webhook` | no | Fire-and-forget webhook rule runtime that creates Workspace-backed genhai Sessions |
| `@ss200052/genhai-webhook-github` | yes | Signed GitHub HTTP webhook adapter for the genhai webhook runtime |

## extensions

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-client-ui-cordis` | no | Cordis dynamic-plugin definition card: the keyed cordis_define tool row with its run/stop switch |
| `@ss200052/genhai-cordis-client-runner` | no | Browser half of dynamic dual-half plugin packages: event subscription, closure evaluation, guard facade, and loader entries |
| `@ss200052/genhai-cordis-host-runner` | yes | Dynamic package definition registry, host-half sandbox lifecycle, and invoke handler table for model-mounted dual-half packages |
| `@ss200052/genhai-creation-recommendations` | no | Create persistent removable interface plugins from explicit conversation needs |
| `@ss200052/genhai-plugin-recommendations` | no | Official plugin suggestions with explicit user activation and persistent conversation decisions |
| `@ss200052/genhai-tool-cordis` | no | Read-only runtime API inspection for Harness plugin development |

## feedback

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-command-feedback` | no | Log-only session feedback: the record event, the sessionFeedback Host Remote, and the human-facing slash command |
| `@ss200052/genhai-message-feedback` | yes | Canonical Session-log ratings and notes for finalized assistant messages |

## fs

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-fs-local` | yes | Local-filesystem implementation of the genhai filesystem seam (ctx.fs) |
| `@ss200052/genhai-fs-observation-policy` | no | File-context policy plugin for the genhai — observed-state, read-before-edit, and version-guarded write/edit added over the ctx.fs provider seam through the fs/* event gate (no service API) |
| `@ss200052/genhai-fs-sandbox` | yes | Sandbox-enforcing implementation of the genhai filesystem seam: fences write/edit by the per-call sandbox mode (read-only denies mutation, workspace-write contains it to the workspace + temp roots) while reads pass through |
| `@ss200052/genhai-tool-fs` | yes | Model-facing filesystem tools (read, write, edit) over the genhai filesystem seam (ctx.fs) |
| `@ss200052/genhai-tool-fs-search` | yes | Model-facing filesystem discovery tools (glob, grep) backed by the packaged ripgrep binary (@vscode/ripgrep) |
| `@ss200052/genhai-tool-str-replace-editor` | yes | Model-facing view, create, literal replace, and line insert tool over the Harness filesystem service |

## goal

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-command-goal` | no | Human-facing slash command for persisted same-session goals |
| `@ss200052/genhai-goal` | yes | Event-sourced same-session goal state and lifecycle service for the genhai |
| `@ss200052/genhai-goal-round-driver` | no | Race-fenced same-session goal-round driver |
| `@ss200052/genhai-tool-goal` | yes | Model-facing same-session goal tools with execution-time authority checks |

## guard

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-repeat-tool-reminder` | yes | Repeat-tool-call guard plugin: advisory reminders when an agent loops on identical tool calls |
| `@ss200052/genhai-tool-call-timeout-policy` | no | Tool-call timeout policy: a tools/execute wrapper that arms a per-tool deadline on exec.signal and returns TOOL_TIMEOUT when it wins |

## host

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-device-hub` | yes | Host device identities, authenticated presence, and the device directory |
| `@ss200052/genhai-host-authentication-desktop` | yes | Desktop private-channel authentication provider |
| `@ss200052/genhai-host-authentication-token` | yes | Default token authentication provider and HTTP cookie exchange |
| `@ss200052/genhai-host-directory-picker-auto` | no | Adaptive directory picker: resolves the host situation at boot, mounts the native or browse backend, and advertises that choice to its browser half, which fills ui-workspace's directory flows with the matching surface Factory |
| `@ss200052/genhai-host-directory-picker-browse` | yes | In-app browsing backend of the directory-picker seam (listing/creation primitives over the host filesystem) |
| `@ss200052/genhai-host-directory-picker-native` | no | Native-OS-chooser backend of the directory-picker seam for the genhai web GUI host |
| `@ss200052/genhai-host-frontend-static` | yes | SPA dist server for the Web shell: owns the webserver fallback seat, serving explicit index entries and static assets with traversal rejection and 404 misses |
| `@ss200052/genhai-host-open-in-app` | yes | Host half of open-in-app: resolved application catalog, icons, and the launch endpoint as three webServer routes |
| `@ss200052/genhai-host-plugin-inventory` | no | Read-only Remote projection of current Cordis Loader plugin state |
| `@ss200052/genhai-host-product-telemetry-otel` | yes | Explicit product usage events exported through OpenTelemetry HTTP logs |
| `@ss200052/genhai-host-webserver` | yes | Web route-registration plugin: HTTP and upgrade routes, per-Peer index transform taps, and static dist fallback |

## interaction

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-action-cards` | yes | Optional action cards below answers: card state, user actions and status notices |
| `@ss200052/genhai-commands` | no | Plugin-owned human command registry for genhai UIs |
| `@ss200052/genhai-permission-presets` | yes | User-facing permission presets (ctx.permissionPresets) for the genhai: one product-level Permissions select bundling the sandbox-mode and approval-policy knobs, written through to their own session events |
| `@ss200052/genhai-tool-ask-user` | yes | Model-facing ask_user_question tool over the ctx.userQuestions seam |
| `@ss200052/genhai-user-approval` | yes | User-approval seam (ctx.approval) for the genhai: one-shot permission decisions dispatched to composed answerers over the approval/request waterfall, fail-closed by default |
| `@ss200052/genhai-user-questions` | no | Abstract user-questions seam (ctx.userQuestions) for asking the human during agent runs |

## jobs

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-jobs-local` | yes | Process-local implementation of the genhai background job registry seam |
| `@ss200052/genhai-tool-jobs` | yes | Model-facing background job control tools (job_output, job_list, job_kill) over the ctx.jobs registry |

## llm

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-deepseek-llm-api-extensions` | no | Additive request-field registry for the official ss200052 LLM API adapter |
| `@ss200052/genhai-llm` | no | Provider-neutral LLM service interface for the genhai |
| `@ss200052/genhai-llm-deepseek-account` | yes | ss200052 account provider authentication and discovery |
| `@ss200052/genhai-llm-deepseek-api-key` | yes | ss200052 api-key provider authentication and discovery |
| `@ss200052/genhai-llm-pi-ai` | yes | pi-ai-backed ss200052 adapter for the genhai LLM seam (design-verification twin of genhai-llm-deepseek) |
| `@ss200052/genhai-llm-retry` | yes | Provider-routed LLM request retry policy for the genhai |
| `@ss200052/genhai-plugin-package-inventory-deepseek` | yes | Active Loader-backed plugin package inventory for official ss200052 LLM API requests |
| `@ss200052/genhai-token-meter` | yes | Replay-aware token measurement service (ctx.tokenMeter) for the genhai |

## lsp

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-lsp` | no | Abstract LSP capability seam (ctx.lsp) for the genhai — language-server provider registry keyed by branded id and extension mapping, order-independent per-query selection, normalized definition/references/implementation/hover requests and results, and the LspError taxonomy |
| `@ss200052/genhai-lsp-stdio` | yes | Generic stdio language-server provider for the genhai LSP capability seam (ctx.lsp) — spawns configured servers, translates JSON-RPC, and serves transient-open goToDefinition/findReferences/goToImplementation/hover queries in the host filesystem namespace |
| `@ss200052/genhai-tool-lsp` | yes | Model-facing lsp tool over the genhai LSP capability seam (ctx.lsp) — one read-only tool with goToDefinition/findReferences/goToImplementation/hover operations, one-based UTF-16 cursor coordinates, bounded location rendering, and hover normalization |

## mcp

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-mcp-account` | no | MCP connector accounts on the Plugins page: each connector's OAuth server in the connector account registry, authorized through the MCP manager |
| `@ss200052/genhai-mcp-client` | yes | MCP client bridge: connects to MCP servers and registers their tools on ctx.tools |
| `@ss200052/genhai-mcp-manager` | yes | MCP server manager: a settings-driven fleet of mcp-client instances with runtime status, restart, and probe |
| `@ss200052/genhai-mcp-resources` | no | Scoped MCP resource discovery and reading through shared model tools |

## plan

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-plan-mode` | yes | Logged per-agent plan mode with deployment guidance, a direct slash command, and a user-reviewed exit |

## preset

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-agent-preset` | yes | Declare an Agent capability composition in Cordis YAML |
| `@ss200052/genhai-agent-preset-registry` | yes | Declarative Agent preset registry and profile-backed editing |
| `@ss200052/genhai-persona` | yes | Composition-authored deployment persona section for the genhai |

## ptc-runtime

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-ptc-runtime-node` | yes | Node PTC execution with async function, REPL, scoped REPL and VM Script evaluators and optional retained state |

## sandbox

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-sandbox-local` | yes | Local process-sandbox backends for the genhai sandbox seam: bwrap, the npm-distributed landlock-run launcher, macOS Seatbelt, or the Windows ACL restricted-token runner — functionally probed, fail-closed |
| `@ss200052/genhai-sandbox-policy` | yes | Per-call sandbox policy resolver and current model context: deployment fallbacks plus each session's mode and workspace root, shared by every enforcing capability family |

## schedule

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-schedule` | yes | Host-wide durable reminders with shared management and delivery to existing or new Sessions |
| `@ss200052/genhai-tool-schedule` | no | Model-facing scheduled task tools (schedule_create, schedule_list, schedule_view, schedule_edit) over the Host ctx.schedule service |

## sdk

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-sdk-jsonrpc-server` | yes | Stdio JSON-RPC server plugin for out-of-process genhai SDK clients |

## session

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-message-quotes` | no | Selected-text quotation and Markdown blockquote presentation |
| `@ss200052/genhai-session-checkpoint-policy` | no | Semantic session durability checkpoints before model requests and tool side effects |
| `@ss200052/genhai-session-data-persisted` | no | Persisted SessionData service (ctx.sessionData): in-memory Session logs stored through the mounted session persistence backend |
| `@ss200052/genhai-session-log-deepseek` | yes | Incremental lossless session-log request extension for the official ss200052 LLM API |
| `@ss200052/genhai-session-persistence-jsonl` | yes | JSONL durable session persistence backend for the genhai |
| `@ss200052/genhai-session-persistence-sqlite` | yes | SQLite Session event storage backend for the genhai |
| `@ss200052/genhai-session-projection` | no | Session-projection seam: the merge-extensible projection type table, the provider contract, and the ctx.sessionProjections registry serving whole current values of log-derived per-session state |
| `@ss200052/genhai-session-projection-cache` | yes | Persisted projection cache (ctx.sessionProjectionCache): durable per-session checkpoint records on the session_projcache storage domain (per-record layout), throttled write-behind, and the cached listing read |
| `@ss200052/genhai-session-stats` | no | Whole-log conversation counts and wall times projection (sessionStats) for the genhai |
| `@ss200052/genhai-session-telemetry-otel` | yes | Feedback-authorized Session logs over byte-bounded OpenTelemetry HTTP requests |
| `@ss200052/genhai-session-title` | yes | Log-backed session title service and provider registry for the genhai |
| `@ss200052/genhai-session-title-first-prompt-llm` | yes | First-message LLM provider plugin for genhai session titles |
| `@ss200052/genhai-session-turn-outline` | no | Whole-log turn outline projection (turnOutline) for the genhai |
| `@ss200052/genhai-tool-session-control` | no | Send model-authored messages to ordinary Web Sessions with acceptance receipts |
| `@ss200052/genhai-working-directory` | yes | Session working directories with durable changes and change notices |

## session-query

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-session-log-export` | yes | Web Session-log ZIP export and Session Markdown copy |
| `@ss200052/genhai-session-query-sqlite` | yes | Concrete ctx.sessionQuery backend with SQLite FTS5 search |
| `@ss200052/genhai-tool-session-list` | no | Read-only paginated Workspace and Session metadata tools |

## settings

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-settings` | no | Abstract user-settings seam (ctx.settings) for the genhai |

## shared-texture

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-frame-forwarding` | yes | Native frame forwarding: transferable channels whose producer processes present frames through Desktop shared textures |
| `@ss200052/genhai-shared-texture` | no | Host and Client shared-texture Cordis services (ctx.sharedTexture) and renderer bridge types |

## shell

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-bash-local` | yes | Local-subprocess implementation of the genhai bash executor seam |
| `@ss200052/genhai-bash-sandbox` | yes | Sandbox-consuming implementation of the genhai bash executor seam (confines every command via ctx.sandbox, reports denial/enforcement result facts) |
| `@ss200052/genhai-pwsh-local` | yes | Local PowerShell implementation of the genhai bash executor seam |
| `@ss200052/genhai-pwsh-sandbox` | yes | Sandbox-consuming implementation of the genhai PowerShell executor seam (confines every command via ctx.sandbox, reports denial/enforcement result facts) |
| `@ss200052/genhai-shell-env` | yes | Tool-independent managed GENHAI_* shell environment registry |
| `@ss200052/genhai-tool-bash` | yes | Model-facing bash tool with optional generic background-job and sandbox-escalation support |
| `@ss200052/genhai-tool-bash-persistent` | yes | Model-facing owner-scoped persistent Bash tool backed by the Harness PTY service |
| `@ss200052/genhai-tool-pwsh` | yes | Model-facing pwsh tool over the bash executor seam |
| `@ss200052/genhai-tool-pwsh-persistent` | yes | Model-facing owner-scoped persistent PowerShell tool backed by the Harness PTY service |

## skill

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-skill` | yes | Agent skill provider registry for the genhai |
| `@ss200052/genhai-skill-filesystem` | yes | Local filesystem skill provider for the genhai |
| `@ss200052/genhai-skill-office` | yes | Bundled Word, PowerPoint, and Excel workflows and Office operation guidance |
| `@ss200052/genhai-tool-skill` | yes | Model-facing skill loading tool for the genhai |
| `@ss200052/genhai-tool-workspace-dependencies` | yes | The load_workspace_dependencies tool: absolute paths into a bundled Python, Node.js, and pnpm payload |

## spill

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-spill-local` | yes | Local-filesystem implementation of the genhai spill storage seam (private session-scoped files) |
| `@ss200052/genhai-spill-policy` | yes | Token-budgeted tool-result retention with recoverable text and image paths |

## ssh

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-fs-ssh` | no | Filesystem provider over the shared POSIX SSH helper |
| `@ss200052/genhai-sandbox-ssh` | no | Remote POSIX sandbox argv provider over the shared SSH helper |
| `@ss200052/genhai-ssh` | yes | Shared OpenSSH connection and versioned POSIX remote helper |
| `@ss200052/genhai-subprocess-ssh` | no | Subprocess and terminal provider over the shared POSIX SSH helper |

## storage

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-storage` | no | Storage hub (ctx.storage): named backend registry plus mounted data-form facilities for the genhai |
| `@ss200052/genhai-storage-domain` | yes | Domain data form (ctx.storage.domain): schema-validated, event-emitting KV domains over storage backends for the genhai |
| `@ss200052/genhai-storage-json` | yes | JSON file KV storage backend for the genhai storage hub |
| `@ss200052/genhai-storage-sqlite` | yes | SQLite storage backend (kv facet) for the genhai storage hub |

## subagent

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-subagent` | yes | Abstract subagent seam (ctx.subagents): named-provider registry for delegating to child agents |
| `@ss200052/genhai-subagent-acp` | yes | Out-of-process ACP subagent backend: drives a child agent in a spawned subprocess over the Agent Client Protocol |
| `@ss200052/genhai-subagent-claude-code` | yes | One-shot Claude Code subagent provider over the official Agent SDK |
| `@ss200052/genhai-subagent-codex` | yes | One-shot Codex subagent provider over the official app-server protocol |
| `@ss200052/genhai-subagent-genhai-sdk` | yes | Out-of-process SDK subagent backend: drives a child genhai runtime subprocess over stdio JSON-RPC through the TypeScript SDK client |
| `@ss200052/genhai-subagent-fork-in-process` | yes | In-process fork subagent backend: runs a child agent seeded with a prefix of the parent's log |
| `@ss200052/genhai-subagent-spawn-in-process` | yes | In-process spawn subagent backend: runs a fresh child agent on ctx.agents |
| `@ss200052/genhai-tool-subagent` | yes | Model-facing subagent delegation tool over the ctx.subagents seam |
| `@ss200052/genhai-tool-subagent-control` | yes | Shared messaging, interruption, and child discovery tools for subagents |

## subprocess

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-subprocess-local` | no | Local-subprocess implementation of the genhai subprocess seam |

## team

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-agent-team` | yes | Shared task DAG and change waits for subagent trees |
| `@ss200052/genhai-tool-agent-team` | yes | Scoped model-facing Agent Teams tools over ctx.agentTeams |

## telemetry

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-otel` | yes | Cordis service for independent ordinary-event and byte-bounded Session-log OTLP channels |

## terminal

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-terminal` | no | Persistent PTY session seam for the genhai — owner-scoped ids, backend registry, interactive sends, reads, signals, and awaited cleanup |
| `@ss200052/genhai-terminal-bash` | yes | Persistent shell PTY backend over the genhai subprocess terminal primitive |

## test-support

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-llm-replay` | yes | Replay LLM plugin: short-circuits llm/stream with model chunks reconstructed from a recorded session JSONL (keyless snapshot tests) |

## todo

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-tool-todo` | yes | Model-facing todo_write tool over the genhai event-sourced session log |

## typert

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-typert-loader` | yes | Loader integration for generated Typert package contributions |

## web

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-tool-web` | yes | Model-facing web tools (web_search, web_fetch) over the genhai web capability seam (ctx.web) |
| `@ss200052/genhai-web` | yes | Abstract web access capability seam (ctx.web) for the genhai — search/fetch provider registry, registration-order-independent selection, request/result vocabulary, and the WebError taxonomy |
| `@ss200052/genhai-web-deepseek-api` | yes | ss200052 Search and Fetch API providers for the genhai web capability seam (ctx.web) |
| `@ss200052/genhai-web-fetch-http` | yes | Anonymous HTTP(S) fetch provider for the genhai web capability seam (ctx.web) |
| `@ss200052/genhai-web-search-deepseek` | yes | DeepSeek-backed search provider (native web_search via the Anthropic-compatible API) for the genhai web capability seam (ctx.web) |

## workspace

| Package | Config | Description |
|---|---|---|
| `@ss200052/genhai-workspace` | yes | Workspace entity registry (ctx.workspaceRegistry): durable workspace records with validated session attachment over the domain data form for the genhai |
