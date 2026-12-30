import { createHash } from 'node:crypto';
import { Timestamp } from 'firebase-admin/firestore';
import { DomainError } from './errors.js';

/**
 * Fixed-window counter in Firestore. Keys are hashed so no phone number or IP address is stored.
 * Set a Firestore TTL policy on rateLimits.expiresAt to purge old windows automatically.
 */
export async function enforceRateLimit(db, { scope, key, limit, windowSeconds, now = new Date() }) {
  const windowId = Math.floor(now.getTime() / 1000 / windowSeconds);
  const hash = createHash('sha256').update(`${scope}|${key}`).digest('hex').slice(0, 32);
  const ref = db.collection('rateLimits').doc(`${scope}_${hash}_${windowId}`);

  const allowed = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const count = snap.exists ? snap.data().count : 0;
    if (count >= limit) return false;
    tx.set(ref, {
      count: count + 1,
      expiresAt: Timestamp.fromMillis((windowId + 2) * windowSeconds * 1000),
    });
    return true;
  });

  if (!allowed) {
    throw new DomainError(
      'resource-exhausted',
      'Too many attempts. Please wait a while, or message us on WhatsApp.',
    );
  }
}
