import { describe, expect, it } from 'vitest';
import { formatHebrewDate, formatILS, getPeriodRange, toISODate } from './dates';

describe('toISODate', () => {
  it('formats a plain local date correctly', () => {
    expect(toISODate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('uses local date parts, not UTC — late night does not roll to the next day', () => {
    // 2026-01-05 23:30 local time. toISOString() would push this to UTC and,
    // for timezones east of UTC (e.g. Israel, UTC+2/+3), it could roll back to
    // 2026-01-05T21:30:00.000Z which is still the 5th — but for timezones west
    // of UTC this would roll forward to 2026-01-06. Either way, toISODate must
    // report the LOCAL calendar date, unaffected by the runner's timezone.
    const d = new Date(2026, 0, 5, 23, 30);
    expect(toISODate(d)).toBe('2026-01-05');
  });

  it('uses local date parts for early morning too', () => {
    const d = new Date(2026, 0, 5, 0, 1);
    expect(toISODate(d)).toBe('2026-01-05');
  });

  it('pads single-digit month and day with zeros', () => {
    expect(toISODate(new Date(2026, 8, 3))).toBe('2026-09-03');
  });

  it('handles December 31st correctly (year boundary)', () => {
    expect(toISODate(new Date(2025, 11, 31))).toBe('2025-12-31');
  });

  it('handles January 1st correctly (year boundary)', () => {
    expect(toISODate(new Date(2026, 0, 1))).toBe('2026-01-01');
  });
});

describe('getPeriodRange — daily', () => {
  it('returns today for both from and to', () => {
    const now = new Date(2026, 6, 4); // Saturday, 2026-07-04
    expect(getPeriodRange('daily', now)).toEqual({ from: '2026-07-04', to: '2026-07-04' });
  });

  it('ignores time-of-day components', () => {
    const now = new Date(2026, 6, 4, 23, 59, 59);
    expect(getPeriodRange('daily', now)).toEqual({ from: '2026-07-04', to: '2026-07-04' });
  });
});

describe('getPeriodRange — weekly (calendar week starting Sunday, Israel)', () => {
  it('when "now" is a Sunday, from = today, to = following Saturday', () => {
    // 2026-07-05 is a Sunday.
    const now = new Date(2026, 6, 5);
    expect(now.getDay()).toBe(0);
    expect(getPeriodRange('weekly', now)).toEqual({ from: '2026-07-05', to: '2026-07-11' });
  });

  it('when "now" is a mid-week Wednesday, from = most recent Sunday, to = following Saturday', () => {
    // 2026-07-08 is a Wednesday.
    const now = new Date(2026, 6, 8);
    expect(now.getDay()).toBe(3);
    expect(getPeriodRange('weekly', now)).toEqual({ from: '2026-07-05', to: '2026-07-11' });
  });

  it('when "now" is a Saturday, from = most recent Sunday (6 days back), to = today', () => {
    // 2026-07-11 is a Saturday.
    const now = new Date(2026, 6, 11);
    expect(now.getDay()).toBe(6);
    expect(getPeriodRange('weekly', now)).toEqual({ from: '2026-07-05', to: '2026-07-11' });
  });

  it('handles a week that spans a month boundary', () => {
    // 2026-08-01 is a Saturday; the week started Sunday 2026-07-26.
    const now = new Date(2026, 7, 1);
    expect(now.getDay()).toBe(6);
    expect(getPeriodRange('weekly', now)).toEqual({ from: '2026-07-26', to: '2026-08-01' });
  });

  it('handles a week that spans a year boundary', () => {
    // 2026-01-01 is a Thursday; the week started Sunday 2025-12-28 and ends Saturday 2026-01-03.
    const now = new Date(2026, 0, 1);
    expect(now.getDay()).toBe(4);
    expect(getPeriodRange('weekly', now)).toEqual({ from: '2025-12-28', to: '2026-01-03' });
  });
});

describe('getPeriodRange — monthly', () => {
  it('handles a 31-day month (January)', () => {
    const now = new Date(2026, 0, 15);
    expect(getPeriodRange('monthly', now)).toEqual({ from: '2026-01-01', to: '2026-01-31' });
  });

  it('handles a non-leap February (28 days) — 2026 is not a leap year', () => {
    const now = new Date(2026, 1, 10);
    expect(getPeriodRange('monthly', now)).toEqual({ from: '2026-02-01', to: '2026-02-28' });
  });

  it('handles a leap February (29 days) — 2028 is a leap year', () => {
    const now = new Date(2028, 1, 10);
    expect(getPeriodRange('monthly', now)).toEqual({ from: '2028-02-01', to: '2028-02-29' });
  });

  it('handles December (year-end month)', () => {
    const now = new Date(2026, 11, 25);
    expect(getPeriodRange('monthly', now)).toEqual({ from: '2026-12-01', to: '2026-12-31' });
  });

  it('handles a 30-day month (April)', () => {
    const now = new Date(2026, 3, 1);
    expect(getPeriodRange('monthly', now)).toEqual({ from: '2026-04-01', to: '2026-04-30' });
  });
});

describe('formatILS', () => {
  it('includes the shekel currency symbol', () => {
    expect(formatILS(100)).toContain('₪');
  });

  it('formats whole numbers without unnecessary decimal noise', () => {
    const result = formatILS(1500);
    expect(result).toContain('₪');
    expect(result).toContain('1,500');
  });

  it('formats decimal amounts with up to 2 fraction digits', () => {
    const result = formatILS(42.5);
    expect(result).toContain('₪');
    expect(result).toContain('42.5');
  });

  it('formats zero correctly', () => {
    const result = formatILS(0);
    expect(result).toContain('₪');
    expect(result).toContain('0');
  });

  it('formats negative amounts (e.g. net loss) with the minus sign preserved', () => {
    const result = formatILS(-50);
    expect(result).toContain('50');
    expect(result).toMatch(/-/);
  });
});

describe('formatHebrewDate', () => {
  it('parses the ISO string as a local date and includes day/month/year', () => {
    const result = formatHebrewDate('2026-01-05');
    expect(result).toContain('2026');
    expect(result).toContain('5');
  });

  it('does not shift the day due to UTC parsing (late-year date)', () => {
    const result = formatHebrewDate('2025-12-31');
    expect(result).toContain('2025');
    expect(result).toContain('31');
  });

  it('handles the first day of a month correctly', () => {
    const result = formatHebrewDate('2026-07-01');
    expect(result).toContain('2026');
    expect(result).toContain('1');
  });
});
