import { describe, it, expect, beforeEach } from 'vitest';
import { resolveRuntimeEnv } from '../config/env';
import { buildWhatsAppUrl } from '../config/salonConfig';
import { resetLocalDb } from '../services/localStore';
import { createBooking, lookupBooking, listBookings } from '../services/bookingsRepository';
import { createPartnerInquiry, listPartnerInquiries } from '../services/partnersRepository';
import { requestDepositCheckout } from '../services/paymentClient';

describe('env resolver, repositories, and payment fallback adapters', () => {
  beforeEach(() => {
    resetLocalDb();
  });

  it('selects local-fallback gracefully when Firebase keys are missing', () => {
    const env = resolveRuntimeEnv({});
    expect(env.mode).toBe('local-fallback');
    expect(env.firebaseConfig).toBeNull();
    expect(env.missingKeys.length).toBe(6);
  });

  it('never runs demo or emulator mode in a public build', () => {
    expect(resolveRuntimeEnv({ PROD: true }).mode).toBe('whatsapp-only');
    expect(resolveRuntimeEnv({ PROD: true, VITE_USE_EMULATORS: 'true' }).mode).toBe('whatsapp-only');
  });

  it('selects emulator mode when VITE_USE_EMULATORS=true', () => {
    const env = resolveRuntimeEnv({ VITE_USE_EMULATORS: 'true' });
    expect(env.mode).toBe('emulator');
    expect(env.firebaseConfig.projectId).toBe('demo-minnie-miss');
  });

  it('creates and looks up a guest booking in local fallback mode', async () => {
    const created = await createBooking(
      {
        parentName: 'Grace Njeri',
        phone: '0722334455',
        parentEmail: 'grace@example.com',
        childName: 'Imani',
        childAge: 5,
        serviceId: 'braids-and-plaits',
        preferredDate: '2027-01-14',
        preferredTime: '11:00',
        paymentMethod: 'pay_at_salon',
        notes: 'First visit',
      },
      {
        service: { id: 'braids-and-plaits', name: 'Braids & Plaits', priceKes: 1500, durationMins: 60 },
      },
    );

    expect(created.bookingRef).toMatch(/^MM-[A-Z0-9]{6}$/);
    expect(created.status).toBe('pending');
    expect(created.phone).toBe('+254722334455');

    const lookedUp = await lookupBooking(created.bookingRef, '4455');
    expect(lookedUp.serviceName).toBe('Braids & Plaits');
    expect(lookedUp.childFirstName).toBe('Imani');

    await expect(lookupBooking(created.bookingRef, '0000')).rejects.toThrow();
    const all = await listBookings();
    expect(all.some((b) => b.bookingRef === created.bookingRef)).toBe(true);
  });

  it('stores partner inquiries and returns graceful payment fallback when unconfigured', async () => {
    await createPartnerInquiry({
      organization: 'Nairobi Youth Trust',
      contactName: 'David Otieno',
      email: 'david@nytrust.org',
      phone: '+254701000222',
      partnershipType: 'corporate_csr',
      message: 'We would love to sponsor 10 vocational scholarships.',
    });

    const inquiries = await listPartnerInquiries();
    expect(inquiries[0].organization).toBe('Nairobi Youth Trust');

    const checkout = await requestDepositCheckout('demo-booking-1');
    expect(checkout.configured).toBe(false);

    const wa = buildWhatsAppUrl('Hello Minnie Miss');
    expect(wa).toMatch(/^https:\/\/wa\.me\/254726875953\?text=/);
  });
});
