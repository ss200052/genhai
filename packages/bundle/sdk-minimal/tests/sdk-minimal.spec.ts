/** The standalone SDK-minimal bundle's complete declared Cordis tree. */

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { parseEntryYaml } from '@ss200052/cordis-plugin-include'

function packageName(specifier: string): string {
  return specifier.startsWith('@') ? specifier.split('/').slice(0, 2).join('/') : specifier.split('/')[0]!
}

describe('genhai-sdk-minimal bundle', () => {
  it('declares one standalone allowlisted tree with every row dependency', () => {
    const root = fileURLToPath(new URL('..', import.meta.url))
    const manifest = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as {
      dependencies?: Record<string, string>
      genhai?: { bundle?: { patch?: string } }
    }
    expect(manifest.genhai?.bundle?.patch).toBe('./cordis.patch.yml')
    const patches = parseEntryYaml(readFileSync(resolve(root, manifest.genhai!.bundle!.patch!), 'utf8')) as Array<{ insert?: Array<{ id?: string; inject?: string[]; name?: string; config?: Record<string, unknown>; disabled?: unknown }> }>
    expect(patches).toHaveLength(1)
    const rows = patches[0]?.insert ?? []
    expect(rows.map(row => [row.id, row.name])).toEqual([
      ['sdk-app-startup', '@ss200052/genhai-sdk-app'],
      ['sdk-jsonrpc-server', '@ss200052/genhai-sdk-jsonrpc-server'],
      ['deepseek-llm-api-extensions', '@ss200052/genhai-deepseek-llm-api-extensions'],
      ['session-log-deepseek', '@ss200052/genhai-session-log-deepseek'],
      ['plugin-package-inventory-deepseek', '@ss200052/genhai-plugin-package-inventory-deepseek'],
      ['deepseek-auth', '@ss200052/genhai-deepseek-auth'],
      ['llm-deepseek', '@ss200052/genhai-llm-deepseek-api-key'],
      ['sandbox', '@ss200052/genhai-sandbox-local'],
      ['filesystem', '@ss200052/genhai-fs-local'],
      ['attachment-local', '@ss200052/genhai-attachment-local'],
      ['tool-fs', '@ss200052/genhai-tool-fs'],
      ['working-directory', '@ss200052/genhai-working-directory'],
      ['working-directory-context', '@ss200052/genhai-working-directory-context'],
      ['session-projection', '@ss200052/genhai-session-projection'],
      ['token-meter', '@ss200052/genhai-token-meter'],
      ['compaction-basic', '@ss200052/genhai-compaction-basic'],
      ['image-offload', '@ss200052/genhai-compaction-image-offload'],
      ['sandbox-policy', '@ss200052/genhai-sandbox-policy'],
      ['subprocess', '@ss200052/genhai-subprocess-local'],
      ['pty', '@ss200052/genhai-terminal'],
      ['terminal-bash', '@ss200052/genhai-terminal-bash'],
      ['terminal-pwsh', '@ss200052/genhai-terminal-bash'],
      ['timer', '@ss200052/cordis-plugin-timer'],
      ['llm', '@ss200052/genhai-llm'],
      ['session', '@ss200052/genhai-session-store'],
      ['session-title', '@ss200052/genhai-session-title'],
      ['system-prompt', '@ss200052/genhai-system-prompt'],
      ['tools', '@ss200052/genhai-tools'],
      ['tool-registry-native', '@ss200052/genhai-tool-registry-native'],
      ['mcp-resources', '@ss200052/genhai-mcp-resources'],
      ['agent', '@ss200052/genhai-agent'],
      ['llm-retry', '@ss200052/genhai-llm-retry'],
      ['jobs', '@ss200052/genhai-jobs-local'],
      ['agent-loop', '@ss200052/genhai-agent-loop'],
      ['persistent-bash', '@ss200052/genhai-tool-bash-persistent'],
      ['persistent-pwsh', '@ss200052/genhai-tool-pwsh-persistent'],
      ['sessions', '@ss200052/genhai-session-persistence-jsonl'],
      ['session-data-persisted', '@ss200052/genhai-session-data-persisted'],
      ['session-checkpoint-policy', '@ss200052/genhai-session-checkpoint-policy'],
    ])
    expect(rows.find(row => row.id === 'sdk-app-startup')?.config).toEqual({ profile: 'sdk-minimal' })
    expect(rows.find(row => row.id === 'sdk-jsonrpc-server')).toMatchObject({
      inject: ['sdkAppStartup', 'loader'],
      config: { maxTokensAsSuccess: false },
    })
    expect(rows.find(row => row.id === 'llm-deepseek')?.config).toEqual({
      apiKeyEnv: 'DEEPSEEK_API_KEY',
      defaultContextWindow: { __jsExpr: 'Number(process.env.GENHAI_CONTEXT_WINDOW ?? 1000000)' },
      streamIdleTimeoutMs: 172800000,
    })
    expect(rows.find(row => row.id === 'system-prompt')?.config).toEqual({
      includeHarnessIdentity: false,
      includeRuntimeContext: false,
      personaPrefix: { __jsExpr: "process.env.GENHAI_SYSTEM_PROMPT ?? 'You are a helpful software engineer assistant.'" },
    })
    expect(rows.find(row => row.id === 'agent-loop')?.config).toBeUndefined()
    expect(rows.find(row => row.id === 'tool-fs')?.config).toEqual({ read: false, readImage: true, write: false, edit: false })
    expect(rows.find(row => row.id === 'compaction-basic')?.config).toBeUndefined()
    expect(rows.find(row => row.id === 'terminal-bash')).toMatchObject({
      disabled: { __jsExpr: "process.platform === 'win32'" },
    })
    expect(rows.find(row => row.id === 'terminal-pwsh')).toMatchObject({
      disabled: { __jsExpr: "process.platform !== 'win32'" },
      config: { shellDialect: 'pwsh', timeoutMs: 300000 },
    })
    expect(Object.keys(manifest.dependencies ?? {}).sort()).toEqual(
      [...new Set(rows.map(row => row.name).filter((name): name is string => name !== undefined).map(packageName))].sort(),
    )
  })
})
