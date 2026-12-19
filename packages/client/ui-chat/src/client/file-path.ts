/** Gesture-time path resolution for Chat-owned file references. */
import type { Context } from '@ss200052/cordis'
import type { SessionId } from '@ss200052/genhai-session/types'
import { resolveWorkspacePath } from '@ss200052/genhai-util-workspace-path'
import { sessionDirectory } from '@ss200052/genhai-api-session-controller/client/directories'

/**
 * Bind path resolution to the originating Session without capturing its current directory.
 * @param ctx - Chat plugin context.
 * @param sessionId - Original Session identity.
 * @returns Resolver using the live working directory, falling back to the workspace root.
 */
export function sessionFilePath(ctx: Context, sessionId: SessionId): (path: string) => string {
  return path => resolveWorkspacePath(sessionDirectory(ctx.sessions, sessionId), path)
}
