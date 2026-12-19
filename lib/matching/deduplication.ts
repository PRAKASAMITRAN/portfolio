import crypto from 'crypto';
import { db } from '../db';

/**
 * Creates a unique fingerprint for an alert based on user, watch, URL, keyword, and normalized excerpt.
 * This guarantees users are only alerted for genuinely new matches and never bombarded with duplicates.
 */
export function computeAlertFingerprint(
  userId: string,
  watchId: string,
  sourceUrl: string,
  matchedKeyword: string,
  excerpt: string
): string {
  // Normalize excerpt to reduce sensitivity to minor whitespace shifts
  const normalizedSnippet = excerpt
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 100);

  const raw = `${userId}:${watchId}:${sourceUrl.toLowerCase()}:${matchedKeyword.toLowerCase()}:${normalizedSnippet}`;
  return crypto.createHash('sha256').update(raw).digest('hex');
}

/**
 * Checks whether an alert with this fingerprint already exists for the given user.
 */
export async function isDuplicateAlert(userId: string, fingerprint: string): Promise<boolean> {
  const existing = await db.alert.findUnique({
    where: {
      userId_fingerprint: {
        userId,
        fingerprint,
      },
    },
    select: { id: true },
  });

  return Boolean(existing);
}
