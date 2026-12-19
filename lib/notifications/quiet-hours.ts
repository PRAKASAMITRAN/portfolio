export interface QuietHoursConfig {
  quietHoursEnabled: boolean;
  quietHoursStart: string; // "22:00"
  quietHoursEnd: string; // "08:00"
  quietHoursTimezone: string; // "UTC", "America/New_York", "Asia/Kolkata", etc.
}

/**
 * Parses "HH:MM" into minutes from start of day.
 */
function parseTimeToMinutes(timeStr: string): number {
  const parts = timeStr.split(':').map((p) => parseInt(p, 10));
  const hours = isNaN(parts[0]) ? 0 : parts[0];
  const minutes = isNaN(parts[1]) ? 0 : parts[1];
  return hours * 60 + minutes;
}

/**
 * Checks whether the current moment falls inside the user's configured quiet hours window.
 */
export function isCurrentlyInQuietHours(
  config: QuietHoursConfig,
  currentTime: Date = new Date()
): { isQuiet: boolean; startStr: string; endStr: string } {
  if (!config.quietHoursEnabled) {
    return { isQuiet: false, startStr: config.quietHoursStart, endStr: config.quietHoursEnd };
  }

  try {
    // Format current time into user's timezone
    const tz = config.quietHoursTimezone || 'UTC';
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hour: 'numeric',
      minute: 'numeric',
      hour12: false,
    });

    const parts = formatter.formatToParts(currentTime);
    const hour = parseInt(parts.find((p) => p.type === 'hour')?.value || '0', 10);
    const minute = parseInt(parts.find((p) => p.type === 'minute')?.value || '0', 10);
    const currentMinutes = hour * 60 + minute;

    const startMinutes = parseTimeToMinutes(config.quietHoursStart);
    const endMinutes = parseTimeToMinutes(config.quietHoursEnd);

    let isQuiet = false;

    if (startMinutes < endMinutes) {
      // Quiet window during same day (e.g. 13:00 to 15:00)
      isQuiet = currentMinutes >= startMinutes && currentMinutes < endMinutes;
    } else {
      // Quiet window spanning midnight (e.g. 22:00 to 08:00)
      isQuiet = currentMinutes >= startMinutes || currentMinutes < endMinutes;
    }

    return {
      isQuiet,
      startStr: config.quietHoursStart,
      endStr: config.quietHoursEnd,
    };
  } catch {
    // If timezone is invalid, fallback to UTC
    return { isQuiet: false, startStr: config.quietHoursStart, endStr: config.quietHoursEnd };
  }
}
