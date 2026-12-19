/** Filesystem ownership for the Electron-managed desktop installation. */

import { join } from 'node:path'
import { resolveGenhaiHome } from '@ss200052/genhai-home-paths'

/** Stable desktop installation paths under the shared Harness home. */
export interface DesktopPaths {
  readonly profile: string
  readonly lock: string
}

/**
 * Resolve every Electron-owned path without changing the shared data roots.
 * @param genhaiHome - Harness home shared with npm-installed genhai.
 * @returns immutable desktop path set.
 */
export function resolveDesktopPaths(genhaiHome: string = resolveGenhaiHome()): DesktopPaths {
  return {
    profile: join(genhaiHome, 'profiles', 'desktop'),
    lock: join(genhaiHome, 'profiles', 'desktop', 'lock'),
  }
}
