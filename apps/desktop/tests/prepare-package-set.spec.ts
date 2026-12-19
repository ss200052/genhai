import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DESKTOP_HOST_RUNTIME_FILES, DESKTOP_PACKAGES_DIR } from '../src/core-package-set.ts'
import {
  assertDesktopHostPackageFiles,
  prepareDesktopPackageSet,
  selectDesktopPackageClosure,
  type PackedDesktopPackage,
} from '../scripts/prepare-package-set.ts'

function packed(name: string, manifest: Record<string, unknown> = {}): PackedDesktopPackage {
  return { tarball: `${name}.tgz`, manifest: { name, version: '1.0.0', ...manifest } }
}

describe('desktop package-set selection', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('does not select a packaging target when imported as a library', async () => {
    vi.stubEnv('GENHAI_DESKTOP_TARGET_PLATFORM', 'linux')
    vi.stubEnv('GENHAI_DESKTOP_TARGET_ARCH', 'x64')
    vi.resetModules()
    await expect(import('../scripts/prepare-package-set.ts')).resolves.toHaveProperty('prepareDesktopPackageSet')
  })

  it('includes only the available internal production closure', () => {
    const available = new Map<string, PackedDesktopPackage>([
      ['@ss200052/genhai', packed('@ss200052/genhai', {
        dependencies: { '@ss200052/genhai-base': '^1.0.0', external: '^2.0.0' },
        optionalDependencies: { '@ss200052/platform-package': '1.0.0', '@ss200052/missing-platform': '1.0.0' },
      })],
      ['@ss200052/genhai-desktop-host', packed('@ss200052/genhai-desktop-host', {
        dependencies: { '@ss200052/genhai': '^1.0.0' },
      })],
      ['@ss200052/genhai-base', packed('@ss200052/genhai-base', {
        peerDependencies: { '@ss200052/cordis': '^1.0.0' },
      })],
      ['@ss200052/cordis', packed('@ss200052/cordis')],
      ['@ss200052/platform-package', packed('@ss200052/platform-package')],
      ['@ss200052/unused', packed('@ss200052/unused')],
    ])
    expect(selectDesktopPackageClosure(available, { platform: 'win32', arch: 'x64' }).map(entry => entry.manifest.name)).toEqual([
      '@ss200052/cordis',
      '@ss200052/genhai',
      '@ss200052/genhai-base',
      '@ss200052/genhai-desktop-host',
      '@ss200052/platform-package',
    ])
  })

  it.each([
    '@ss200052/genhai-base', '@ss200052/cordis', '@ss200052/node-addon-system',
  ])('rejects required prepared package %s absent from the packed release inputs', (dependency) => {
    const available = new Map<string, PackedDesktopPackage>([
      ['@ss200052/genhai', packed('@ss200052/genhai', {
        dependencies: { [dependency]: '^1.0.0' },
      })],
      ['@ss200052/genhai-desktop-host', packed('@ss200052/genhai-desktop-host', {
        dependencies: { '@ss200052/genhai': '^1.0.0' },
      })],
    ])
    expect(() => selectDesktopPackageClosure(available, { platform: 'win32', arch: 'x64' })).toThrow(/unpacked package/u)
    expect(() => selectDesktopPackageClosure(new Map([
      ['@ss200052/genhai', packed('@ss200052/genhai')],
    ]), { platform: 'win32', arch: 'x64' })).toThrow(/omit @ss200052\/genhai-desktop-host/u)
  })

  it('leaves independently published Office packages to npm resolution', () => {
    const available = new Map<string, PackedDesktopPackage>([
      ['@ss200052/genhai', packed('@ss200052/genhai', {
        dependencies: {
          '@deepseek-ai/libreoffice-kit': '0.0.1',
          '@deepseek-ai/libreoffice-kit-wasm': '0.0.1',
        },
      })],
      ['@ss200052/genhai-desktop-host', packed('@ss200052/genhai-desktop-host')],
    ])
    expect(selectDesktopPackageClosure(available, { platform: 'win32', arch: 'x64' }).map(entry => entry.manifest.name)).toEqual([
      '@ss200052/genhai', '@ss200052/genhai-desktop-host',
    ])
  })

  it('requires both Desktop Host and public CLI entries', () => {
    const files = [
      'package/lib/index.js',
      'package/lib/cli.js',
      'package/cordis.patch.yml',
    ]
    expect(() => {
      assertDesktopHostPackageFiles(files)
    }).not.toThrow()
    expect(() => { assertDesktopHostPackageFiles(files.slice(0, 2)) }).toThrow(/cordis\.patch\.yml/u)
    expect(() => {
      assertDesktopHostPackageFiles(files.slice(1))
    }).toThrow(/lib\/index\.js/u)
    expect(() => { assertDesktopHostPackageFiles(files.slice(0, 1)) }).toThrow(/lib\/cli\.js/u)
  })
})

