/** The SDK app bundle's declared profile patch. */

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { parseEntryYaml } from '@ss200052/cordis-plugin-include'

describe('genhai-sdk-app bundle', () => {
  it('enables plugin management while keeping JSON-RPC dependencies stable until restart', () => {
    const root = fileURLToPath(new URL('..', import.meta.url))
    const manifest = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as {
      dependencies?: Record<string, string>
      genhai?: { bundle?: { patch?: string } }
    }
    expect(manifest.genhai?.bundle?.patch).toBe('./cordis.patch.yml')
    expect(manifest.dependencies).toHaveProperty('@ss200052/genhai-sdk-jsonrpc-server')
    expect(manifest.dependencies).toHaveProperty('@ss200052/genhai-schedule')
    const patches = parseEntryYaml(readFileSync(resolve(root, manifest.genhai!.bundle!.patch!), 'utf8')) as Array<{ id?: string; disabled?: boolean; insert?: Array<{ id?: string; inject?: string[]; name?: string }> }>
    expect(patches.find(patch => patch.id === 'hmr')).toMatchObject({ disabled: true })
    expect(patches.find(patch => patch.id === 'tool-plugin-manager')).toMatchObject({ disabled: false })
    expect(patches.find(patch => patch.id === 'session-title-llm')).toMatchObject({ disabled: true })
    expect(patches.find(patch => patch.id === 'system-prompt')).toMatchObject({
      config: { personaPrefix: 'You are a coding agent powered by the {{model}} model.' },
    })
    const rows = patches.flatMap(patch => patch.insert ?? [])
    expect(rows.find(row => row.id === 'progress-updates')?.name).toBe('@ss200052/genhai-progress-updates')
    expect(rows.find(row => row.id === 'sdk-app-startup')?.name).toBe('@ss200052/genhai-sdk-app')
    expect(rows.find(row => row.id === 'sdk-jsonrpc-server')?.inject).toEqual(['sdkAppStartup', 'loader'])
  })
})
