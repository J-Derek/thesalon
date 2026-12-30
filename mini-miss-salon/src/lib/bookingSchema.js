import { z } from 'zod';
import { DEFAULT_SALON_CONFIG } from '../config/salonConfig';

/**
 * Parse YYYY-MM-DD in local calendar time to avoid UTC off-by-one shifts.
 */
export function parseLocalDateYmd(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || ''))) return null;
  const [year, month, day] = dateStr.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  parsed.setHours(0, 0, 0, 0);
  return parsed;
}

function toYmd(date) {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

export function addDaysYmd(ymd, days) {
  const date = parseLocalDateYmd(ymd);
  date.setDate(date.getDate() + days);
  return toYmd(date);
}

const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** The salon's current date and time, wherever the visitor's phone thinks it is. */
export function nairobiNow(now = new Date()) {
  const shifted = new Date(now.getTime() + 3 * 3_600_000).toISOString();
  return { date: shifted.slice(0, 10), minutes: toMinutes(shifted.slice(11, 16)) };
}

export function getTodayYmd(now) {
  return nairobiNow(now).date;
}

export function getNextAvailableDateYmd(now) {
  const next = addDaysYmd(getTodayYmd(now), 1);
  return parseLocalDateYmd(next).getDay() === 0 ? addDaysYmd(next, 1) : next;
}

/**
 * Normalize Kenyan mobile numbers (+2547XX / +2541XX / 07XX / 01XX / 2547XX) to +254XXXXXXXXX.
 */
export function normalizeKenyanPhone(raw) {
  const stripped = String(raw || '').replace(/[\s\-()]/g, '');
  if (/^\+254[17]\d{8}$/.test(stripped)) return stripped;
  if (/^254[17]\d{8}$/.test(stripped)) return `+${stripped}`;
  if (/^0[17]\d{8}$/.test(stripped)) return `+254${stripped.slice(1)}`;
  return null;
}

/**
 * Start times that fit opening hours. Mirrors functions/src/bookings/schedule.js, which has
 * the final say and also knows which times are already taken.
 */
export function getTimeSlotsForDate(
  dateStr,
  { booking = DEFAULT_SALON_CONFIG.booking, durationMins = 30, now } = {},
) {
  const parsed = parseLocalDateYmd(dateStr);
  const today = nairobiNow(now);
  if (!parsed || parsed.getDay() === 0 || dateStr < today.date) return [];

  const saturday = parsed.getDay() === 6;
  const closes = toMinutes(saturday ? booking.saturdayCloses : booking.weekdayCloses);
  return (saturday ? booking.saturdaySlots : booking.weekdaySlots).filter((slot) => {
    const start = toMinutes(slot);
    return start + durationMins <= closes && (dateStr > today.date || start > today.minutes);
  });
}

/** Build the form schema from live salon settings so hours changed by staff apply at once. */
export const createBookingSchema = ({ booking = DEFAULT_SALON_CONFIG.booking, services = [] } = {}) =>
  z
  .object({
    parentName: z
      .string()
      .trim()
      .min(2, "Please enter parent or guardian's full name.")
      .max(100, 'Name must be 100 characters or fewer.'),
    phone: z
      .string()
      .trim()
      .refine((val) => normalizeKenyanPhone(val) !== null, {
        message: 'Enter a valid Kenyan phone number (e.g. +254 712 345 678 or 0712 345 678).',
      }),
    parentEmail: z
      .string()
      .trim()
      .max(160, 'Email must be 160 characters or fewer.')
      .refine((val) => val === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
        message: 'Enter a valid email address or leave this blank.',
      }),
    childName: z
      .string()
      .trim()
      .min(1, "Please enter your child's name.")
      .max(80, "Child's name must be 80 characters or fewer."),
    childAge: z.coerce
      .number({ message: 'Enter an age between 2 and 12.' })
      .int('Please enter a whole number for age.')
      .min(2, 'Minnie Miss welcomes little queens aged 2 to 12.')
      .max(12, 'Minnie Miss welcomes little queens aged 2 to 12.'),
    serviceId: z.string().trim().min(1, 'Please select a service.'),
    preferredDate: z
      .string()
      .trim()
      .refine((val) => parseLocalDateYmd(val) !== null, {
        message: 'Please choose a valid appointment date.',
      })
      .refine(
        (val) => {
          const picked = parseLocalDateYmd(val);
          if (!picked) return false;
          return val >= getTodayYmd();
        },
        { message: 'Please choose today or a future date.' },
      )
      .refine(
        (val) => {
          const picked = parseLocalDateYmd(val);
          return picked !== null && picked.getDay() !== 0;
        },
        { message: 'We are closed on Sundays. Please pick Monday–Saturday.' },
      )
      .refine((val) => val <= addDaysYmd(getTodayYmd(), booking.maxDaysAhead), {
        message: `Please choose a date within the next ${booking.maxDaysAhead} days.`,
      }),
    preferredTime: z
      .string()
      .trim()
      .regex(/^\d{2}:\d{2}$/, 'Please choose an available time slot.'),
    paymentMethod: z.enum(['pay_at_salon', 'deposit_online']),
    notes: z
      .string()
      .trim()
      .max(500, 'Notes must be 500 characters or fewer.')
      .optional()
      .default(''),
  })
  .superRefine((data, ctx) => {
    const service = services.find((item) => item.id === data.serviceId);
    const validSlots = getTimeSlotsForDate(data.preferredDate, {
      booking,
      durationMins: service?.durationMins,
    });
    if (!validSlots.includes(data.preferredTime)) {
      ctx.addIssue({
        code: 'custom',
        path: ['preferredTime'],
        message: 'Please choose an available time.',
      });
    }
  });
