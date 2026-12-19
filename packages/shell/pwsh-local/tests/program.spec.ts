import { describe, expect, it } from 'vitest'
import { Context } from '@ss200052/cordis'
import { PwshLocalExecutor } from '@ss200052/genhai-pwsh-local'
import LocalSubprocessRuntime from '@ss200052/genhai-subprocess-local'

describe('PwshLocalExecutor.program', () => {
  it('identifies the configured PowerShell executable', async () => {
    const ctx = new Context()
    await ctx.plugin(LocalSubprocessRuntime)
    await ctx.plugin(PwshLocalExecutor, { pwshPath: '/custom/pwsh' })
    try {
      expect(ctx.shell.program).toEqual({ dialect: 'pwsh', executable: '/custom/pwsh' })
    } finally {
      await ctx.fiber.dispose()
    }
  })
})
