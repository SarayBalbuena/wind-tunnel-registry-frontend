/**
 * How often the progress of the history scan is asked for while it runs.
 * The scan moves one 31-day range at a time (every few seconds at best), so
 * asking more often only returns the same answer and costs a request each time.
 */
export const POLL_MS = 10_000;
