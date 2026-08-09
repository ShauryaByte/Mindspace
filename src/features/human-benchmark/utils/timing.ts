import { MIN_DELAY_MS, MAX_DELAY_MS } from '../constants';

/**
 * Returns a randomized delay in milliseconds to prevent anticipation.
 */
export function getRandomDelay(minMs = MIN_DELAY_MS, maxMs = MAX_DELAY_MS): number {
  return Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;
}

/**
 * High precision timestamp using performance.now()
 */
export function getNowTimestamp(): number {
  if (typeof window !== 'undefined' && window.performance) {
    return window.performance.now();
  }
  return Date.now();
}
