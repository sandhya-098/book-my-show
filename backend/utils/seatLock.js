const { randomUUID } = require('crypto');

const LOCK_TTL_MS = 2 * 60 * 1000; // 2 minutes
const locks = new Map(); // key -> { value, userId, expiresAt }

function acquireLock(showId, seatId, userId) {
  const lockKey = `${showId}:${seatId}`;
  const now = Date.now();
  const existing = locks.get(lockKey);

  if (existing && existing.expiresAt > now) {
    return null; // already locked by someone else
  }

  const lockValue = randomUUID();
  locks.set(lockKey, { value: lockValue, userId, expiresAt: now + LOCK_TTL_MS });
  return { lockKey, lockValue, expiresInMs: LOCK_TTL_MS };
}

function validateLock(lockKey, lockValue, userId) {
  const current = locks.get(lockKey);
  if (!current) return false;
  const now = Date.now();
  if (current.expiresAt <= now) {
    locks.delete(lockKey);
    return false;
  }
  return current.value === lockValue && current.userId === userId;
}

function releaseLock(lockKey, lockValue) {
  const current = locks.get(lockKey);
  if (current && current.value === lockValue) {
    locks.delete(lockKey);
  }
}

// Periodic clean-up to avoid stale entries
setInterval(() => {
  const now = Date.now();
  for (const [key, lock] of locks.entries()) {
    if (lock.expiresAt <= now) {
      locks.delete(key);
    }
  }
}, 60 * 1000).unref();

module.exports = {
  acquireLock,
  validateLock,
  releaseLock,
  LOCK_TTL_MS,
};

