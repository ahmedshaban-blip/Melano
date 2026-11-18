// How many images to probe at once. Each probe loads a real image in the
// browser; too many at once floods a slow connection and skews timeouts.
export const AUDIT_CONCURRENCY = 4

/**
 * One product image that needs attention.
 * @typedef {{
 *   id: string,
 *   title: string,
 *   url: string,
 *   state: 'broken' | 'unverified',
 *   reason?: 'timeout' | 'error',
 * }} AuditFinding
 */
