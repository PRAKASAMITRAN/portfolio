import { describe, it, expect } from 'vitest';
import { isCurrentlyInQuietHours, QuietHoursConfig } from '../lib/notifications/quiet-hours';

describe('Quiet Hours Notification Rules', () => {
  it('returns not quiet when quiet hours are disabled', () => {
    const config: QuietHoursConfig = {
      quietHoursEnabled: false,
      quietHoursStart: '22:00',
      quietHoursEnd: '08:00',
      quietHoursTimezone: 'UTC',
    };

    const result = isCurrentlyInQuietHours(config, new Date('2026-11-15T23:30:00Z'));
    expect(result.isQuiet).toBe(false);
  });

  it('detects quiet time for midnight-spanning window (e.g. 22:00 to 08:00)', () => {
    const config: QuietHoursConfig = {
      quietHoursEnabled: true,
      quietHoursStart: '22:00',
      quietHoursEnd: '08:00',
      quietHoursTimezone: 'UTC',
    };

    // 23:15 UTC -> inside quiet hours
    const nightTime = new Date('2026-11-15T23:15:00Z');
    expect(isCurrentlyInQuietHours(config, nightTime).isQuiet).toBe(true);

    // 04:30 UTC -> inside quiet hours
    const earlyMorning = new Date('2026-11-15T04:30:00Z');
    expect(isCurrentlyInQuietHours(config, earlyMorning).isQuiet).toBe(true);

    // 14:00 UTC -> active daytime (not quiet)
    const afternoon = new Date('2026-11-15T14:00:00Z');
    expect(isCurrentlyInQuietHours(config, afternoon).isQuiet).toBe(false);
  });

  it('detects quiet time for same-day afternoon window', () => {
    const config: QuietHoursConfig = {
      quietHoursEnabled: true,
      quietHoursStart: '13:00',
      quietHoursEnd: '15:00',
      quietHoursTimezone: 'UTC',
    };

    const inside = new Date('2026-11-15T14:15:00Z');
    expect(isCurrentlyInQuietHours(config, inside).isQuiet).toBe(true);

    const outside = new Date('2026-11-15T16:00:00Z');
    expect(isCurrentlyInQuietHours(config, outside).isQuiet).toBe(false);
  });
});
