/** MCP resource and server-manager ownership across the resolved shipped profile templates. */

import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { composeEntries, loadProfile } from '@ss200052/genhai-app-boot'
import { PROFILE_TEMPLATES } from '@ss200052/genhai-official-bundles'

const installAnchor = fileURLToPath(new URL('../package.json', import.meta.url))
const resourcePackage = '@ss200052/genhai-mcp-resources'
/** The profile that serves MCP to an external harness: it runs no model turn, so it mounts no MCP consumer. */
const SERVER_PROFILE = 'cua-mcp'

describe('shipped MCP resource composition', () => {
  it.each(Object.keys(PROFILE_TEMPLATES).filter(name => name !== SERVER_PROFILE))('%s carries one shared resource consumer without a server', (name) => {
    const home = mkdtempSync(join(tmpdir(), 'genhai-profile-mcp-'))
    try {
      const profile = loadProfile('genhai', name, installAnchor, home)
      const warnings: string[] = []
      const rows = composeEntries([
        ...profile.layers.map(layer => layer.patches),
        profile.patches,
      ], message => warnings.push(message))

      expect(rows.filter(row => row.name === resourcePackage)).toEqual([
        { id: 'mcp-resources', name: resourcePackage },
      ])
      expect(rows.filter(row => row.name === '@ss200052/genhai-mcp-client')).toEqual([])
      expect(warnings).toEqual([])

      const owners = profile.layers.filter((layer) => {
        const manifest = JSON.parse(readFileSync(join(layer.packageDir, 'package.json'), 'utf8')) as {
          dependencies?: Record<string, string>
        }
        return manifest.dependencies?.[resourcePackage] !== undefined
      })
      expect(owners.map(owner => owner.packageName)).toEqual([
        name === 'sdk-minimal' ? '@ss200052/genhai-sdk-minimal' : '@ss200052/genhai-base',
      ])
    } finally {
      rmSync(home, { recursive: true, force: true })
    }
  })

  it('cua-mcp composes its server alone, without a resource consumer or a client', () => {
    const home = mkdtempSync(join(tmpdir(), 'genhai-profile-mcp-'))
    try {
      const profile = loadProfile('genhai', SERVER_PROFILE, installAnchor, home)
      const warnings: string[] = []
      const rows = composeEntries([
        ...profile.layers.map(layer => layer.patches),
        profile.patches,
      ], message => warnings.push(message))

      expect(profile.layers.map(layer => layer.packageName)).toEqual(['@ss200052/genhai-cua-mcp'])
      expect(profile.skippedBundles).toEqual([])
      expect(rows.filter(row => row.name === '@ss200052/genhai-cua-mcp').map(row => row.id)).toEqual(['cua-mcp'])
      expect(rows.filter(row => row.name === resourcePackage || row.name === '@ss200052/genhai-mcp-client')).toEqual([])
      const ids = rows.flatMap(row => typeof row.id === 'string' ? [row.id] : [])
      expect(ids).toHaveLength(new Set(ids).size)
      expect(warnings).toEqual([])
    } finally {
      rmSync(home, { recursive: true, force: true })
    }
  })

  it.each(Object.keys(PROFILE_TEMPLATES))('%s mounts the server manager only with the Web and SDK applications', (name) => {
    const home = mkdtempSync(join(tmpdir(), 'genhai-profile-mcp-'))
    try {
      const profile = loadProfile('genhai', name, installAnchor, home)
      const rows = composeEntries([...profile.layers.map(layer => layer.patches), profile.patches])
      // `sdk-preset` layers its bundle over the SDK application, which mounts the manager.
      const application = profile.layers.some(layer => layer.packageName === '@ss200052/genhai-web-app'
        || layer.packageName === '@ss200052/genhai-sdk-app')
      expect(application).toBe(name === 'web' || name === 'sdk' || name === 'sdk-preset')
      expect(rows.filter(row => row.name === '@ss200052/genhai-mcp-manager')).toEqual(application
        ? [{ id: 'mcp-manager', name: '@ss200052/genhai-mcp-manager', inject: ['credentials'] }]
        : [])
    } finally {
      rmSync(home, { recursive: true, force: true })
    }
  })
})
