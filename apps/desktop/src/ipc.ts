import type { DesktopFileActions } from '@ss200052/genhai-client-ui-file-actions/types'
/** Typed preload operations exposed only by the Electron shell. */

export type { DesktopChannelState, DesktopChannelChangeResult } from '@ss200052/genhai-client-ui-settings-general/types'
import type { DesktopChannelBridge, DesktopChannelState } from '@ss200052/genhai-client-ui-settings-general/types'
import type { DesktopKeyboardApi, DesktopShortcutsApi } from '@ss200052/genhai-client-shortcuts/protocol'
import type { IpcMainInvokeEvent } from 'electron'
import type { DesktopBrowserBridge } from '@ss200052/genhai-client-ui-sidebar-browser/types'
import type { DesktopFileDrag } from '@ss200052/genhai-util-file-drag'
import type { SharedTextureClientExport } from '@ss200052/genhai-shared-texture/types'

/** IPC channel names kept private to the desktop application bundle. */
export const DESKTOP_IPC = {
  fileSave: 'genhai-desktop:file-save',
  clipboardImageRead: 'genhai-desktop:clipboard-image-read',
  shortcutsInput: 'genhai-desktop:shortcuts-input',
  shortcutsCloseWindow: 'genhai-desktop:shortcuts-close-window',
  shortcutsGet: 'genhai-desktop:shortcuts-get',
  shortcutsEdit: 'genhai-desktop:shortcuts-edit',
  shortcutsChanged: 'genhai-desktop:shortcuts-changed',
  shortcutsRecording: 'genhai-desktop:shortcuts-recording',
  boot: 'genhai-desktop:boot',
  enterWorkspace: 'genhai-desktop:enter-workspace',
  onboardingActive: 'genhai-desktop:onboarding-active',
  onboardingApiKey: 'genhai-desktop:onboarding-api-key',
  bootFailed: 'genhai-desktop:boot-failed',
  browserAcquire: 'genhai-desktop:browser-acquire',
  browserRelease: 'genhai-desktop:browser-release',
  browserOpenRequested: 'genhai-desktop:browser-open-requested',
  directoryPick: 'genhai-desktop:directory-pick',
  fileDragPrepare: 'genhai-desktop:file-drag-prepare',
  fileDragCancel: 'genhai-desktop:file-drag-cancel',
  fileDragStart: 'genhai-desktop:file-drag-start',
  fileDragRelease: 'genhai-desktop:file-drag-release',
  deviceInfo: 'genhai-desktop:device-info',
  localeBootstrap: 'genhai-desktop:locale-bootstrap',
  localeChanged: 'genhai-desktop:locale-changed',
  updatesChannelGet: 'genhai-desktop:updates-channel-get',
  updatesChannelSet: 'genhai-desktop:updates-channel-set',
  updatesChannelUnlock: 'genhai-desktop:updates-channel-unlock',
  updatesChannelChanged: 'genhai-desktop:updates-channel-changed',
  updatesStatus: 'genhai-desktop:updates-status',
  updatesOpen: 'genhai-desktop:updates-open',
  updatesPresentation: 'genhai-desktop:updates-presentation',
  nativeThemeSet: 'genhai-desktop:native-theme-set',
  windowFullscreen: 'genhai-desktop:window-fullscreen',
  windowsAppearance: 'genhai-desktop:windows-appearance',
  linuxMaximized: 'genhai-desktop:linux-maximized',
  linuxCaption: 'genhai-desktop:linux-caption',
  windowsMenu: 'genhai-desktop:windows-menu',
  terminalSelectAll: 'genhai-desktop:terminal-select-all',
  sharedTexture: 'genhai-desktop:shared-texture',
  sharedTextureImported: 'genhai-desktop:shared-texture-imported',
  sharedTextureReleased: 'genhai-desktop:shared-texture-released',
} as const

/** Desktop release update state rendered by desktop-owned UI. */
export type DesktopUpdatePreparationFailureKind = 'stop-failed' | 'tasks-changed' | 'tasks-unavailable' | 'fullscreen-timeout'

export interface DesktopUpdateState {
  readonly phase: 'idle' | 'checking' | 'available' | 'downloading' | 'verifying' | 'installing' | 'ready' | 'error'
  readonly version?: string
  readonly message?: string
  /** Main-owned diagnostics without subprocess output or credentials; hidden until expanded. */
  readonly technicalDetails?: string
  readonly percent?: number
  readonly failedOperation?: 'check' | 'download' | 'install' | 'configuration'
  /** Main-owned preparation cause; UI wording is selected by the active locale. */
  readonly preparationFailure?: DesktopUpdatePreparationFailureKind
  /** Current filesystem failure, independent of previous cache cleanup attempts. */
  readonly downloadFailure?: 'space' | 'permission' | 'busy'
}

/** Classified failure copy selected by the Web locale without exposing raw updater diagnostics. */
export type DesktopUpdateFailureKind =
  | 'configuration'
  | 'check'
  | 'check-network'
  | 'download'
  | 'download-network'
  | 'download-space'
  | 'download-permission'
  | 'download-busy'
  | 'install'
  | 'install-network'
  | 'stop-failed'
  | 'tasks-changed'
  | 'tasks-unavailable'
  | 'fullscreen-timeout'

/** Semantic status content; actions open main-process confirmation dialogs only. */
export interface DesktopUpdatePresentation {
  readonly phase: DesktopUpdateState['phase']
  readonly version?: string
  readonly percent?: number
  readonly failure?: DesktopUpdateFailureKind
  readonly configurationError?: DesktopChannelState['error']
}

/** Product documents cannot supply update versions, package URLs, or installation authorization. */
export interface GenhaiDesktopProductApi {
  readonly fileActions: DesktopFileActions
  readonly protocolVersion: 1
  readonly browser: DesktopBrowserBridge
  readonly fileDrag: DesktopFileDrag
  readonly keyboard: DesktopKeyboardApi
  readonly shortcuts: DesktopShortcutsApi
  /**
   * Local machine description for the feedback questionnaire.
   * @returns `name=value` fields separated by `; `, with no hostname, user name, or serial number.
   */
  deviceInfo(): Promise<string>
  /**
   * Textures the Desktop Host presents in this window; see {@link SharedTextureClientExport}. Desktop-internal: frame
   * forwarding consumes it for the document's whole life, so plugins use frame forwarding instead.
   */
  readonly textures: SharedTextureClientExport
  readonly updates: {
    readonly channels: DesktopChannelBridge
    status(): Promise<DesktopUpdatePresentation>
    open(): Promise<void>
    subscribe(listener: (state: DesktopUpdatePresentation) => void): () => void
  }
}

/** Scheme of Desktop-owned application documents. */
export const SCHEME = 'genhai-app'

/**
 * Reject IPC outside the allowed Desktop document origins.
 * @param event - IPC caller whose frame URL supplies the origin.
 * @param hostnames - Desktop document hosts allowed for this operation.
 */
export function assertDesktopSender(event: IpcMainInvokeEvent, hostnames: readonly string[]): void {
  const senderFrame = event.senderFrame
  if (senderFrame === null) throw new Error('genhai desktop: rejected IPC without a sender frame')
  const url = new URL(senderFrame.url)
  if (url.protocol !== `${SCHEME}:` || !hostnames.includes(url.hostname)) {
    throw new Error('genhai desktop: rejected IPC from an unowned renderer')
  }
}