const macProvider = '@ss200052/genhai-cua-macos'
const webBundle = '@ss200052/genhai-web-app'
const targetManifests = () => new Map<string, PackedDesktopPackage>([
  ['@ss200052/genhai', packed('@ss200052/genhai', { dependencies: { [webBundle]: '1.0.0' } })],
  ['@ss200052/genhai-desktop-host', packed('@ss200052/genhai-desktop-host')],
  [webBundle, packed(webBundle, {
    optionalDependencies: { [macProvider]: '1.0.0' }, dependencies: { '@ss200052/genhai-cua': '1.0.0' },
  })],
  ['@ss200052/genhai-cua', packed('@ss200052/genhai-cua')],
  [macProvider, packed(macProvider, { os: ['darwin'] })],
])

it.each([
  ['darwin', 'arm64', true], ['darwin', 'x64', true], ['win32', 'x64', false],
] as const)('selects the CUA native tarball for target %s/%s independently of the host', (platform, arch, included) => {
  const selected = selectDesktopPackageClosure(targetManifests(), { platform, arch }).map(entry => entry.manifest.name)
  expect(selected.includes(macProvider)).toBe(included)
  expect(selected).toContain('@ss200052/genhai-cua')
  expect(selected).toContain(webBundle)
})

it.each([
  [{ cpu: ['arm64'] }, false], [{ os: ['!win32'] }, false], [{ os: ['!linux'] }, true],
  [{ os: [] }, true], [{ os: ['any'] }, true], [{ os: ['any', '!win32'] }, false],
  [{ cpu: ['x64'] }, true],
])('honors optional package platform constraints %j', (constraints, included) => {
  const packages = targetManifests()
  packages.set(macProvider, packed(macProvider, constraints))
  expect(selectDesktopPackageClosure(packages, { platform: 'win32', arch: 'x64' })
    .some(entry => entry.manifest.name === macProvider)).toBe(included)
})

it.each([{ os: 'darwin' }, { cpu: [42] }])('rejects malformed platform constraints %j', (constraints) => {
  const packages = targetManifests()
  packages.set(macProvider, packed(macProvider, constraints))
  expect(() => selectDesktopPackageClosure(packages, { platform: 'win32', arch: 'x64' })).toThrow(/has invalid/u)
})

it('copies no macOS tarball into the Windows package set', () => {
  const root = mkdtempSync(join(tmpdir(), 'desktop-platform-packages-'))
  onTestFinished(() => { rmSync(root, { recursive: true, force: true }) })
  const inputs = join(root, 'inputs')
  mkdirSync(inputs)
  for (const [name, entry] of targetManifests()) {
    const stem = name.replace('@ss200052/', '')
    const folder = join(root, stem, 'package')
    mkdirSync(folder, { recursive: true })
    writeFileSync(join(folder, 'package.json'), JSON.stringify(entry.manifest))
    if (name === '@ss200052/genhai-desktop-host') {
      for (const file of DESKTOP_HOST_RUNTIME_FILES) {
        mkdirSync(join(folder, file, '..'), { recursive: true })
        writeFileSync(join(folder, file), '')
      }
    }
    execFileSync('tar', ['-czf', join(inputs, `${stem}.tgz`), '-C', join(folder, '..'), 'package'])
  }
  const output = join(root, 'output')
  prepareDesktopPackageSet([inputs], output, { platform: 'win32', arch: 'x64' })
  expect(readdirSync(join(output, DESKTOP_PACKAGES_DIR))).not.toContain('genhai-cua-macos.tgz')
  prepareDesktopPackageSet([inputs], output, { platform: 'darwin', arch: 'arm64' })
  expect(readFileSync(join(output, DESKTOP_PACKAGES_DIR, 'genhai-cua-macos.tgz')))
    .toEqual(readFileSync(join(inputs, 'genhai-cua-macos.tgz')))
})
