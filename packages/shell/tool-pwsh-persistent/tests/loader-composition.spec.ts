import { executeToolFixture } from '@ss200052/genhai-tool-testkit'
import * as NativeToolRegistry from '@ss200052/genhai-tool-registry-native'
import { spawnSync } from 'node:child_process'
import { MemorySessionDataService, createUnpublishedSession, unsupportedModel, provideWorkingDirectoryFixture, unsupportedInbox, registerTestAgent } from '@ss200052/genhai-agent-loop-testkit'
import { mkdtemp, realpath, rm, writeFile } from 'node:fs/promises'
import { release, tmpdir, version } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterEach, describe, expect, it, onTestFailed, vi } from 'vitest'
import { Context } from '@ss200052/cordis'
import Loader from '@ss200052/cordis-plugin-loader'
import Include from '@ss200052/cordis-plugin-include'
import type { ToolCallId } from '@ss200052/genhai-llm'
import { brandString } from '@ss200052/genhai-brand'
import { SESSION_FORMAT_VERSION, type SessionId } from '@ss200052/genhai-session'
import AgentRegistry from '@ss200052/genhai-agent'
import PersistedSessionDataService from '@ss200052/genhai-session-data-persisted'
import SessionProjectionRegistry from '@ss200052/genhai-session-projection'
import type { Agent } from '@ss200052/genhai-agent'
import TerminalSessionService from '@ss200052/genhai-terminal'
import type { TerminalWaitReason } from '@ss200052/genhai-terminal'
import * as TerminalBash from '@ss200052/genhai-terminal-bash'
import SandboxProvider from '@ss200052/genhai-sandbox'
import type { ConfinedArgv, SandboxPolicy } from '@ss200052/genhai-sandbox'
import SandboxPolicyService from '@ss200052/genhai-sandbox-policy'
import LocalSubprocessService from '@ss200052/genhai-subprocess-local'
import { resolvePwshPath } from '@ss200052/genhai-pwsh-local/src/resolve.ts'
import SystemPrompt from '@ss200052/genhai-system-prompt'
import ToolRegistry from '@ss200052/genhai-tools'
import * as ToolPwshPersistent from '@ss200052/genhai-tool-pwsh-persistent'
import { ReadinessTimeline, TIMELINE_HEADER } from './readiness-timeline.ts'

const pwshPath = resolvePwshPath()
const hasPwsh = spawnSync(
  pwshPath, ['-NoLogo', '-NoProfile', '-NonInteractive', '-Command', '$true'],
  { encoding: 'utf8' },
).status === 0

// The system conhost version identifies the host OS; Windows PTYs use node-pty's bundled
// OpenConsole, so that version does not identify the console rendering these sessions.
const HOST_FACTS_COMMAND = [
  '"pwsh $($PSVersionTable.PSVersion) PSReadLine $((Get-Module PSReadLine -ListAvailable | Sort-Object Version -Descending | Select-Object -First 1).Version)"',
  'if ($env:OS -eq \'Windows_NT\') { "system conhost (unused) $((Get-Item (Join-Path $env:SystemRoot \'System32\\conhost.exe\')).VersionInfo.FileVersion)" }',
].join('; ')

function hostFacts(): string {
  const probe = spawnSync(
    pwshPath, ['-NoLogo', '-NoProfile', '-NonInteractive', '-Command', HOST_FACTS_COMMAND],
    { encoding: 'utf8', timeout: 30_000 },
  )
  const shell = probe.status === 0
    ? probe.stdout.trim().split(/\r?\n/).join('; ')
    : `version probe failed: ${probe.error?.message ?? probe.stderr.trim()}`
  return [
    `host: ${process.platform} ${process.arch} ${release()} (${version()}); node ${process.version}`,
    `shell: ${pwshPath}; ${shell}`,
    process.platform === 'win32'
      ? 'conpty: node-pty bundled OpenConsole (useConptyDll=true)'
      : 'conpty: not applicable (POSIX PTY)',
  ].join('\n')
}

let root: string | undefined
let context: Context | undefined
let fixtureContext: Context | undefined

