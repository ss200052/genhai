import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  AGENTS_HOME_DIR_NAME,
  DEFAULT_AGENTS_HOME_DISPLAY,
  DEFAULT_GENHAI_HOME_DISPLAY,
  GENHAI_HOME_DIR_NAME,
  agentsHomeDisplay,
  canonicalizeWatchPath,
  defaultAgentsHome,
  defaultGenhaiHome,
  genhaiCachePath,
  genhaiHomeDisplay,
  genhaiHomePath,
  genhaiPath,
  expandHomePath,
  resolveAgentsHome,
  resolveGenhaiHome,
} from '@ss200052/genhai-home-paths'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('genhai path helpers', () => {
  it('owns the shared default GENHAI home directory name', () => {
    expect(GENHAI_HOME_DIR_NAME).toBe('.genhai')
    expect(DEFAULT_GENHAI_HOME_DISPLAY).toBe('~/.genhai')
    expect(defaultGenhaiHome()).toBe(join(homedir(), '.genhai'))
  })

  it('expands tilde paths without changing non-tilde paths', () => {
    expect(expandHomePath('~')).toBe(homedir())
    expect(expandHomePath('~/.genhai')).toBe(join(homedir(), '.genhai'))
    expect(expandHomePath('~\\.genhai')).toBe(join(homedir(), '.genhai'))
    expect(expandHomePath('/tmp/.genhai')).toBe('/tmp/.genhai')
    expect(expandHomePath('~other/.genhai')).toBe('~other/.genhai')
  })

  it('resolves explicit path before GENHAI_HOME and the default', () => {
    const envHome = join(homedir(), 'env-genhai')

    expect(resolveGenhaiHome('/tmp/explicit-genhai', { GENHAI_HOME: '~/env-genhai' })).toBe(resolve('/tmp/explicit-genhai'))
    expect(resolveGenhaiHome(undefined, { GENHAI_HOME: '~/env-genhai' })).toBe(envHome)
    expect(resolveGenhaiHome(undefined, {})).toBe(defaultGenhaiHome())
  })

  it('treats an empty or whitespace-only GENHAI_HOME as unset', () => {
    expect(resolveGenhaiHome(undefined, { GENHAI_HOME: '' })).toBe(defaultGenhaiHome())
    expect(resolveGenhaiHome(undefined, { GENHAI_HOME: '   ' })).toBe(defaultGenhaiHome())
  })

  it('joins child segments onto the resolved GENHAI_HOME', () => {
    vi.stubEnv('GENHAI_HOME', '~/env-genhai')
    expect(genhaiHomePath()).toBe(join(homedir(), 'env-genhai'))
    expect(genhaiHomePath('storages', 'cache')).toBe(join(homedir(), 'env-genhai', 'storages', 'cache'))
  })

  it('labels a resolved home by whether it is the default root', () => {
    expect(genhaiHomeDisplay(resolve(defaultGenhaiHome()))).toBe('~/.genhai')
    expect(genhaiHomeDisplay('/some/other/root')).toBe('$GENHAI_HOME')
  })

  it('owns the shared default agents home directory name', () => {
    expect(AGENTS_HOME_DIR_NAME).toBe('.agents')
    expect(DEFAULT_AGENTS_HOME_DISPLAY).toBe('~/.agents')
    expect(defaultAgentsHome()).toBe(join(homedir(), '.agents'))
  })

  it('resolves an explicit agents home before GENHAI_AGENTS_HOME and the default', () => {
    const envHome = join(homedir(), 'env-agents')

    expect(resolveAgentsHome('/tmp/explicit-agents', { GENHAI_AGENTS_HOME: '~/env-agents' })).toBe(resolve('/tmp/explicit-agents'))
    expect(resolveAgentsHome(undefined, { GENHAI_AGENTS_HOME: '~/env-agents' })).toBe(envHome)
    expect(resolveAgentsHome(undefined, {})).toBe(defaultAgentsHome())
  })

  it('treats an empty or whitespace-only GENHAI_AGENTS_HOME as unset', () => {
    expect(resolveAgentsHome(undefined, { GENHAI_AGENTS_HOME: '' })).toBe(defaultAgentsHome())
    expect(resolveAgentsHome(undefined, { GENHAI_AGENTS_HOME: '   ' })).toBe(defaultAgentsHome())
  })

  it('labels a resolved agents home by whether it is the default root', () => {
    expect(agentsHomeDisplay(resolve(defaultAgentsHome()))).toBe('~/.agents')
    expect(agentsHomeDisplay('/some/other/root')).toBe('$GENHAI_AGENTS_HOME')
  })

  it.each([
    [undefined, join(homedir(), '.genhai')],
    ['', join(homedir(), '.genhai')],
    ['   ', join(homedir(), '.genhai')],
    ['~/env-genhai', join(homedir(), 'env-genhai')],
    ['./relative-genhai', resolve('./relative-genhai')],
  ] as const)('resolves cache paths with GENHAI_HOME=%j', (home, expectedHome) => {
    vi.stubEnv('GENHAI_HOME', home)
    try {
      expect(genhaiCachePath()).toBe(join(expectedHome, 'cache'))
      expect(genhaiCachePath('models', 'index.json')).toBe(join(expectedHome, 'cache', 'models', 'index.json'))
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it('resolves configured cache homes before the environment', () => {
    vi.stubEnv('GENHAI_HOME', '~/env-genhai')
    try {
      expect(genhaiCachePath({ genhaiHome: '~/explicit-genhai' })).toBe(join(homedir(), 'explicit-genhai', 'cache'))
      expect(genhaiCachePath({ genhaiHome: './explicit-genhai' }, 'attachments', 'request-images'))
        .toBe(resolve('./explicit-genhai/cache/attachments/request-images'))
      expect(genhaiCachePath({}, 'attachments')).toBe(join(homedir(), 'env-genhai', 'cache', 'attachments'))
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it.each([
    [undefined, join(homedir(), '.genhai')],
    ['', join(homedir(), '.genhai')],
    ['~/env-genhai', join(homedir(), 'env-genhai')],
    ['./relative-genhai', resolve('./relative-genhai')],
  ] as const)('resolves category paths with GENHAI_HOME=%j', (home, expectedHome) => {
    vi.stubEnv('GENHAI_HOME', home)
    for (const category of ['config', 'data', 'state', 'cache', 'backup'] as const) {
      expect(genhaiPath(category)).toBe(join(expectedHome, category))
      expect(genhaiPath(category, 'owner', 'file.json')).toBe(join(expectedHome, category, 'owner', 'file.json'))
    }
  })

  it('resolves a configured category home before the environment', () => {
    vi.stubEnv('GENHAI_HOME', '~/env-genhai')
    expect(genhaiPath({ category: 'state', genhaiHome: '~/explicit-genhai' }, 'logs')).toBe(join(homedir(), 'explicit-genhai', 'state', 'logs'))
    expect(genhaiPath({ category: 'data', genhaiHome: undefined })).toBe(join(homedir(), 'env-genhai', 'data'))
  })

  it('canonicalizes a watcher ancestor while preserving a missing suffix', async () => {
    const root = await mkdtemp(join(tmpdir(), 'genhai-watch-path-'))
    const target = join(root, 'target')
    const alias = join(root, 'alias')
    try {
      await mkdir(target)
      await symlink(target, alias, process.platform === 'win32' ? 'junction' : 'dir')
      await expect(canonicalizeWatchPath(alias)).resolves.toBe(await realpath(target))
      await expect(canonicalizeWatchPath(join(alias, 'later', 'config.yml'))).resolves.toBe(
        join(await realpath(target), 'later', 'config.yml'),
      )
      const file = join(root, 'file')
      await writeFile(file, 'not a directory')
      await expect(canonicalizeWatchPath(join(file, 'child'))).rejects.toMatchObject({ code: 'ENOTDIR' })
    } finally {
      await rm(root, { recursive: true, force: true })
    }
  })
})
