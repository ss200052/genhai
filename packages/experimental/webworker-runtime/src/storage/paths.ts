/**
 * Virtual root of the worker host's in-memory filesystem. Kept
 * in one module so the process shim, the path/os shims, and the VFS image
 * collector cannot drift apart.
 */

/** Virtual filesystem root; `process.cwd()` and every absolute path start here. */
export const GENHAI_ROOT = '/genhai'

/** `$GENHAI_HOME`: durable-state directory inside the image. */
export const GENHAI_HOME = `${GENHAI_ROOT}/home`

/** Flat, symlink-free package tree resolved by the worker module loader. */
export const GENHAI_NODE_MODULES = `${GENHAI_ROOT}/node_modules`

/** Image configuration directory: the VFS manifest and the shipped agent presets. */
export const GENHAI_CONFIG = `${GENHAI_ROOT}/config`

/** Default (empty) workspace directory. */
export const GENHAI_WORKSPACE = `${GENHAI_ROOT}/workspace`

/** Temporary directory reported by `os.tmpdir()`. */
export const GENHAI_TMP = `${GENHAI_ROOT}/tmp`
