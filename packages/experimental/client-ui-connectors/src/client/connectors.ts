/** The official connectors the Connectors tab offers, in display order. */

/** Dictionary prefix of one connector's title and description: its package name without the scope prefix. */
export type ConnectorId = 'feishu' | 'wecom' | 'dingtalk' | 'tencent-meeting' | 'notion' | 'tencent-docs' | 'linear'

/** One official connector bundle. */
export interface Connector {
  /** Dictionary prefix of its title and description. */
  readonly id: ConnectorId
  /** npm package name of its bundle, released with GENHAI at the same version. */
  readonly packageName: string
}

/** Every official connector, in display order. */
export const CONNECTORS: readonly Connector[] = [
  { id: 'feishu', packageName: '@ss200052/genhai-feishu' },
  { id: 'wecom', packageName: '@ss200052/genhai-wecom' },
  { id: 'dingtalk', packageName: '@ss200052/genhai-dingtalk' },
  { id: 'tencent-meeting', packageName: '@ss200052/genhai-tencent-meeting' },
  { id: 'notion', packageName: '@ss200052/genhai-notion' },
  { id: 'tencent-docs', packageName: '@ss200052/genhai-tencent-docs' },
  { id: 'linear', packageName: '@ss200052/genhai-linear' },
]
