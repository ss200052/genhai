import AgentRegistry from '@ss200052/genhai-agent'
import { createUserMessage } from '@ss200052/genhai-llm'
import { afterEach, describe, expect, it } from 'vitest'
import { Context } from '@ss200052/cordis'
import LlmRuntime from '@ss200052/genhai-llm'
import * as Llmss200052 from '@ss200052/genhai-llm-deepseek-api-key'
import DeepSeekAuth from '@ss200052/genhai-deepseek-auth'
import { type SessionId } from '@ss200052/genhai-session'
import SessionStore from '@ss200052/genhai-session-store'
import SessionTitleService from '@ss200052/genhai-session-title'
import PersistedSessionDataService from '@ss200052/genhai-session-data-persisted'
import SessionProjectionRegistry from '@ss200052/genhai-session-projection'
import { createLiveSession } from '@ss200052/genhai-agent-loop-testkit'
import * as FirstMessageTitleProvider from '@ss200052/genhai-session-title-first-prompt-llm'
import { brandString } from '@ss200052/genhai-brand'

const contexts: Context[] = []

afterEach(async () => {
  await Promise.all(contexts.splice(0).map(ctx => ctx.fiber.dispose()))
})

describe.skipIf(!process.env.DEEPSEEK_API_KEY)('first-prompt title provider with real ss200052 API', () => {
  it('replaces the fallback with a short model title', async () => {
    const ctx = new Context()
    contexts.push(ctx)
    await ctx.plugin(LlmRuntime)
    await ctx.plugin(DeepSeekAuth)
    await ctx.plugin(Llmss200052, { thinking: 'disabled' })
    await ctx.plugin(SessionStore)
    await ctx.plugin(PersistedSessionDataService)
    await ctx.plugin(SessionProjectionRegistry)
    await ctx.plugin(AgentRegistry)
    await ctx.plugin(SessionTitleService, {
      fallbackMaxWords: 5,
      fallbackMaxBytes: 40,
      maxTitleBytes: 80,
    })
    await ctx.plugin(FirstMessageTitleProvider, {
      targetWords: 5,
      targetCjkCharacters: 10,
      maxInputBytes: 4_096,
      maxOutputTokens: 64,
      timeoutMs: 60_000,
      provider: 'deepseek-official',
      model: 'deepseek-v4-flash',
    })
    const session = await createLiveSession(ctx, { id: brandString<SessionId>('real-title-provider') })
    session.append('turn/start', {
      turn: 1,
    })
    const message = session.append('user/message', createUserMessage({
      content: [{ type: 'text', text: 'Explain why append-only logs make session titles durable.' }],
      source: { kind: 'user' },
    }), { surfaceOp: 'append' })

    const title = await ctx.sessionTitle.refresh(session)

    expect(title).toMatchObject({
      messageSeqs: [message.seq],
      source: {
        kind: 'provider',
        provider: 'session-title-first-prompt-llm',
        model: { provider: 'deepseek-official', model: 'deepseek-v4-flash' },
      },
    })
    expect(title?.title.length).toBeGreaterThan(0)
    expect(Buffer.byteLength(title?.title ?? '', 'utf8')).toBeLessThanOrEqual(80)
  })
})
