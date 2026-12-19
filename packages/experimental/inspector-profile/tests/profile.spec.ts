/** The optional Developer Tools bundle enables both inspectors, including fetch capture. */

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { parseEntryYaml } from '@ss200052/cordis-plugin-include'

describe('Inspector profile bundle', () => {
  it('publishes one layer containing both inspectors and the Statistics view', () => {
    const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
      publishConfig: { access: string }
      genhai: { bundle: { patch: string } }
      dependencies: Record<string, string>
    }
    expect(manifest.publishConfig.access).toBe('public')
    expect(manifest.genhai.bundle.patch).toBe('./cordis.patch.yml')
    expect(manifest.dependencies).toEqual({
      '@ss200052/genhai-experimental-client-ui-stats': 'workspace:*',
      '@ss200052/genhai-experimental-inspector': 'workspace:*',
      '@ss200052/genhai-client-ui-slot-inspector': 'workspace:*',
      '@ss200052/genhai-experimental-session-inspector': 'workspace:*',
    })
    expect(parseEntryYaml(readFileSync(new URL(`../${manifest.genhai.bundle.patch}`, import.meta.url), 'utf8'))).toEqual([{ insert: [
      {
        id: 'experimental-inspector', name: '@ss200052/genhai-experimental-inspector',
        disabled: false, config: { captureFetch: true },
      },
      { id: 'session-inspector', name: '@ss200052/genhai-experimental-session-inspector' },
      { id: 'client-ui-stats', name: '@ss200052/genhai-experimental-client-ui-stats' },
      { id: 'slot-inspector', name: '@ss200052/genhai-client-ui-slot-inspector' },
    ] }])
  })
})
