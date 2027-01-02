export type CountdownMode = 'countdown' | 'launch-day' | 'post-date';

export interface ScarousCountdownState {
  mode: CountdownMode;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  istDate: string;
  headlineDate: string;
}

export const SCAROUS_LAUNCH_DATE_LABEL = '11 January 2027';
export const SCAROUS_TARGET_IST_ISO = '2027-01-11T00:00:00+05:30';
export const SCAROUS_TARGET_UTC_MS = Date.parse(SCAROUS_TARGET_IST_ISO);

const istDateFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/**
 * Returns the calendar date string (`YYYY-MM-DD`) in India Standard Time (`Asia/Kolkata`).
 */
export function getIstCalendarDate(nowMs: number = Date.now()): string {
  const parts = istDateFormatter.formatToParts(new Date(nowMs));
  const year = parts.find((p) => p.type === 'year')?.value ?? '1970';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

/**
 * Computes countdown state relative to the beginning of 11 January 2027 in `Asia/Kolkata`.
 * Handles pre-launch countdown, launch-day transition, and post-date neutral status without negative values.
 */
export function getScarousCountdownState(
  nowMs: number = Date.now()
): ScarousCountdownState {
  const istDate = getIstCalendarDate(nowMs);
  const targetDate = '2027-01-11';

  if (istDate < targetDate) {
    const remainingMs = Math.max(0, SCAROUS_TARGET_UTC_MS - nowMs);
    const totalSeconds = Math.floor(remainingMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return {
      mode: 'countdown',
      days,
      hours,
      minutes,
      seconds,
      istDate,
      headlineDate: SCAROUS_LAUNCH_DATE_LABEL,
    };
  }

  if (istDate === targetDate) {
    return {
      mode: 'launch-day',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      istDate,
      headlineDate: SCAROUS_LAUNCH_DATE_LABEL,
    };
  }

  return {
    mode: 'post-date',
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    istDate,
    headlineDate: SCAROUS_LAUNCH_DATE_LABEL,
  };
}
