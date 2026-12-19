/** Shared names for the desktop Platform bridge. */
/** Private desktop channels; the Platform renderer receives bootstrap and locale updates. */
export const PLATFORM_IPC = {
  bootstrap: 'genhai-platform:bootstrap',
  localeChanged: 'genhai-platform:locale-changed',
  open: 'genhai-platform:open',
  bounds: 'genhai-platform:bounds',
  close: 'genhai-platform:close',
} as const

/** Resolved Platform language; Desktop resolves the system preference before sending it. */
export type PlatformLocale = 'en_US' | 'zh_CN'
