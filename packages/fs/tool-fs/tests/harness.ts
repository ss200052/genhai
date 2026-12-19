import { Context } from '@ss200052/cordis'
import WorkingDirectory from '@ss200052/genhai-working-directory'
import type { Agent } from '@ss200052/genhai-agent'
import AgentLoop from '@ss200052/genhai-agent-loop'
import { mountAgentLoopTestDependencies } from '@ss200052/genhai-agent-loop-testkit'
import LocalFileSystem from '@ss200052/genhai-fs-local'
import * as FsPolicy from '@ss200052/genhai-fs-observation-policy'
import * as ToolFs from '@ss200052/genhai-tool-fs'
import * as Llmss200052 from '@ss200052/genhai-llm-deepseek-api-key'
import DeepSeekAuth from '@ss200052/genhai-deepseek-auth'

/**
 * Build the real fs-tool stack for with-key e2e tests. Agents have no session
 * cwd, so `fsCwd` is their workspace; `persona` configures the deployment prompt.
 * This helper lives outside the e2e glob so imports do not register tests.
 */
export async function fsHarness(fsCwd: string, persona = ''): Promise<Context> {
  const ctx = new Context()
  await mountAgentLoopTestDependencies(ctx, { systemPrompt: { personaPrefix: persona } })
  await ctx.plugin(AgentLoop, {})
  await ctx.plugin(DeepSeekAuth)
  await ctx.plugin(Llmss200052)
  await ctx.plugin(LocalFileSystem, { cwd: fsCwd })
  await ctx.plugin(WorkingDirectory, { defaultDirectory: fsCwd })
  await ctx.plugin(FsPolicy)
  await ctx.plugin(ToolFs)
  return ctx
}

export function waitForIdle(ctx: Context, agent: Agent): Promise<void> {
  return new Promise((resolve) => {
    const dispose = ctx.on('agent/status', ({ agent: subject, status }) => {
      if (subject === agent && status === 'idle') {
        dispose()
        resolve()
      }
    })
  })
}
