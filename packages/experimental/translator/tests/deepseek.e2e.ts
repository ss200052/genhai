/** Explicitly enabled billed Flash smoke through the actual native official provider. */
import type { ModuleLoaderV2 } from '@ss200052/cordis-plugin-loader'
import { boot } from '@ss200052/genhai-app-boot'
import LlmRuntime from '@ss200052/genhai-llm'
import { type SessionId } from '@ss200052/genhai-session'
import SessionStore from '@ss200052/genhai-session-store'
import * as JsonlPersistence from '@ss200052/genhai-session-persistence-jsonl'
import * as Official from '@ss200052/genhai-llm-deepseek-api-key'
import DeepSeekAuth from '@ss200052/genhai-deepseek-auth'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import Translator from '../src/index.ts'
import { brandString } from '@ss200052/genhai-brand'
import { createLiveSession, MemorySessionDataService } from '@ss200052/genhai-agent-loop-testkit'

const enabled = process.env.GENHAI_TRANSLATION_DEEPSEEK_LIVE === '1' && (process.env.DEEPSEEK_API_KEY?.length ?? 0) > 0

it.skipIf(!enabled)('translates a small independent billed query with exact Flash and thinking off', async () => {
  const root = await mkdtemp(join(tmpdir(), 'genhai-paid-translation-live-'))
  const previousHome = process.env.GENHAI_HOME
  process.env.GENHAI_HOME = root
  let close: (() => Promise<void>) | undefined
  try {
    const configPath = join(root, 'cordis.yml')
    await writeFile(configPath, JSON.stringify([
      { id: 'llm', name: '@ss200052/genhai-llm' },
      { id: 'sessions', name: '@ss200052/genhai-session-store' },
      { id: 'storage', name: '@ss200052/genhai-session-persistence-jsonl', config: { root: join(root, 'sessions'), compression: 'none' } },
      { id: 'deepseek-auth', name: '@ss200052/genhai-deepseek-auth' },
      { id: 'official-live-owner', name: '@ss200052/genhai-llm-deepseek-api-key' },
      { id: 'translator', name: '@ss200052/genhai-experimental-translator', config: { deepseekMaxOutputTokens: 128 } },
    ]))
    const modules = new Map<string, unknown>([
      ['@ss200052/genhai-llm', LlmRuntime], ['@ss200052/genhai-session-store', SessionStore],
      ['@ss200052/genhai-session-persistence-jsonl', JsonlPersistence],
      ['@ss200052/genhai-deepseek-auth', DeepSeekAuth],
      ['@ss200052/genhai-llm-deepseek-api-key', Official], ['@ss200052/genhai-experimental-translator', Translator],
    ])
    const ctx = await boot('paid-translation-live', configPath, [], (host) => {
      const source: ModuleLoaderV2 = {
        version: 'v2', loadCache: new Map(),
        async import(specifier) {
          if (!modules.has(specifier)) throw new Error(`Unexpected live fixture import: ${specifier}`)
          return modules.get(specifier)
        },
        register(): never { throw new Error('Unexpected module hook registration') },
        getOrCreateModuleJob(): never { throw new Error('Unexpected module job creation') },
        resolveSync(): never { throw new Error('Unexpected synchronous module resolution') },
        load(): never { throw new Error('Unexpected module load') },
      }
      host.loader.internal = source
    })
    close = async () => { await ctx.fiber.dispose() }
    await ctx.plugin(MemorySessionDataService)
    const session = await createLiveSession(ctx, { id: brandString<SessionId>('paid-live-translation'), meta: { cwd: root } })
    await using _writer = await ctx.sessionPersistence.create(session.header)
    expect(await ctx.translator.availableProviders()).toContain('deepseek-official')
    const result = await ctx.translator.translate(ctx.translator.resolve({ provider: 'deepseek-official', text: 'Hello world.',
      targetLanguage: 'zh', sourceLanguage: 'en', sessionId: session.id }))
    expect(result).toContain('世界')
    expect(session.deriveMessages()).toEqual([])
    await using reader = await ctx.sessionPersistence.open(session.id, 'read')
    const events = (await reader.read()).events
    expect(events).toHaveLength(2)
    expect(events[0]).toMatchObject({ type: 'plugin:translator/request', ignorable: true,
      data: { provider: 'deepseek-official', metadata: { modelRequest: { config: {
        provider: 'deepseek-official', model: 'deepseek-flash', reasoningEffort: 'off', maxTokens: 128,
      } } } },
    })
    expect(events[1]).toMatchObject({ type: 'plugin:translator/result', ignorable: true, data: { requestSeq: 0, text: result } })
  } finally {
    await close?.()
    if (previousHome === undefined) Reflect.deleteProperty(process.env, 'GENHAI_HOME')
    else process.env.GENHAI_HOME = previousHome
    await rm(root, { recursive: true, force: true })
  }
})
