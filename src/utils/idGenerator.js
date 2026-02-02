/**
 * Generates a unique session ID.
 * Uses crypto.randomUUID() if available, otherwise falls back to a timestamp + random number combination.
 * This ensures compatibility with older browsers and non-secure contexts (HTTP).
 * @returns {string} A unique session ID
 */
export function generateSessionId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Fallback for HTTP / older browsers
  return 'session-' + Date.now() + '-' + Math.random().toString(36).slice(2);
}
