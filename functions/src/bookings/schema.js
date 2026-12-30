import { z } from 'zod';

export function normalizeKenyanPhone(raw) {
  const stripped = String(raw || '').replace(/[\s\-()]/g, '');
  if (/^\+254[17]\d{8}$/.test(stripped)) return stripped;
  if (/^254[17]\d{8}$/.test(stripped)) return `+${stripped}`;
  if (/^0[17]\d{8}$/.test(stripped)) return `+254${stripped.slice(1)}`;
  return null;
}

export const CreateBookingSchema = z.object({
  parentName: z.string().trim().min(2).max(100),
  phone: z
    .string()
    .max(30)
    .transform((value, ctx) => {
      const phone = normalizeKenyanPhone(value);
      if (!phone) {
        ctx.addIssue({ code: 'custom', message: 'Enter a valid Kenyan phone number.' });
        return z.NEVER;
      }
      return phone;
    }),
  parentEmail: z.union([z.literal(''), z.email().max(160)]).default(''),
  childName: z.string().trim().min(1).max(80),
  childAge: z.coerce.number().int().min(2).max(12),
  serviceId: z.string().regex(/^[a-z0-9-]{1,80}$/),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  preferredTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  paymentMethod: z.enum(['pay_at_salon', 'deposit_online']).default('pay_at_salon'),
  notes: z.string().trim().max(500).default(''),
});

export const AvailabilitySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  serviceId: z.string().regex(/^[a-z0-9-]{1,80}$/),
});

export const LookupSchema = z.object({
  bookingRef: z.string().trim().toUpperCase().regex(/^MM-[A-Z0-9]{4,8}$/),
  phoneLast4: z.string().trim().regex(/^\d{4}$/),
});

export const UpdateStatusSchema = z.object({
  bookingId: z.string().min(4).max(128).regex(/^[^/]+$/),
  status: z.enum(['pending', 'confirmed', 'completed', 'cancelled']),
  paymentStatus: z
    .enum(['unpaid', 'pending_payment', 'deposit_paid', 'paid_at_salon', 'payment_review', 'refunded'])
    .optional(),
});
