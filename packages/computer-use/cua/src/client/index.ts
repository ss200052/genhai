/** Bind the source-owned Computer Use browser UI to its generated Remote contribution. */
import type { Context } from '@ss200052/cordis'
import cuaRemote from '@ss200052/genhai-cua/remote'
import { registerCuaActionRows } from './actions/register.ts'
import { mountCuaPermissions } from './mount.ts'

export { inject } from './mount.ts'

/**
 * Activate the Computer Use action rows and the optional permission controls.
 * @param ctx Browser plugin context.
 * @returns Cleanup of the permission UI and Remote contribution.
 */
export async function apply(ctx: Context): Promise<() => Promise<void>> {
  registerCuaActionRows(ctx)
  return mountCuaPermissions(ctx, cuaRemote)
}
