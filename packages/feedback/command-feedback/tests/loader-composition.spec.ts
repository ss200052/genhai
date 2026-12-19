import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Context } from '@ss200052/cordis'
import Loader from '@ss200052/cordis-plugin-loader'
import Include from '@ss200052/cordis-plugin-include'
import PersistedSessionDataService from '@ss200052/genhai-session-data-persisted'
import SessionProjectionRegistry from '@ss200052/genhai-session-projection'
import AgentRegistry from '@ss200052/genhai-agent'
import type { Agent, AgentStatus } from '@ss200052/genhai-agent'
import CommandRuntime from '@ss200052/genhai-commands'
import { type SessionId } from '@ss200052/genhai-session'
import SessionStore from '@ss200052/genhai-session-store'
import * as CommandFeedback from '@ss200052/genhai-command-feedback'
import { getOrCreateAnonymousUserId } from '@ss200052/genhai-anonymous-user-id'
import { createLiveSession, unsupportedModel, unsupportedInbox, registerTestAgent } from '@ss200052/genhai-agent-loop-testkit'
import { brandString } from '@ss200052/genhai-brand'

let root: string | undefined
let context: Context | undefined

afterEach(async () => {
  await context?.fiber.dispose()
  context = undefined
  if (root !== undefined) await rm(root, { recursive: true, force: true })
  root = undefined
  vi.unstubAllEnvs()
})

/** Register one idle agent over a store-owned session, as an app's spine does. */
async function agent(ctx: Context): Promise<Agent> {
  const scope = ctx.plugin(() => {})
  const id = brandString<SessionId>('feedback-loader-agent')
  const session = await createLiveSession(ctx, { id })
  let status: AgentStatus = 'idle'
  const value: Agent = {
    id,
    options: {},
    session,
    model: unsupportedModel(),
    inbox: unsupportedInbox(),
    ctx: scope.ctx,
    get status() { return status },
    send: () => {},
    followup: () => {},
    steer: () => {},
    inject: () => {},
    cancel() { status = 'idle' },
    runMaintenance: task => task(new AbortController().signal),
    whenIdle: () => Promise.resolve(),
  }
  await registerTestAgent(ctx, value)
  return value
}

describe('/feedback real Loader composition through cordis.yml', () => {
  it('boots cordis.yml and records feedback without model-visible output', async () => {
    root = await mkdtemp(join(tmpdir(), 'genhai-command-feedback-loader-'))
    vi.stubEnv('GENHAI_HOME', root)
    const configPath = join(root, 'cordis.yml')
    await writeFile(configPath, [
      "- name: '@ss200052/genhai-session-data-persisted'",
      "- name: '@ss200052/genhai-session-projection'",
      "- name: '@ss200052/genhai-agent'",
      "- name: '@ss200052/genhai-session-projection'",
      "- name: '@ss200052/genhai-session-store'",
      "- name: '@ss200052/genhai-commands'",
      "- name: '@ss200052/genhai-command-feedback'",
      '',
    ].join('\n'))

    context = new Context()
    context.baseUrl = pathToFileURL(root).href + '/'
    await context.plugin(Loader)
    context.loader.builtins.include = Include
    const modules = new Map<string, unknown>([
      ['@ss200052/genhai-session-data-persisted', PersistedSessionDataService],
      ['@ss200052/genhai-session-projection', SessionProjectionRegistry],
      ['@ss200052/genhai-agent', AgentRegistry],
      ['@ss200052/genhai-session-projection', SessionProjectionRegistry],
      ['@ss200052/genhai-session-store', SessionStore],
      ['@ss200052/genhai-commands', CommandRuntime],
      ['@ss200052/genhai-command-feedback', CommandFeedback],
    ])
    context.loader.internal = {
      version: 'v2',
      async import(specifier: string) {
        if (!modules.has(specifier)) throw new Error(`unexpected Loader import: ${specifier}`)
        return modules.get(specifier)
      },
    } as unknown as NonNullable<typeof context.loader.internal>
    await context.loader.create({ name: 'cordis:include', config: { path: pathToFileURL(configPath).href } })
    await context.loader.await()

    const owner = await agent(context)
    const signal = new AbortController().signal

    // Discoverable through the composed registry, as a UI adapter finds it.
    expect(context.commands.list(owner).map(command => command.name)).toContain('feedback')

    const accepted = await context.commands.execute(owner, '/feedback the diff view is unreadable', [], signal)
    const userId = getOrCreateAnonymousUserId({ env: { GENHAI_HOME: root } })
    expect(accepted?.result).toEqual({
      kind: 'success',
      text: `Feedback recorded for session feedback-loader-agent\nAnonymous user: ${userId}.`,
    })
    const rejected = await context.commands.execute(owner, '/feedback', [], signal)
    expect(rejected?.result).toEqual({
      kind: 'error',
      text: 'Feedback text is required. Usage: /feedback <text>',
    })

    // The domain event owns the payload; generic command bookkeeping omits it.
    expect(owner.session.snapshotEvents().map(event => event.type))
      .toEqual(['command/run', 'feedback/record', 'command/done', 'command/run', 'command/done'])
    const run = owner.session.snapshotEvents().find(event => event.type === 'command/run')
    expect(run?.type === 'command/run' && Object.hasOwn(run.data, 'args')).toBe(false)
    const feedback = owner.session.snapshotEvents().find(event => event.type === 'feedback/record')
    expect(feedback?.type === 'feedback/record' && feedback.data.text).toBe('the diff view is unreadable')
    expect(JSON.stringify(owner.session.snapshotEvents()).match(/the diff view is unreadable/gu)).toHaveLength(1)

    // Nothing reached the model.
    expect(owner.session.deriveMessages()).toEqual([])
    expect(owner.session.surface.nodes).toEqual([])
  })
})
