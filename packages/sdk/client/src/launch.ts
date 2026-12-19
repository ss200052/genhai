/**
 * Resolve the public SDK launch configuration to one genhai subprocess.
 * @module @ss200052/genhai-sdk-client/launch
 */

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { HarnessClientOptions } from './types.ts'

/** Default bound for a profile to answer the SDK initialize handshake. */
export const DEFAULT_INITIALIZE_TIMEOUT_MS = 10_000

/** Internal generic process launch used by the transport and fake-runtime tests. */
export interface RuntimeProcessOptions {
  command: string
  args: string[]
  cwd?: string
  /** Materialize the complete child environment when the client starts its subprocess. */
  environment: () => NodeJS.ProcessEnv
  description: string
  initializeTimeoutMs: number
  requestTimeoutMs?: number
  shutdownTimeoutMs?: number
  disposeEofGraceMs?: number
  disposeGraceMs?: number
}

/** Node argv plus internal profile patches required by one resolved genhai entry. */
export interface GenhaiNodeLaunch {
  /** Arguments before the profile selector. */
  nodeArgs: string[]
  /** Internal patches applied below caller-supplied patches. */
  patches: string[]
  /** Environment values required by the resolved entry mode. */
  environment: NodeJS.ProcessEnv
}

interface PackageManifest {
  version?: unknown
  bin?: unknown
}

/** Read a package manifest from one resolved package.json URL. */
function manifest(url: string): PackageManifest {
  return JSON.parse(readFileSync(fileURLToPath(url), 'utf8')) as PackageManifest
}

/**
 * Resolve and version-check a genhai executable from package manifests.
 * @param genhaiManifestUrl - resolved URL of the genhai package manifest.
 * @param clientManifestUrl - resolved URL of the SDK client manifest.
 * @returns the absolute genhai executable path.
 */
export function resolveGenhaiBinFromManifests(genhaiManifestUrl: string, clientManifestUrl: string): string {
  const genhaiManifest = manifest(genhaiManifestUrl)
  const clientManifest = manifest(clientManifestUrl)
  if (typeof genhaiManifest.version !== 'string' || genhaiManifest.version !== clientManifest.version) {
    throw new Error(`genhai SDK client ${String(clientManifest.version)} requires the same genhai version, got ${String(genhaiManifest.version)}`)
  }
  const bin = typeof genhaiManifest.bin === 'object' && genhaiManifest.bin !== null
    ? (genhaiManifest.bin as Record<string, unknown>).genhai
    : genhaiManifest.bin
  if (typeof bin !== 'string' || bin === '') throw new Error('@ss200052/genhai declares no genhai executable')
  return resolve(dirname(fileURLToPath(genhaiManifestUrl)), bin)
}

/**
 * Resolve and version-check the built genhai executable installed with this SDK.
 * @returns the absolute built executable path, whether or not it exists in a source checkout.
 */
export function installedGenhaiBin(): string {
  return resolveGenhaiBinFromManifests(
    import.meta.resolve('@ss200052/genhai/package.json'),
    new URL('../package.json', import.meta.url).href,
  )
}

/**
 * Resolve the Node launch for one same-version genhai package.
 * @param genhaiManifestUrl - resolved URL of the genhai package manifest.
 * @param clientManifestUrl - resolved URL of the SDK client manifest.
 * @param sourceLoaderUrl - optional absolute tsx loader URL for deterministic tests.
 * @returns built output, or the source entry plus its compatibility patch and tsx environment.
 */
export function resolveGenhaiNodeLaunchFromManifests(
  genhaiManifestUrl: string,
  clientManifestUrl: string,
  sourceLoaderUrl?: string,
): GenhaiNodeLaunch {
  const bin = resolveGenhaiBinFromManifests(genhaiManifestUrl, clientManifestUrl)
  if (existsSync(bin)) return { nodeArgs: [bin], patches: [], environment: {} }

  const packageDir = dirname(fileURLToPath(genhaiManifestUrl))
  const sourceBin = resolve(packageDir, 'src/bin.ts')
  const sourcePatch = resolve(packageDir, 'src/sdk-source.cordis.patch.yml')
  const sourceTsconfig = resolve(packageDir, 'tsconfig.json')
  if (!existsSync(sourceBin) || !existsSync(sourcePatch) || !existsSync(sourceTsconfig)) {
    throw new Error(
      `@ss200052/genhai is missing its built executable ${bin} and complete source launch files ${sourceBin}, ${sourcePatch}, ${sourceTsconfig}`,
    )
  }
  const loader = sourceLoaderUrl ?? import.meta.resolve('tsx/esm')
  return {
    nodeArgs: ['--import', loader, sourceBin],
    patches: [sourcePatch],
    environment: { TSX_TSCONFIG_PATH: sourceTsconfig },
  }
}

/**
 * Resolve the installed genhai package to a built or source Node launch.
 * @returns the launch descriptor for the current checkout or installed package.
 */
function installedGenhaiNodeLaunch(): GenhaiNodeLaunch {
  return resolveGenhaiNodeLaunchFromManifests(
    import.meta.resolve('@ss200052/genhai/package.json'),
    new URL('../package.json', import.meta.url).href,
  )
}

/**
 * Resolve caller-relative filesystem inputs and construct canonical genhai argv.
 * @param options - public SDK launch options.
 * @param callerCwd - parent-process directory used for lexical resolution.
 * @returns one generic subprocess spec for the JSON-RPC transport.
 */
export function resolveGenhaiLaunch(
  options: HarnessClientOptions = {},
  callerCwd: string = process.cwd(),
): RuntimeProcessOptions {
  const profile = options.profile ?? 'sdk'
  const genhaiLaunch = options.genhaiBin === undefined
    ? installedGenhaiNodeLaunch()
    : { nodeArgs: [resolve(callerCwd, options.genhaiBin)], patches: [], environment: {} }
  const patches = [
    ...genhaiLaunch.patches,
    ...(options.patches ?? []).map(path => resolve(callerCwd, path)),
  ]
  const genhaiHome = options.genhaiHome === undefined ? undefined : resolve(callerCwd, options.genhaiHome)
  return {
    command: process.execPath,
    args: [...genhaiLaunch.nodeArgs, '--profile', profile, ...patches.flatMap(path => ['--patch', path])],
    ...options.processCwd === undefined ? {} : { cwd: resolve(callerCwd, options.processCwd) },
    environment: () => ({
      ...(options.env ?? process.env),
      ...genhaiLaunch.environment,
      ...genhaiHome === undefined ? {} : { GENHAI_HOME: genhaiHome },
    }),
    description: `genhai profile ${JSON.stringify(profile)}`,
    initializeTimeoutMs: options.initializeTimeoutMs ?? DEFAULT_INITIALIZE_TIMEOUT_MS,
    ...options.requestTimeoutMs === undefined ? {} : { requestTimeoutMs: options.requestTimeoutMs },
    ...options.shutdownTimeoutMs === undefined ? {} : { shutdownTimeoutMs: options.shutdownTimeoutMs },
    ...options.disposeEofGraceMs === undefined ? {} : { disposeEofGraceMs: options.disposeEofGraceMs },
    ...options.disposeGraceMs === undefined ? {} : { disposeGraceMs: options.disposeGraceMs },
  }
}
