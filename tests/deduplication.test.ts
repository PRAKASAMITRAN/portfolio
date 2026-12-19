import { describe, it, expect } from 'vitest';
import { computeAlertFingerprint } from '../lib/matching/deduplication';

describe('Alert Fingerprinting & Deduplication Engine', () => {
  it('generates deterministic fingerprint for identical content', () => {
    const userId = 'user_123';
    const watchId = 'watch_abc';
    const url = 'https://portal.example.com/notices';
    const keyword = 'internship';
    const excerpt = 'Applications invited for summer internship 2027.';

    const fp1 = computeAlertFingerprint(userId, watchId, url, keyword, excerpt);
    const fp2 = computeAlertFingerprint(userId, watchId, url, keyword, excerpt);

    expect(fp1).toBe(fp2);
    expect(typeof fp1).toBe('string');
    expect(fp1.length).toBe(64); // SHA-256 hex length
  });

  it('normalizes whitespace so minor shifts produce identical fingerprint', () => {
    const userId = 'user_123';
    const watchId = 'watch_abc';
    const url = 'https://portal.example.com/notices';
    const keyword = 'internship';

    const excerpt1 = 'Applications   invited for summer  internship 2027.';
    const excerpt2 = 'Applications invited for summer internship 2027.';

    const fp1 = computeAlertFingerprint(userId, watchId, url, keyword, excerpt1);
    const fp2 = computeAlertFingerprint(userId, watchId, url, keyword, excerpt2);

    expect(fp1).toBe(fp2);
  });

  it('produces distinct fingerprints for different users or different notices', () => {
    const url = 'https://portal.example.com/notices';
    const keyword = 'internship';
    const excerpt = 'Summer internship 2027.';

    const fpUser1 = computeAlertFingerprint('user_1', 'watch_1', url, keyword, excerpt);
    const fpUser2 = computeAlertFingerprint('user_2', 'watch_1', url, keyword, excerpt);
    const fpNotice2 = computeAlertFingerprint('user_1', 'watch_1', url, keyword, 'Scholarship grant 2027.');

    expect(fpUser1).not.toBe(fpUser2);
    expect(fpUser1).not.toBe(fpNotice2);
  });
});
