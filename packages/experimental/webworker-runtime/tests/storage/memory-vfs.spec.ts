/**
 * The identity, timestamp, link, mutation, and durability-sink guarantees
 * MemoryVfs owes its consumers, asserted directly rather than through the
 * `node:fs` bridge.
 *
 * `genhai-fs-local` builds a version token from `dev:ino:size:mtimeNs:ctimeNs` and
 * refuses a write whose token moved since it read. Two properties carry that:
 * `ino` identifies the entry at a path, and `mtimeMs` moves on every write. The
 * timestamp cases freeze the clock, because these writes are in memory and two
 * revisions routinely land in the same millisecond — a real-clock test passes
 * whether or not the strict increment exists.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryVfs } from '../../src/storage/memory.ts'
import type { VfsBigIntStats, VfsMutation, VfsMutationSink, VfsStats } from '../../src/storage/types.ts'

const identity = (vfs: MemoryVfs, path: string): bigint =>
  (vfs.statSync(path, { bigint: true }) as VfsBigIntStats).ino

const linkCount = (vfs: MemoryVfs, path: string): bigint =>
  (vfs.statSync(path, { bigint: true }) as VfsBigIntStats).nlink

const modified = (vfs: MemoryVfs, path: string): number => (vfs.statSync(path) as VfsStats).mtimeMs

afterEach(() => { vi.restoreAllMocks() })

describe('entry identity', () => {
  it('distinguishes paths and holds each identity across repeated stats', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/genhai/one.txt', 'one')
    vfs.seed('/genhai/two.txt', 'two')
    const first = identity(vfs, '/genhai/one.txt')
    expect(identity(vfs, '/genhai/two.txt')).not.toBe(first)
    expect(identity(vfs, '/genhai/one.txt')).toBe(first)
  })

  it('forgets the identities under a directory removed as a subtree', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/genhai/skills/git/SKILL.md', '# git\n')
    const before = identity(vfs, '/genhai/skills/git/SKILL.md')
    vfs.rmSync('/genhai/skills', { recursive: true })
    vfs.seed('/genhai/skills/git/SKILL.md', '# git rebuilt\n')
    expect(identity(vfs, '/genhai/skills/git/SKILL.md')).not.toBe(before)
  })

  it('moves the source identity when a file replaces another path', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/genhai/from.txt', 'moved')
    vfs.seed('/genhai/to.txt', 'replaced')
    const [source, destination] = [identity(vfs, '/genhai/from.txt'), identity(vfs, '/genhai/to.txt')]
    vfs.renameSync('/genhai/from.txt', '/genhai/to.txt')
    const renamed = identity(vfs, '/genhai/to.txt')
    expect(vfs.readFileSync('/genhai/to.txt', 'utf8')).toBe('moved')
    expect([renamed === source, renamed === destination]).toEqual([true, false])
  })
})

describe('modification time', () => {
  it('hydrates explicit metadata without confusing timestamps with permission bits', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/genhai/restored', 'value', { mode: 0o600, mtimeMs: 1_600_000_000_000 })
    vfs.seedDirectory('/genhai/restored-directory', { mode: 0o700, mtimeMs: 1_600_000_000_001 })
    const stats = vfs.statSync('/genhai/restored') as VfsStats
    const directory = vfs.statSync('/genhai/restored-directory') as VfsStats
    expect([stats.mode & 0o777, stats.mtimeMs]).toEqual([0o600, 1_600_000_000_000])
    expect([directory.mode & 0o777, directory.mtimeMs]).toEqual([0o700, 1_600_000_000_001])
  })

  it('advances on every write even while the clock stands still', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1_700_000_000_000)
    const vfs = new MemoryVfs()
    vfs.seed('/genhai/log.jsonl', 'first\n')
    const seeded = modified(vfs, '/genhai/log.jsonl')
    vfs.writeFileSync('/genhai/log.jsonl', 'second\n')
    const written = modified(vfs, '/genhai/log.jsonl')
    vfs.appendFileSync('/genhai/log.jsonl', 'third\n')
    const appended = modified(vfs, '/genhai/log.jsonl')
    vfs.truncateSync('/genhai/log.jsonl', 6)
    const truncated = modified(vfs, '/genhai/log.jsonl')
    expect([written > seeded, appended > written, truncated > appended]).toEqual([true, true, true])
    // One millisecond per revision: the increment is the minimum that separates
    // two tokens, not a coarser bump that would skew a real timestamp.
    expect(truncated - seeded).toBe(3)
  })

  it('takes the clock once the clock has passed the entry', () => {
    const clock = vi.spyOn(Date, 'now').mockReturnValue(1_700_000_000_000)
    const vfs = new MemoryVfs()
    vfs.seed('/genhai/log.jsonl', 'first\n')
    clock.mockReturnValue(1_700_000_005_000)
    vfs.writeFileSync('/genhai/log.jsonl', 'second\n')
    expect(modified(vfs, '/genhai/log.jsonl')).toBe(1_700_000_005_000)
  })

  it('extends truncation with zero bytes', async () => {
    const vfs = new MemoryVfs()
    vfs.seed('/genhai/file', new Uint8Array([1, 2]))
    vfs.truncateSync('/genhai/file', 5)
    expect([...vfs.readFileSync('/genhai/file') as Uint8Array]).toEqual([1, 2, 0, 0, 0])
    const handle = vfs.open('/genhai/file', 'r+')
    await handle.truncate(7)
    expect([...vfs.readFileSync('/genhai/file') as Uint8Array]).toEqual([1, 2, 0, 0, 0, 0, 0])
  })

  it('advances a directory only when its immediate entry set changes', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1_700_000_000_000)
    const vfs = new MemoryVfs()
    vfs.seedDirectory('/genhai/workspace')
    const empty = modified(vfs, '/genhai/workspace')
    vfs.writeFileSync('/genhai/workspace/file.txt', 'one')
    const created = modified(vfs, '/genhai/workspace')
    vfs.writeFileSync('/genhai/workspace/file.txt', 'two')
    const rewritten = modified(vfs, '/genhai/workspace')
    vfs.rmSync('/genhai/workspace/file.txt')
    const removed = modified(vfs, '/genhai/workspace')
    expect([created > empty, rewritten === created, removed > rewritten]).toEqual([true, true, true])
  })
})

describe('mutation publication', () => {
  it('publishes only committed runtime changes and keeps image seeding silent', () => {
    const vfs = new MemoryVfs()
    const mutations: VfsMutation[] = []
    vfs.subscribe((mutation) => { mutations.push(mutation) })
    vfs.seed('/genhai/seeded.txt', 'seeded')
    expect(mutations).toEqual([])
    vfs.writeFileSync('/genhai/seeded.txt', 'changed')
    vfs.mkdirSync('/genhai/created')
    vfs.chmodSync('/genhai/created', 0o700)
    vfs.renameSync('/genhai/seeded.txt', '/genhai/renamed.txt')
    vfs.rmSync('/genhai/created', { recursive: true })
    expect(mutations.map(mutation => ({
      kind: mutation.kind,
      path: mutation.path,
      ...mutation.kind === 'write' ? { entryChanged: mutation.entryChanged } : {},
      ...mutation.kind === 'chmod' ? { mode: mutation.mode } : {},
    }))).toEqual([
      { kind: 'write', path: '/genhai/seeded.txt', entryChanged: false },
      { kind: 'mkdir', path: '/genhai/created' },
      { kind: 'chmod', path: '/genhai/created', mode: 0o700 },
      { kind: 'remove', path: '/genhai/seeded.txt' },
      { kind: 'write', path: '/genhai/renamed.txt', entryChanged: true },
      { kind: 'remove', path: '/genhai/created' },
    ])
    const renamed = mutations[4]
    expect(renamed?.kind === 'write' && new TextDecoder().decode(renamed.bytes)).toBe('changed')
    expect(() => { vfs.writeFileSync('/missing/file', 'no') }).toThrow(/ENOENT/)
    expect(mutations).toHaveLength(6)
  })

  it('contains a faulty observer and lets disposal stop later notifications', () => {
    const vfs = new MemoryVfs()
    vfs.seedDirectory('/genhai')
    const reported = vi.spyOn(console, 'error').mockImplementation(() => {})
    const first = vfs.subscribe(() => { throw new Error('observer failed') })
    const seen: string[] = []
    const second = vfs.subscribe((mutation) => { seen.push(mutation.path) })
    vfs.writeFileSync('/genhai/one', '1')
    first()
    second()
    vfs.writeFileSync('/genhai/two', '2')
    expect(seen).toEqual(['/genhai/one'])
    expect(reported).toHaveBeenCalledOnce()
  })

  it('feeds the same complete mutations to a durable sink and live subscribers', async () => {
    const recorded: VfsMutation[] = []
    let flushes = 0
    const sink: VfsMutationSink = {
      record: (mutation) => { recorded.push(mutation) },
      flush: async () => { flushes += 1 },
    }
    const vfs = new MemoryVfs({ sink })
    vfs.seedDirectory('/genhai')
    const observed: VfsMutation[] = []
    vfs.subscribe((mutation) => { observed.push(mutation) })
    vfs.writeFileSync('/genhai/log', 'a')
    vfs.appendFileSync('/genhai/log', 'bc')
    await vfs.flush()
    expect(observed).toEqual(recorded)
    expect(observed[0]).toBe(recorded[0])
    expect(recorded[0]).toMatchObject({ kind: 'write', path: '/genhai/log', mode: 0o644, entryChanged: true })
    expect(recorded[1]).toMatchObject({ kind: 'write', path: '/genhai/log', mode: 0o644, entryChanged: false, appendedFrom: 1 })
    expect(recorded[1]?.kind === 'write' && new TextDecoder().decode(recorded[1].bytes)).toBe('abc')
    expect(flushes).toBe(1)
  })

  it('publishes descriptor writes at the file identity current path', () => {
    const mutations: VfsMutation[] = []
    const vfs = new MemoryVfs()
    vfs.seed('/genhai/source', 'old')
    const descriptor = vfs.openFileSync('/genhai/source', 'r+')
    vfs.subscribe((mutation) => { mutations.push(mutation) })
    vfs.renameSync('/genhai/source', '/genhai/destination')
    mutations.length = 0
    descriptor.write(0, new TextEncoder().encode('new'))
    expect(mutations.map(mutation => mutation.path)).toEqual(['/genhai/destination'])
    expect(vfs.readFileSync('/genhai/destination', 'utf8')).toBe('new')
    vfs.unlinkSync('/genhai/destination')
    mutations.length = 0
    descriptor.write(0, new TextEncoder().encode('detached'))
    expect(mutations).toEqual([])
    expect(new TextDecoder().decode(descriptor.read(0, descriptor.stat().size))).toBe('detached')
  })

  it('reports the path identity through a BigInt file handle stat', async () => {
    const vfs = new MemoryVfs()
    vfs.seed('/genhai/session.lock', '')
    const handle = vfs.open('/genhai/session.lock', 'w')
    const held = await handle.stat({ bigint: true }) as VfsBigIntStats
    const current = vfs.statSync('/genhai/session.lock', { bigint: true }) as VfsBigIntStats

    expect([held.dev, held.ino]).toEqual([current.dev, current.ino])
    await handle.chmod(0o600)
    expect((vfs.statSync('/genhai/session.lock') as VfsStats).mode & 0o777).toBe(0o600)
    await handle.close()
  })

  it('decomposes a directory rename into replayable destination state', () => {
    const recorded: VfsMutation[] = []
    const vfs = new MemoryVfs({
      sink: { record: (mutation) => { recorded.push(mutation) }, flush: () => Promise.resolve() },
    })
    vfs.seedDirectory('/genhai/staging/nested', { mode: 0o700 })
    vfs.seed('/genhai/staging/nested/file', 'value', { mode: 0o600 })
    vfs.renameSync('/genhai/staging', '/genhai/published')

    expect(recorded.map(mutation => [mutation.kind, mutation.path])).toEqual([
      ['remove', '/genhai/staging'],
      ['mkdir', '/genhai/published'],
      ['mkdir', '/genhai/published/nested'],
      ['write', '/genhai/published/nested/file'],
    ])
    expect(recorded[3]).toMatchObject({ kind: 'write', mode: 0o600, entryChanged: true })
    expect(recorded[3]?.kind === 'write' && new TextDecoder().decode(recorded[3].bytes)).toBe('value')
  })
})

describe('directory rename', () => {
  it('rejects file, non-empty directory, and missing-parent destinations before mutation', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/genhai/source/nested/file', 'source')
    vfs.seed('/genhai/file', 'destination')
    vfs.seed('/genhai/non-empty/child', 'destination')
    const mutations: VfsMutation[] = []
    vfs.subscribe((mutation) => { mutations.push(mutation) })

    expect(() => { vfs.renameSync('/genhai/source', '/genhai/file') })
      .toThrow(expect.objectContaining({ code: 'ENOTDIR' }))
    expect(() => { vfs.renameSync('/genhai/source', '/genhai/non-empty') })
      .toThrow(expect.objectContaining({ code: 'ENOTEMPTY' }))
    expect(() => { vfs.renameSync('/genhai/source', '/missing/destination') })
      .toThrow(expect.objectContaining({ code: 'ENOENT' }))

    expect(vfs.readFileSync('/genhai/source/nested/file', 'utf8')).toBe('source')
    expect(vfs.readFileSync('/genhai/file', 'utf8')).toBe('destination')
    expect(vfs.readFileSync('/genhai/non-empty/child', 'utf8')).toBe('destination')
    expect(mutations).toEqual([])
  })

  it('replaces an empty directory with the source subtree', () => {
    const vfs = new MemoryVfs()
    vfs.seedDirectory('/genhai/source/nested', { mode: 0o700 })
    vfs.seed('/genhai/source/nested/file', 'source')
    vfs.seedDirectory('/genhai/destination', { mode: 0o711 })

    vfs.renameSync('/genhai/source', '/genhai/destination')

    expect(vfs.existsSync('/genhai/source')).toBe(false)
    expect(vfs.readFileSync('/genhai/destination/nested/file', 'utf8')).toBe('source')
    expect((vfs.statSync('/genhai/destination') as VfsStats).mode & 0o777).toBe(0o755)
    expect((vfs.statSync('/genhai/destination/nested') as VfsStats).mode & 0o777).toBe(0o700)
  })
})

describe('hard links', () => {
  it('shares identity, bytes, and mode until one name is removed', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/genhai/session.jsonl', 'committed\n')
    vfs.linkSync('/genhai/session.jsonl', '/genhai/session-latest.jsonl')
    vfs.linkSync('/genhai/session-latest.jsonl', '/genhai/session-archive.jsonl')
    expect(identity(vfs, '/genhai/session-latest.jsonl')).toBe(identity(vfs, '/genhai/session.jsonl'))
    expect(linkCount(vfs, '/genhai/session.jsonl')).toBe(3n)
    expect(vfs.readFileSync('/genhai/session-latest.jsonl', 'utf8')).toBe('committed\n')
    const changedPaths: string[] = []
    vfs.subscribe((mutation) => { changedPaths.push(mutation.path) })
    vfs.appendFileSync('/genhai/session.jsonl', 'appended\n')
    expect(changedPaths).toEqual([
      '/genhai/session.jsonl',
      '/genhai/session-latest.jsonl',
      '/genhai/session-archive.jsonl',
    ])
    expect(vfs.readFileSync('/genhai/session.jsonl', 'utf8')).toBe('committed\nappended\n')
    expect(vfs.readFileSync('/genhai/session-latest.jsonl', 'utf8')).toBe('committed\nappended\n')
    vfs.chmodSync('/genhai/session-latest.jsonl', 0o600)
    expect((vfs.statSync('/genhai/session.jsonl') as VfsStats).mode & 0o777).toBe(0o600)
    vfs.unlinkSync('/genhai/session-latest.jsonl')
    expect(linkCount(vfs, '/genhai/session.jsonl')).toBe(2n)
    vfs.unlinkSync('/genhai/session-archive.jsonl')
    expect(linkCount(vfs, '/genhai/session.jsonl')).toBe(1n)
    expect(vfs.readFileSync('/genhai/session.jsonl', 'utf8')).toBe('committed\nappended\n')
  })

  it('treats rename between names of the same node as a no-op', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/genhai/source', 'value')
    vfs.linkSync('/genhai/source', '/genhai/alias')
    const mutations: VfsMutation[] = []
    vfs.subscribe((mutation) => { mutations.push(mutation) })

    vfs.renameSync('/genhai/source', '/genhai/alias')

    expect(vfs.readFileSync('/genhai/source', 'utf8')).toBe('value')
    expect(vfs.readFileSync('/genhai/alias', 'utf8')).toBe('value')
    expect(linkCount(vfs, '/genhai/source')).toBe(2n)
    expect(mutations).toEqual([])
  })

  it('retargets linked names through file replacement and directory moves', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/genhai/replacement', 'replacement')
    vfs.seed('/genhai/target', 'old')
    vfs.linkSync('/genhai/target', '/genhai/target-alias')
    const replaced = vfs.openFileSync('/genhai/target', 'r+')
    vfs.renameSync('/genhai/replacement', '/genhai/target')
    const mutations: VfsMutation[] = []
    vfs.subscribe((mutation) => { mutations.push(mutation) })

    replaced.write(0, new TextEncoder().encode('changed'))
    expect(mutations.map(mutation => mutation.path)).toEqual(['/genhai/target-alias'])
    expect(vfs.readFileSync('/genhai/target', 'utf8')).toBe('replacement')
    expect(vfs.readFileSync('/genhai/target-alias', 'utf8')).toBe('changed')
    expect(linkCount(vfs, '/genhai/target-alias')).toBe(1n)

    vfs.seed('/genhai/tree/file', 'tree')
    vfs.linkSync('/genhai/tree/file', '/genhai/outside')
    const moved = vfs.openFileSync('/genhai/tree/file', 'r+')
    vfs.renameSync('/genhai/tree', '/genhai/moved')
    mutations.length = 0
    moved.write(0, new TextEncoder().encode('moved'))
    expect(mutations.map(mutation => mutation.path)).toEqual(['/genhai/outside', '/genhai/moved/file'])
    expect(linkCount(vfs, '/genhai/moved/file')).toBe(2n)

    vfs.rmSync('/genhai/moved', { recursive: true })
    mutations.length = 0
    moved.write(0, new TextEncoder().encode('kept!'))
    expect(mutations.map(mutation => mutation.path)).toEqual(['/genhai/outside'])
    expect(vfs.readFileSync('/genhai/outside', 'utf8')).toBe('kept!')
    expect(linkCount(vfs, '/genhai/outside')).toBe(1n)
  })

  it('rejects renaming a file over an existing directory', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/genhai/file', 'value')
    vfs.seedDirectory('/genhai/directory')
    expect(() => { vfs.renameSync('/genhai/file', '/genhai/directory') }).toThrow(expect.objectContaining({ code: 'EISDIR' }))
    expect(vfs.readFileSync('/genhai/file', 'utf8')).toBe('value')
    expect(vfs.statSync('/genhai/directory').isDirectory()).toBe(true)
  })
})
