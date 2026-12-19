/** Explicit exceptions and Host packages for the published dependency policy. */

/** Packages treated as Client/Host packages without declaring `genhai.client`. */
const CLIENT_FACE_INCLUDE: readonly string[] = []

/** Packages exempted from automatic Client/Host treatment despite declaring `genhai.client`. */
const CLIENT_FACE_EXCLUDE: readonly string[] = [
  '@ss200052/genhai-api-session-controller',
  '@ss200052/genhai-api-workspace-controller',
]

/** Host-only packages whose peer relays are deliberately flattened. */
const HOST_DEPENDENCY_PACKAGES: readonly string[] = [
  '@ss200052/genhai-llm',
  '@ss200052/genhai-session',
  '@ss200052/genhai-session-store',
]

/** Required peers whose Host imports are type-only: Cordis services, and packages whose types a published declaration exposes. */
const REQUIRED_SERVICE_PEERS = {
  '@ss200052/genhai-api-terminal-controller': ['@ss200052/genhai-subprocess'],
  // Not a service: the published Session event types are built from genhai-llm message types, which must resolve
  // wherever genhai-session is installed.
  '@ss200052/genhai-session': ['@ss200052/genhai-llm'],
  // The published Session construction signatures name Session data types, which must resolve wherever
  // session-store is installed.
  '@ss200052/genhai-session-store': ['@ss200052/genhai-session-data'],
} as const satisfies Readonly<Record<string, readonly string[]>>

/** Development-only package relationships not represented by source imports. */
const CONFIGURATION_ONLY_DEV_DEPENDENCIES = {
  '@ss200052/genhai-client-locale': ['@ss200052/genhai-api-remotes'],
  '@ss200052/genhai-client-ui-conversation': [
    '@ss200052/genhai-api-remotes',
    '@ss200052/genhai-client-ui-workspace',
  ],
  '@ss200052/genhai-client-ui-model-selection': ['@ss200052/genhai-client-ui-input-trigger'],
  '@ss200052/genhai-client-ui-sidebar': ['@ss200052/genhai-client-ui-workspace'],
  '@ss200052/genhai-client-ui-subagent': ['@ss200052/genhai-client-ui-input-trigger'],
  '@ss200052/genhai-client-ui-theme': ['@ss200052/genhai-api-remotes'],
  '@ss200052/genhai-client-ui-tool': ['@ss200052/genhai-api-remotes'],
} as const satisfies Readonly<Record<string, readonly string[]>>

/**
 * Host imports each package's build inlines into its published library. Neither npm consumers nor the
 * Python runtime deploy resolve them from node_modules, so they stay in devDependencies; an entry
 * presumes the package's tsdown configuration keeps inlining it.
 */
const BUNDLED_HOST_IMPORTS = {
  '@ss200052/genhai-experimental-liveshare': [
    'mdast-util-from-markdown',
    'mdast-util-gfm',
    'mdast-util-math',
    'micromark-extension-gfm',
    'micromark-extension-math',
  ],
} as const satisfies Readonly<Record<string, readonly string[]>>

/** Workspace packages whose complete runtime surface is safe across duplicate installations. */
const DUPLICATE_SAFE_PACKAGES: readonly string[] = [
  '@ss200052/genhai-brand',
  '@ss200052/genhai-lazy-require',
  '@ss200052/genhai-typert-protocol',
  '@ss200052/genhai-util-code-language',
  '@ss200052/genhai-util-crypto',
  '@ss200052/genhai-util-text-search',
  '@ss200052/genhai-util-values',
]

/**
 * Runtime exports whose values remain valid when npm installs another package copy.
 * New entries are forbidden by default. Automated agents must not add an
 * exception; every addition requires explicit human review and a dedicated,
 * prominent heading in the pull request description.
 */
