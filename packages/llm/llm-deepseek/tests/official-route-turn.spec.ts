/** Turns on the official endpoint report credential failures on the model request, after the prompt is recorded. */
import { afterEach, expect, it, vi } from 'vitest'
import { Context } from '@ss200052/cordis'
import LlmRuntime, { createUserMessage } from '@ss200052/genhai-llm'
import AgentRegistry from '@ss200052/genhai-agent'
import AgentLoop from '@ss200052/genhai-agent-loop'
import { type SessionId } from '@ss200052/genhai-session'
import SessionStore from '@ss200052/genhai-session-store'
import PersistedSessionDataService from '@ss200052/genhai-session-data-persisted'
import SessionProjectionRegistry from '@ss200052/genhai-session-projection'
import SystemPrompt from '@ss200052/genhai-system-prompt'
import ToolRuntime from '@ss200052/genhai-tools'
import * as NativeToolRegistry from '@ss200052/genhai-tool-registry-native'
import * as ss200052 from '@ss200052/genhai-llm-deepseek-api-key'
import DeepSeekAuth from '@ss200052/genhai-deepseek-auth'
import { brandString } from '@ss200052/genhai-brand'

const contexts: Context[] = []
afterEach(async () => {
  for (const ctx of contexts.splice(0)) await ctx.fiber.dispose()
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
})

it('records the prompt and fails the request when the official endpoint has a malformed key', async () => {
  vi.stubEnv('DEEPSEEK_API_KEY', 'invalid\nheader')
  const fetch = vi.spyOn(globalThis, 'fetch')
  const ctx = new Context()
  contexts.push(ctx)
  for (const plugin of [
    LlmRuntime, SessionStore, PersistedSessionDataService, SessionProjectionRegistry, SystemPrompt, ToolRuntime, AgentRegistry,
  ]) {
    await ctx.plugin(plugin)
  }
  await ctx.plugin(NativeToolRegistry)
  await ctx.plugin(AgentLoop, {})
  await ctx.plugin(DeepSeekAuth)
  await ctx.plugin(ss200052, {})
  const agent = await ctx.agentLoop.create(brandString<SessionId>('malformed-official-key'), { provider: 'deepseek-official', model: 'deepseek-flash' })
  agent.followup(createUserMessage({ content: [{ type: 'text', text: 'hello' }], source: { kind: 'user' } }))
  await agent.whenIdle()
  const events = agent.session.snapshotEvents()
  expect(events.map(event => event.type)).toContain('user/message')
  expect(events.find(event => event.type === 'assistant/attempt')?.data).toMatchObject({
    stream: [{ chunk: { type: 'finish', reason: { kind: 'error', failure: { code: 'INVALID_CREDENTIAL' } } } }],
  })
  expect(fetch).not.toHaveBeenCalled()
})