afterEach(async () => {
  vi.restoreAllMocks()
  await context?.fiber.dispose()
  context = undefined
  await fixtureContext?.fiber.dispose()
  fixtureContext = undefined
  if (root !== undefined) await rm(root, { recursive: true, force: true })
  root = undefined
})

class PassthroughSandbox extends SandboxProvider {
  async confine(argv: readonly string[], _policy: SandboxPolicy): Promise<ConfinedArgv> {
    return { argv: [...argv], enforcement: 'full', denialSignatures: [], runnerFailureRules: [] }
  }
}

async function agent(ctx: Context, fixtureCtx: Context, cwd: string): Promise<Agent> {
  const id = brandString<SessionId>('persistent-pwsh-loader-agent')
  const scope = ctx.plugin(() => {})
  const session = await createUnpublishedSession(fixtureCtx, {
    id, seed: [], header: { version: SESSION_FORMAT_VERSION, id, createdAt: 0, cwd, isSeeded: false },
  })
  const value: Agent = {
    id,
    options: {},
    session,
    model: unsupportedModel(),
    inbox: unsupportedInbox(),
    status: 'idle',
    ctx: scope.ctx,
    send: () => {},
    followup: () => {},
    steer: () => ({ outcome: Promise.resolve({ status: 'rejected' as const }) }),
    inject: () => {},
    cancel() {},
    runMaintenance: task => task(new AbortController().signal),
    whenIdle: () => Promise.resolve(),
  }
  await registerTestAgent(ctx, value)
  return value
}

function text(result: { content: { type: string; text?: string }[] }): string {
  return result.content.filter(block => block.type === 'text').map(block => block.text).join('')
}

