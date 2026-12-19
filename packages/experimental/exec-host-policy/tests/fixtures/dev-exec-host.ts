/**
 * The local execution-host provider as a fixture plugin. A profile row finds a bare package name only through the genhai
 * installation's dependency graph, which reaches `genhai-exec-host` and `genhai-exec-host-policy` through the Execution Host
 * bundle but not `genhai-exec-host-local`; this file imports it from this package's development dependencies.
 */
export * from '@ss200052/genhai-exec-host-local'