const SAFE_HOST_DEPENDENCY_EXPORTS = {
  '@ss200052/genhai-atomic-write': ['withFileLock', 'writeFileAtomic'],
  '@ss200052/genhai-deque': ['Deque'],
  // Pure rendering of the caller's own value; no shared class identity or module state.
  '@ss200052/genhai-error': ['errorMessage'],
  // Each consumer defines its own file operations over its own registry instance; nothing shares identity.
  '@ss200052/genhai-fs-exec-host': ['ExecHostFiles'],
  // Builds a dispatcher from the resolved proxy policy; the caller owns and closes it.
  '@ss200052/genhai-http-proxy': ['createRouteDispatcher'],
  // Stateless host metadata reads over node:os and fixed system commands; each call owns its child processes.
  '@ss200052/genhai-host-environment': ['collectEnvironment'],
  // Only read the caller's Context or make structural calls on the caller's launch snapshot; the fallback creates a
  // plain object on the spot, and neither function checks class identity or keeps module state.
  '@ss200052/genhai-launch-environment': ['launchEnvironmentOf', 'launchedThroughSsh'],
  // The Liveshare wire codec and identity helpers are stateless functions over caller-owned values.
  '@ss200052/genhai-experimental-liveshare-protocol': [
    'LIVESHARE_CAPABILITIES', 'LIVESHARE_PROTOCOL_VERSION', 'parseRelayFrame', 'parseShareAccessState',
    'parseTunnelWorkerCommand', 'parseTunnelWorkerEvent', 'rawText', 'sendFrame', 'unsupportedFrameRefusal',
    'viewerRequestFields', 'identityFromKey', 'identityKeyOf',
  ],
  // The shipped profile templates are plain data; a consumer reads their bundle names only.
  '@ss200052/genhai-official-bundles': ['PROFILE_TEMPLATES'],
  // Messages and assembled blocks are plain data. Each caller owns its assembler.
  '@ss200052/genhai-llm': ['BlockAssembler', 'callConfigEquals', 'createUserMessage'],
  '@ss200052/genhai-session-format': ['sessionFormatLogFilename'],
  // A string constant: the error code a kernel read reports for an unregistered state key.
  '@ss200052/genhai-session-data': ['SESSION_STATE_UNREGISTERED'],
  '@ss200052/genhai-storage-domain': ['defineDomain'],
  '@ss200052/genhai-timeout': ['MAX_TIMER_DELAY_MS'],
  // Both operate only on the caller's subprocess service and handle; the module memoizes only the binary path.
  '@ss200052/genhai-util-ripgrep': ['readRipgrepLines', 'spawnRipgrep'],
  '@ss200052/schemastery': ['default'],
} as const satisfies HostDependencyExports

/** Runtime exports that require every consumer to resolve the provider's shared peer instance. */
const PEER_REQUIRED_HOST_EXPORTS = {
  // A native group registers its children in the running Loader’s entry tree.
  '@ss200052/cordis-plugin-loader': ['Group'],
  // Agent notifications must use the installed Agent and scope dispatch implementation.
  '@ss200052/genhai-agent': ['emitAgentEvent'],
  // File queries and launches use the Host's installed desktop integration.
  '@ss200052/genhai-native-command': [
    'canOpenNativePath', 'nativeFileManager', 'nativeFileApplications', 'openNativeFileApplication',
    'openNativeAssociatedPath', 'revealNativePath',
  ],
  // Profile settings must match the installed Node provider's configuration schema.
  '@ss200052/genhai-ptc-runtime-node/configuration': ['resolvePersistentExecution'],
  // CUA mounts the installed provider and shares registry error classes with PTC.
  '@ss200052/genhai-ptc-runtime-node': ['default'],
  '@ss200052/genhai-tool-registry-ptc': ['PtcToolRegistry'],
  // CUA checks UserQuestionError and preserves AttachmentError from image admission; longEdgeDimensions is pure
  // arithmetic that rides the same peer.
  '@ss200052/genhai-attachment': ['admitEncodedImages', 'longEdgeDimensions'],
  '@ss200052/genhai-user-questions': ['UserQuestionError'],
  // The tool registry and every subclass rely on `instanceof` against one HarnessError class.
  '@ss200052/genhai-error': ['HarnessError'],
  // The Remote plugin uses the injected credential service; its key helper follows that peer.
  '@ss200052/genhai-credentials': ['credentialKey'],
  // The two login issuers share the directory's display fields and requested browser hints.
  '@ss200052/genhai-device-hub/identity': ['newDeviceId', 'readBrowserDeviceDetails', 'BROWSER_DEVICE_HINTS'],
  // `instanceof` checks need the translator's own class instance.
  '@ss200052/genhai-experimental-translator': ['TranslationError'],
  // Stateless; a safe classification would turn the forge panel's forge and worktree peers into dependencies.
  '@ss200052/genhai-experimental-forge': ['changeRequestKey'],
  '@ss200052/genhai-experimental-worktree': ['generatedWorktreeName', 'CREATED_RECORD', 'createdWorktreeSchema'],
  // Stateless; the injected WebServer remains a peer. The adaptive directory picker's boot resolution hands only a
  // scalar address text to isLoopbackHost, a pure predicate; it shares no WebServer instance through it.
  '@ss200052/genhai-host-webserver': ['isLoopbackHost', 'normalizeBindAddress'],
  // A server saved from the Connectors form must match the installed MCP manager's server row schema.
  '@ss200052/genhai-mcp-manager/server': ['Config'],
  // The IM bot page maps connector failures with `instanceof ImConnectorError`; Status is a stateless constant of the
  // IM core peer the connector already requires.
  '@ss200052/genhai-im-connector': ['ImConnectorError'],
  '@ss200052/cordis-plugin-im-core': ['Status'],
  // The forge panel matches ctx.fs failures with `instanceof FsError`.
  '@ss200052/genhai-fs': ['FsError'],
  '@ss200052/genhai-scope': ['carrierKeyOf', 'createScope', 'scopeChainOf', 'scopeOf', 'scopeTarget'],
  // The ss200052 chat importer writes its seed header with the installed Session format version.
  // The side conversation's log offsets follow the installed Session log's event validation.
  // The Session Store declares the definition package as a peer: it checks, folds, and forks logs with the installed copy.
  '@ss200052/genhai-session': [
    'SESSION_FORMAT_VERSION', 'SessionLogOffset',
    'MESSAGE_PROJECTION_EVENT_TYPES', 'SessionSeq', 'assertSourceEventReferences', 'checkSessionLog',
    'deriveEventMessage', 'needsInheritedSeedMarker', 'validateSessionEventData', 'validateSurfaceMetadata',
  ],
  // appendPluginRecord writes through the Session class's private log; pluginRecordOf is stateless.
  // The ss200052 chat importer validates its seed with the installed Session log validation before storing it.
  '@ss200052/genhai-session-store': ['appendPluginRecord', 'pluginRecordOf', 'validateSessionLog'],
  '@ss200052/genhai-session-persistence': ['SessionPersistenceNotFoundError'],
  // The side conversation's fork matches a missing source with `instanceof` against the installed query's error class.
  '@ss200052/genhai-session-query': ['SessionQueryError'],
  // Imported titles follow the installed title service's normalization.
  '@ss200052/genhai-session-title': ['normalizeSessionTitle'],
  // Error classes have instance identity; CUA and Liveshare throw the registry's own copy so `instanceof` against it matches.
  '@ss200052/genhai-tools': ['defineTool', 'ToolArgsError', 'ToolContextUnavailableError', 'RUN_CODE_NAME'],
  // Readers recognize a deadline's TimeoutReason only by `instanceof` against their own copy.
  '@ss200052/genhai-timeout': ['deadline', 'timeoutOf'],
  // Imported web tool results must render exactly like the installed web tools' results and cards.
  '@ss200052/genhai-tool-web': ['fetchMetaFromValue', 'formatFetchOutput', 'formatSearchOutput', 'searchMetaFromValue'],
} as const satisfies HostDependencyExports

