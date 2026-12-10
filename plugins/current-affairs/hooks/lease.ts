// The claim one session makes on the store before it summarizes transcripts, so every other open
// session draws from the stored summaries until it runs out.
export type ScanLease = { untilMs: number }

/** Whether what the store holds is a claim still running at `nowMs`; anything else is free to take. */
export function isLeaseLive(stored: unknown, nowMs: number): stored is ScanLease {
  if (typeof stored !== 'object' || stored === null) return false
  const untilMs = (stored as { untilMs?: unknown }).untilMs
  return typeof untilMs === 'number' && Number.isFinite(untilMs) && untilMs > nowMs
}