describe.skipIf(!hasPwsh)('persistent pwsh through a real cordis.yml Loader composition', () => {
  it('preserves cwd and environment across calls', async () => {
    root = await realpath(await mkdtemp(join(tmpdir(), 'genhai-persistent-pwsh-loader-')))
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
      '    shellDialect: pwsh',
      '    pollIntervalMs: 10',
      '    exactProbeAfterMs: 20',
      // The silence tier keeps its product default; the case body records each
      // send's wait reason, which pins the controlled-prompt fast path directly
      // instead of relying on how long silence would take to settle.
      '    handoffGraceMs: 300',
      // promptTailGraceMs keeps its product default (0): the self-hosted Windows failures of
      // 2026-09-25..27 settled at the plain silence bound with the tolerance present and absent
      // alike, so it never applied there and would only lengthen a never-arriving-tail fallback.
      '    scrollbackLines: 20000',
      // The first call pays the full pwsh cold-start latency (spawn + .NET +
      // PSReadLine + Defender) inside the tool deadline; a 60s bound on the
      // fully loaded self-hosted Windows pool is exceeded often enough to
      // reset the session mid-test (2026-09-01, two runs ~62s each). 300s
      // matches the genhai-tool-pwsh-persistent product default; the
      // genhai-terminal-bash value bounds one send plus the complete startup
      // sequence, so it covers the same cold start (its 30s product default
      // would not).
      '    timeoutMs: 300000',
      '    disposeGraceMs: 500',
      "- name: '@ss200052/genhai-tool-pwsh-persistent'",
      '  config:',
      '    timeoutMs: 300000',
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
      ['@ss200052/genhai-tools', ToolRegistry],
      ['@ss200052/genhai-tool-registry-native', NativeToolRegistry],
      ['@ss200052/genhai-terminal', TerminalSessionService],
      ['@ss200052/genhai-test-sandbox', PassthroughSandbox],
      ['@ss200052/genhai-session-data-persisted', PersistedSessionDataService],
      ['@ss200052/genhai-session-projection', SessionProjectionRegistry],
      ['@ss200052/genhai-sandbox-policy', SandboxPolicyService],
      ['@ss200052/genhai-subprocess-local', LocalSubprocessService],
      ['@ss200052/genhai-terminal-bash', TerminalBash],
      ['@ss200052/genhai-tool-pwsh-persistent', ToolPwshPersistent],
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

    const terminals = context.terminals
    const startSend = terminals.startSend.bind(terminals)
    // A send that lost the controlled-prompt fast path settles as inferred_idle
    // after the silence tier, so recording why every send settled detects that
    // regression immediately instead of through accumulated wall-clock. The
    // timeline records what the session observed on the way there — every pty
    // chunk's prompt verdict, every foreground poll, every write — because the
    // reason alone cannot say whether the marker was missing, its tail was
    // invalidated by later output, or the foreground comparison failed.
    const timeline = new ReadinessTimeline(hostFacts)
    timeline.observeSanitizer()
    const spawnTerminal = context.subprocess.spawnTerminal.bind(context.subprocess)
    vi.spyOn(context.subprocess, 'spawnTerminal').mockImplementation(async (spec) => {
      const handle = await spawnTerminal(spec)
      timeline.observeTerminal(handle)
      return handle
    })
    const settleReasons: TerminalWaitReason[] = []
    vi.spyOn(terminals, 'startSend').mockImplementation((owner, id, request) => {
      const operation = startSend(owner, id, request)
      timeline.track(operation, request)
      void operation.done.then(
        (settled) => { settleReasons.push(settled.waitReason) },
        // A rejected send is the tool's error path, not a settle reason.
        () => {},
      )
      return operation
    })
    // The runner's timeout never reaches the assertions below; print the timeline
    // for that path too, unless a failed assertion already carries it.
    onTestFailed(({ task }) => {
      if (task.result?.errors?.some(error => error.message?.includes(TIMELINE_HEADER))) return
      console.error(timeline.format())
    })

    fixtureContext = new Context()
    await fixtureContext.plugin(MemorySessionDataService)
    const owner = await agent(context, fixtureContext, root)
    const signal = new AbortController().signal
    const execute = (id: string, command: string) => {
      timeline.label(id)
      return executeToolFixture(context!, {
        signal,
        callId: brandString<ToolCallId>(id),
        name: 'pwsh',
        arguments: { command },
        agent: owner,
      })
    }

    expect(context.tools.getAll().map(schema => schema.name)).toEqual(['pwsh'])
    await execute('state', '$env:KEEP = "loader"; New-Item -ItemType Directory -Force -Path nested | Out-Null; Set-Location nested')
    const observed = text(await execute('observe', 'Write-Output "cwd=$PWD keep=$env:KEEP"'))
    expect(observed).toContain(`cwd=${join(root, 'nested')} keep=loader`)
    expect(observed).not.toContain('GENHAI_PERSISTENT_PWSH')

    const multiline = text(await execute(
      'multiline',
      '$value = "line one"\nWrite-Output "${value}:it\'s fine"',
    ))
    expect(multiline).toBe("line one:it's fine")
    expect(multiline).not.toContain('GENHAI_PERSISTENT_PWSH')

    const hereString = text(await execute(
      'here-string',
      "$h = @'\nalpha\nbeta\n'@\nWrite-Output $h",
    ))
    expect(hereString).toBe('alpha\nbeta')

    const large = text(await execute('large-output', '1..12050 | ForEach-Object { $_ }'))
    expect(large.startsWith('1\n2\n3\n')).toBe(true)
    expect(large).toContain('<response clipped>')
    expect(large).not.toContain('beginning of this command output was dropped')

    const afterScroll = text(await execute('after-scroll', 'Write-Output "cwd=$PWD keep=$env:KEEP"'))
    expect(afterScroll).toBe(`cwd=${join(root, 'nested')} keep=loader`)

    const exited = text(await execute('exit', 'exit'))
    expect(exited).toContain('next pwsh call starts from the workspace')
    expect(text(await execute('after-exit', 'Write-Output "$PWD"'))).toBe(root)

    // Each ordinary command must settle on the prompt, including the next command on the
    // scrolled shell and the first command after restart. Extra sends can conceal a timeout.
    // Formatting probes host versions, so only a failed sequence pays that cost.
    const expected: TerminalWaitReason[] = [
      'stdin_read', 'stdin_read', 'stdin_read', 'stdin_read',
      'stdin_read', 'stdin_read', 'session_exit', 'stdin_read',
    ]
    const degraded = settleReasons.length !== expected.length
      || settleReasons.some((reason, index) => reason !== expected[index])
    const failure = degraded ? `${JSON.stringify(settleReasons)}\n${timeline.format()}` : ''
    expect(settleReasons, failure).toEqual(expected)
  }, 120_000)
})
