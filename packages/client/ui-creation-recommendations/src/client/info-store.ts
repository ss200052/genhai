import { createSnapshotStore, type SnapshotStore } from '@ss200052/genhai-client-store'

/** Remember the dismissed creation notice across sessions in this browser.
 * @returns a plugin-owned preference; unavailable storage only disables persistence.
 */
export function createCreationInfoStore(): SnapshotStore<boolean> {
  return createSnapshotStore(false, { persist: { name: 'genhai.creation-recommendations.info-dismissed' } })
}
