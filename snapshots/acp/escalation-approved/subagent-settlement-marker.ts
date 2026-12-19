import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Context } from '@ss200052/cordis'
import type {} from '@ss200052/genhai-subagent'

export const name = 'subagent-settlement-marker'

/** Publish a workspace marker after a subagent lifecycle end. */
export function apply(ctx: Context): void {
  ctx.on('subagent/end', () => {
    writeFileSync(join(process.cwd(), '.genhai-snapshot-subagent-settled'), '')
  })
}