/** Exact import specifier to reviewed runtime exports. */
type HostDependencyExports = Readonly<Record<string, readonly string[]>>

/** Complete configurable input to package dependency classification. */
export interface PackageDependencyPolicy {
  readonly clientFaceInclude: readonly string[]
  readonly clientFaceExclude: readonly string[]
  readonly hostPackages: readonly string[]
  readonly requiredServicePeers?: Readonly<Record<string, readonly string[]>>
  readonly configurationOnlyDevDependencies: Readonly<Record<string, readonly string[]>>
  readonly bundledHostImports: Readonly<Record<string, readonly string[]>>
  readonly duplicateSafePackages?: readonly string[]
  readonly safeHostDependencyExports: HostDependencyExports
  readonly peerRequiredHostExports: HostDependencyExports
}

/** Repository dependency policy consumed by verification and benchmarking. */
export const PACKAGE_DEPENDENCY_POLICY: PackageDependencyPolicy = {
  clientFaceInclude: CLIENT_FACE_INCLUDE,
  clientFaceExclude: CLIENT_FACE_EXCLUDE,
  hostPackages: HOST_DEPENDENCY_PACKAGES,
  requiredServicePeers: REQUIRED_SERVICE_PEERS,
  configurationOnlyDevDependencies: CONFIGURATION_ONLY_DEV_DEPENDENCIES,
  bundledHostImports: BUNDLED_HOST_IMPORTS,
  duplicateSafePackages: DUPLICATE_SAFE_PACKAGES,
  safeHostDependencyExports: SAFE_HOST_DEPENDENCY_EXPORTS,
  peerRequiredHostExports: PEER_REQUIRED_HOST_EXPORTS,
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Whether a package manifest declares a dynamically loaded Client entry. */
export function hasClientDeclaration(genhaiField: unknown): boolean {
  return isRecord(genhaiField) && Object.hasOwn(genhaiField, 'client')
}
