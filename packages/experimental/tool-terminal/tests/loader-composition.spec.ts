import { executeToolFixture } from '@ss200052/genhai-tool-testkit'
import * as NativeToolRegistry from '@ss200052/genhai-tool-registry-native'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { createDetachedSession, unsupportedModel, provideWorkingDirectoryFixture, unsupportedInbox, registerTestAgent } from '@ss200052/genhai-agent-loop-testkit'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import { Context } from '@ss200052/cordis'
import Loader from '@ss200052/cordis-plugin-loader'
import Include from '@ss200052/cordis-plugin-include'
import { brandString } from '@ss200052/genhai-brand'
import type { ToolCallId } from '@ss200052/genhai-llm'
import { type SessionId } from '@ss200052/genhai-session'
import AgentRegistry from '@ss200052/genhai-agent'
import type { Agent } from '@ss200052/genhai-agent'
import SystemPrompt from '@ss200052/genhai-system-prompt'
import ToolRuntime from '@ss200052/genhai-tools'
import TerminalSessionService from '@ss200052/genhai-terminal'
import SandboxProvider from '@ss200052/genhai-sandbox'
import type { ConfinedArgv, SandboxPolicy } from '@ss200052/genhai-sandbox'
import SandboxPolicyService from '@ss200052/genhai-sandbox-policy'
import PersistedSessionDataService from '@ss200052/genhai-session-data-persisted'
import SessionProjectionRegistry from '@ss200052/genhai-session-projection'
import LocalSubprocessRuntime from '@ss200052/genhai-subprocess-local'
import * as TerminalLocal from '@ss200052/genhai-terminal-bash'
import * as ToolPty from '@ss200052/genhai-tool-terminal'

let root: string | undefined
let context: Context | undefined

afterEach(async () => {
  await context?.fiber.dispose()
  context = undefined
  if (root !== undefined) await rm(root, { recursive: true, force: true })
  root = undefined
})

class PassthroughSandbox extends SandboxProvider {
  async confine(argv: readonly string[], _policy: SandboxPolicy): Promise<ConfinedArgv> {
    return { argv: [...argv], enforcement: 'full', denialSignatures: [], runnerFailureRules: [] }
  }
}

async function agent(ctx: Context): Promise<Agent> {
  const scope = ctx.plugin(() => {})
  const id = brandString<SessionId>('pty-loader-agent')
  const session = await createDetachedSession(ctx, { id })
  const value: Agent = {
    id, options: {}, session, model: unsupportedModel(),
    inbox: unsupportedInbox(),
    status: 'idle',
    ctx: scope.ctx,
    send: () => {},
    followup: () => {}, steer: () => {}, inject: () => {}, cancel() {},
    runMaintenance: job => job(new AbortController().signal),
    whenIdle: () => Promise.resolve(),
  }
  await registerTestAgent(ctx, value)
  return value
}

function resultText(result: { content: { type: string; text?: string }[] }): string {
  return result.content.filter(block => block.type === 'text').map(block => block.text).join('')
}

const suite = process.platform === 'linux' || process.platform === 'darwin' ? describe : describe.skip

suite('terminal real Loader composition through cordis.yml', () => {
  it('boots cordis.yml and preserves shell state across real tool calls', async () => {
    root = await mkdtemp(join(tmpdir(), 'genhai-pty-loader-'))
    const configPath = join(root, 'cordis.yml')
    await writeFile(configPath, [
      "- name: '@ss200052/genhai-agent'",
      "- name: '@ss200052/genhai-system-prompt'",
      "- name: '@ss200052/genhai-tools'",
      "- name: '@ss200052/genhai-tool-registry-native'",
      "- name: '@ss200052/genhai-terminal'",
      "- name: '@ss200052/genhai-test-sandbox'",
      "- name: '@ss200052/genhai-session-data-persisted'",
      "- name: '@ss200052/genhai-session-projection'",
      "- name: '@ss200052/genhai-sandbox-policy'",
      '  config:',
      '    mode: danger-full-access',
      `    workspaceRoot: ${JSON.stringify(root)}`,
      "- name: '@ss200052/genhai-subprocess-local'",
      "- name: '@ss200052/genhai-terminal-bash'",
      '  config:',
      '    pollIntervalMs: 10',
      '    exactProbeAfterMs: 20',
      '    idleSilenceMs: 250',
      '    handoffGraceMs: 250',
      '    timeoutMs: 2000',
      '    disposeGraceMs: 500',
      "- name: '@ss200052/genhai-tool-terminal'",
      '',
    ].join('\n'))

    context = new Context()

    provideWorkingDirectoryFixture(context)
    context.baseUrl = pathToFileURL(root).href + '/'
    await context.plugin(Loader)
    context.loader.builtins.include = Include
    const modules = new Map<string, unknown>([
      ['@ss200052/genhai-agent', AgentRegistry],
      ['@ss200052/genhai-system-prompt', SystemPrompt],
      ['@ss200052/genhai-tools', ToolRuntime],
      ['@ss200052/genhai-tool-registry-native', NativeToolRegistry],
      ['@ss200052/genhai-terminal', TerminalSessionService],
      ['@ss200052/genhai-test-sandbox', PassthroughSandbox],
      ['@ss200052/genhai-session-data-persisted', PersistedSessionDataService],
      ['@ss200052/genhai-session-projection', SessionProjectionRegistry],
      ['@ss200052/genhai-sandbox-policy', SandboxPolicyService],
      ['@ss200052/genhai-subprocess-local', LocalSubprocessRuntime],
      ['@ss200052/genhai-terminal-bash', TerminalLocal],
      ['@ss200052/genhai-tool-terminal', ToolPty],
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
    const spawn = await executeToolFixture(context, {
      signal, callId: brandString<ToolCallId>('spawn'), name: 'terminal_open', arguments: { type: 'shell', name: 'main', cwd: root }, agent: owner,
    })
    expect(resultText(spawn)).toContain('started terminal session pty-1 (main)')

    await executeToolFixture(context, {
      signal, callId: brandString<ToolCallId>('state'), name: 'terminal_send', arguments: { sessionId: 'pty-1', text: 'export KEEP=loader; cd /' }, agent: owner,
    })
    const read = await executeToolFixture(context, {
      signal, callId: brandString<ToolCallId>('read'), name: 'terminal_send', arguments: { sessionId: 'pty-1', text: 'printf "cwd=%s keep=%s\\n" "$PWD" "$KEEP"' }, agent: owner,
    })
    expect(resultText(read)).toContain('cwd=/ keep=loader')
    expect(context.terminals.list(owner)).toHaveLength(1)
  }, 15_000)
})
