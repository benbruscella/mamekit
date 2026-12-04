import assert from 'node:assert/strict';
import { retryDelayMs } from './fetch-acceptance-roms.ts';

// Without Retry-After the waits grow 2, 4, 8 ... s, capped at a minute, so
// sixteen shards' worth of retries no longer land inside one throttle (#321).
assert.deepEqual([1, 2, 3, 4, 5, 6, 7].map(attempt => retryDelayMs(attempt, null)),
  [2_000, 4_000, 8_000, 16_000, 32_000, 60_000, 60_000]);

// Retry-After in seconds or as an HTTP date is honoured, within the same cap.
assert.equal(retryDelayMs(1, '5'), 5_000);
assert.equal(retryDelayMs(1, '600'), 60_000);
const now = Date.parse('Fri, 04 Dec 2026 10:00:00 GMT');
assert.equal(retryDelayMs(1, 'Fri, 04 Dec 2026 10:00:20 GMT', now), 20_000);

// An unreadable one falls back to the growing wait.
assert.equal(retryDelayMs(2, 'soon'), 4_000);
