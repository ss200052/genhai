/** Invalid completed tool arguments from the ss200052 Messages adapter are retried under the default retry codes. */
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterEach, expect, it, vi } from 'vitest'
import { Context } from '@ss200052/cordis'
import { createUserMessage } from '@ss200052/genhai-llm'
import AgentLoop from '@ss200052/genhai-agent-loop'
import { mountAgentLoopTestDependencies } from '@ss200052/genhai-agent-loop-testkit'
import * as Llmss200052 from '@ss200052/genhai-llm-deepseek-api-key'
import DeepSeekAuth from '@ss200052/genhai-deepseek-auth'
import type { SessionId } from '@ss200052/genhai-session'
import { defineContentToolFixture } from '@ss200052/genhai-tool-testkit'
import { brandString } from '@ss200052/genhai-brand'
import * as Retry from '../src/index.ts'

const cleanups: (() => Promise<void>)[] = []
afterEach(async () => {
  const results = await Promise.allSettled(cleanups.splice(0).map(cleanup => cleanup()))
  vi.unstubAllEnvs()
  const failure = results.find(result => result.status === 'rejected')
  if (failure?.status === 'rejected') throw failure.reason
})

const start = { type: 'message_start', message: { id: 'msg', model: 'deepseek-v4-flash', usage: { input_tokens: 3, output_tokens: 0 } } }
const stop = (reason: string) => [
  { type: 'message_delta', delta: { stop_reason: reason }, usage: { output_tokens: 2 } },
  { type: 'message_stop' },
]
const toolUse = (partialJson: string) => [start,
  { type: 'content_block_start', index: 0, content_block: { type: 'tool_use', id: 'call_count', name: 'count', input: {} } },
  { type: 'content_block_delta', index: 0, delta: { type: 'input_json_delta', partial_json: partialJson } },
  { type: 'content_block_stop', index: 0 },
  ...stop('tool_use')]
const text = (value: string) => [start,
  { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } },
  { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: value } },
  { type: 'content_block_stop', index: 0 },
  ...stop('end_turn')]

/** Serve one scripted Messages SSE response per request, in order. */
async function messagesServer(responses: object[][]): Promise<{ url: string; requests: unknown[] }> {
  const requests: unknown[] = []
  const server = createServer((request, response) => {
    const chunks: Buffer[] = []
    request.on('data', (chunk: Buffer) => { chunks.push(chunk) })
    request.on('end', () => {
      requests.push(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      const events = responses[requests.length - 1] ?? text('unexpected extra request')
      response.writeHead(200, { 'content-type': 'text/event-stream' })
      response.end(events.map(event => `event: ${(event as { type: string }).type}\ndata: ${JSON.stringify(event)}\n\n`).join(''))
    })
  })
  await new Promise<void>((resolve) => { server.listen(0, '127.0.0.1', resolve) })
  cleanups.push(() => new Promise((resolve) => { server.close(() => { resolve() }) }))
  return { url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, requests }
}

it('retries invalid ss200052 tool arguments under the default retry codes and completes the turn', async () => {
  const server = await messagesServer([toolUse('{"tasks": [{"id": "probe"'), toolUse('{}'), text('counted once')])
  vi.stubEnv('DEEPSEEK_API_KEY', 'mock-key')
  const ctx = new Context()
  cleanups.push(() => ctx.fiber.dispose())
  await mountAgentLoopTestDependencies(ctx)
  await ctx.plugin(DeepSeekAuth)
  await ctx.plugin(Llmss200052, {
    baseURL: server.url,
    retryPolicy: { mode: 'normal', backoff: { initialDelayMs: 1, maxDelayMs: 1, jitterRatio: 0 } },
  })
  await ctx.plugin(Retry)
  await ctx.plugin(AgentLoop, {})
  let executions = 0
  ctx.effect(() => ctx.tools.register(defineContentToolFixture({
    name: 'count', description: 'Count executions', parameters: {},
    async execute() { executions++; return [{ type: 'text', text: 'counted' }] },
  })))
  const agent = await ctx.agentLoop.create(brandString<SessionId>('invalid-tool-arguments'), { provider: 'deepseek-official', model: 'deepseek-flash' })
  agent.followup(createUserMessage({ source: { kind: 'user' }, content: [{ type: 'text', text: 'count once' }] }))
  await agent.whenIdle()

  const events = agent.session.snapshotEvents()
  expect(server.requests).toHaveLength(3)
  expect(executions).toBe(1)
  const failures = events.filter(event => event.type === 'llm/retry').map(event => event.data.failure)
  expect(failures.map(failure => failure.code)).toEqual(['INVALID_TOOL_ARGUMENTS'])
  expect(failures[0]?.message).toMatch(/^Tool call "count": .*JSON.*\n\nReceived arguments:\n\{"tasks": \[\{"id": "probe"$/s)
  expect(events.filter(event => event.type === 'tool/result')).toHaveLength(1)
  expect(events.find(event => event.type === 'turn/end')).toMatchObject({ data: { reason: { kind: 'completed' } } })
})
