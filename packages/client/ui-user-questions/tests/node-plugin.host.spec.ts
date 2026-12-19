import SessionProjectionRegistry from '@ss200052/genhai-session-projection'
import * as NativeToolRegistry from '@ss200052/genhai-tool-registry-native'
import { Context } from '@ss200052/cordis'
import { MemorySessionDataService } from '@ss200052/genhai-agent-loop-testkit'
import { afterEach, describe, expect, it } from 'vitest'
import ToolRuntime from '@ss200052/genhai-tools'
import SystemPrompt from '@ss200052/genhai-system-prompt'
import UserQuestionService from '@ss200052/genhai-user-questions'
import { apply } from '../src/index.ts'

let ctx: Context | undefined

afterEach(async () => {
  await ctx?.fiber.dispose()
  ctx = undefined
})

describe('ui-user-questions node plugin', () => {
  it('mounts no model-facing tool', async () => {
    ctx = new Context()
    await ctx.plugin(MemorySessionDataService)
    await ctx.plugin(SessionProjectionRegistry)
    await ctx.plugin(SystemPrompt)
    await ctx.plugin(ToolRuntime)
    await ctx.plugin(NativeToolRegistry)
    await ctx.plugin(UserQuestionService)

    await ctx.plugin({ apply }).await()

    // Host UI registration must leave each preset's model-facing tool list intact.
    expect(ctx.tools.get('ask_user_question')).toBeUndefined()
  })
})
