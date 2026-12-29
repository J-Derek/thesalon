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

export function getTodayLocalYmd() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getNextAvailableDateYmd() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 1);
  if (d.getDay() === 0) {
    d.setDate(d.getDate() + 1);
  }
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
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

export function getTimeSlotsForDate(dateStr, config = DEFAULT_SALON_CONFIG) {
  const parsed = parseLocalDateYmd(dateStr);
  if (!parsed) return config.booking.weekdaySlots;
  if (parsed.getDay() === 0) return [];
  if (parsed.getDay() === 6) return config.booking.saturdaySlots;
  return config.booking.weekdaySlots;
}

export const bookingSchema = z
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
          const today = parseLocalDateYmd(getTodayLocalYmd());
          return picked >= today;
        },
        { message: 'Please choose today or a future date.' },
      )
      .refine(
        (val) => {
          const picked = parseLocalDateYmd(val);
          return picked !== null && picked.getDay() !== 0;
        },
        { message: 'We are closed on Sundays. Please pick Monday–Saturday.' },
      ),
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
    const validSlots = getTimeSlotsForDate(data.preferredDate);
    if (validSlots.length > 0 && !validSlots.includes(data.preferredTime)) {
      ctx.addIssue({
        code: 'custom',
        path: ['preferredTime'],
        message: 'Selected time is outside our opening hours for that day.',
      });
    }
  });
