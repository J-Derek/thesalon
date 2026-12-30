const DAY_MS = 86_400_000;
const NAIROBI_OFFSET_MS = 3 * 3_600_000; // Kenya is UTC+3 all year.

export function nairobiNow(now = new Date()) {
  const shifted = new Date(now.getTime() + NAIROBI_OFFSET_MS).toISOString();
  return { date: shifted.slice(0, 10), minutes: toMinutes(shifted.slice(11, 16)) };
}

export function toMinutes(hhmm) {
  const [h, m] = String(hhmm).split(':').map(Number);
  return h * 60 + m;
}

/** Day of week (0 = Sunday) for a real calendar date, or null if the date does not exist. */
export function weekdayOf(ymd) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(ymd))) return null;
  const parsed = new Date(`${ymd}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== ymd) return null;
  return parsed.getUTCDay();
}

export function daysBetween(fromYmd, toYmd) {
  return Math.round((Date.parse(`${toYmd}T00:00:00Z`) - Date.parse(`${fromYmd}T00:00:00Z`)) / DAY_MS);
}

/** Start times on a date that fit opening hours and, for today, have not passed. */
export function openSlots({ date, durationMins, booking, now = new Date() }) {
  const weekday = weekdayOf(date);
  if (weekday === null || weekday === 0) return [];

  const today = nairobiNow(now);
  const ahead = daysBetween(today.date, date);
  if (ahead < 0 || ahead > (booking.maxDaysAhead ?? 90)) return [];

  const saturday = weekday === 6;
  const slots = (saturday ? booking.saturdaySlots : booking.weekdaySlots) ?? [];
  const closes = toMinutes(saturday ? booking.saturdayCloses : booking.weekdayCloses);
  return slots.filter((slot) => {
    const start = toMinutes(slot);
    if (start + durationMins > closes) return false;
    return ahead > 0 || start > today.minutes;
  });
}

/** True when a new [start, end) range keeps simultaneous appointments within capacity. */
export function fitsCapacity(entries, start, end, capacity) {
  const overlapping = entries.filter((e) => e.start < end && e.end > start);
  const peaks = [start, ...overlapping.map((e) => Math.max(e.start, start))];
  return peaks.every(
    (t) => overlapping.filter((e) => e.start <= t && e.end > t).length < capacity,
  );
}
