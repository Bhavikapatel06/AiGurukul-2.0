'use client';

const LEGACY_ACTIVE_QUIZ_KEY = 'aigurukul_active_quiz_id';
const LEGACY_QUIZ_SESSION_PREFIX = 'aigurukul_quiz_session_';
const USER_ACTIVE_QUIZ_PREFIX = 'aigurukul_active_quiz_id_v2_';
const USER_QUIZ_SESSION_PREFIX = 'aigurukul_quiz_session_v2_';
const USER_QUIZ_CACHE_PREFIX = 'aigurukul_quiz_cache_v2_';

/**
 * Clears active quiz session keys, cached API payloads, and authentication storage
 * so logging out or switching accounts never exposes a previous user's active screen or data.
 * Persistent database history and offline saved user-progress keys are NOT deleted here.
 */
export function clearClientQuizSessionsAndCache(previousUserId?: string): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.removeItem(LEGACY_ACTIVE_QUIZ_KEY);

    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;

      const isLegacyQuizSession = key.startsWith(LEGACY_QUIZ_SESSION_PREFIX);
      const isScopedSessionOrCache =
        key.startsWith(USER_ACTIVE_QUIZ_PREFIX) ||
        key.startsWith(USER_QUIZ_SESSION_PREFIX) ||
        key.startsWith(USER_QUIZ_CACHE_PREFIX);

      if (isLegacyQuizSession || isScopedSessionOrCache) {
        if (!previousUserId || key.includes(previousUserId) || isLegacyQuizSession || isScopedSessionOrCache) {
          keysToRemove.push(key);
        }
      }
    }

    for (const k of keysToRemove) {
      localStorage.removeItem(k);
    }
  } catch {
    // Ignore storage errors
  }
}
