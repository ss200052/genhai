/** Workload and deadline shared by the first-request worker and its benchmark. */

/** New conversations per GENHAI process: the first one after start, then the later ones it is compared with. */
export const CONVERSATIONS = 4

/** The worker closes GENHAI once this many milliseconds pass, before its parent's own limit kills the worker. */
export const WORKER_DEADLINE_MS = 60_000
