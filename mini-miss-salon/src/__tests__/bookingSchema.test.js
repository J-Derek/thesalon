import { describe, it, expect } from 'vitest';
import {
  createBookingSchema,
  normalizeKenyanPhone,
  getTimeSlotsForDate,
  getTodayYmd,
} from '../lib/bookingSchema';

function findNextDayOfWeek(targetDay) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 1);
  while (d.getDay() !== targetDay) {
    d.setDate(d.getDate() + 1);
  }
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getPastDateYmd() {
  const d = new Date();
  d.setDate(d.getDate() - 2);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const bookingSchema = createBookingSchema();

describe('bookingSchema & Kenyan phone helpers', () => {
  it('normalizes valid Kenyan phone formats to +254XXXXXXXXX', () => {
    expect(normalizeKenyanPhone('+254 726 875 953')).toBe('+254726875953');
    expect(normalizeKenyanPhone('0712-345-678')).toBe('+254712345678');
    expect(normalizeKenyanPhone('0110123456')).toBe('+254110123456');
    expect(normalizeKenyanPhone('254722111222')).toBe('+254722111222');
    expect(normalizeKenyanPhone('12345')).toBeNull();
    expect(normalizeKenyanPhone('+1 415 555 0100')).toBeNull();
  });

  it('blocks past dates and Sundays', () => {
    const base = {
      parentName: 'Wanjiku Kamau',
      phone: '0712345678',
      parentEmail: '',
      childName: 'Amara',
      childAge: 6,
      serviceId: 'braids-and-plaits',
      preferredTime: '10:00',
      paymentMethod: 'pay_at_salon',
      notes: '',
    };

    const pastRes = bookingSchema.safeParse({ ...base, preferredDate: getPastDateYmd() });
    expect(pastRes.success).toBe(false);

    const sundayRes = bookingSchema.safeParse({ ...base, preferredDate: findNextDayOfWeek(0) });
    expect(sundayRes.success).toBe(false);

    const tuesdayRes = bookingSchema.safeParse({ ...base, preferredDate: findNextDayOfWeek(2) });
    expect(tuesdayRes.success).toBe(true);
  });

  it('enforces Saturday closing time cutoff (last slot 16:00)', () => {
    const nextSat = findNextDayOfWeek(6);
    expect(getTimeSlotsForDate(nextSat)).not.toContain('17:00');
    expect(getTimeSlotsForDate(nextSat)).toContain('16:00');

    const badSat = bookingSchema.safeParse({
      parentName: 'Achieng Otieno',
      phone: '+254722111222',
      parentEmail: 'achieng@example.com',
      childName: 'Zuri',
      childAge: 7,
      serviceId: 'mini-manicure',
      preferredDate: nextSat,
      preferredTime: '17:00',
      paymentMethod: 'pay_at_salon',
      notes: '',
    });
    expect(badSat.success).toBe(false);
    expect(getTodayYmd()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('hides times that have passed in Nairobi and services that would overrun closing', () => {
    const now = new Date('2027-01-04T07:30:00Z'); // Monday 10:30 in Nairobi
    expect(getTimeSlotsForDate('2027-01-04', { now })[0]).toBe('11:00');
    expect(getTimeSlotsForDate('2027-01-05', { now, durationMins: 75 })).not.toContain('17:00');
    expect(getTimeSlotsForDate('2027-01-10', { now })).toEqual([]);
  });

  it('follows opening hours changed by staff', () => {
    const booking = {
      weekdaySlots: ['19:00'],
      weekdayCloses: '20:00',
      saturdaySlots: [],
      saturdayCloses: '17:00',
      maxDaysAhead: 90,
    };
    const res = createBookingSchema({ booking }).safeParse({
      parentName: 'Test Parent',
      phone: '0712345678',
      parentEmail: '',
      childName: 'Nia',
      childAge: 6,
      serviceId: 'braids-and-plaits',
      preferredDate: findNextDayOfWeek(2),
      preferredTime: '19:00',
      paymentMethod: 'pay_at_salon',
    });
    expect(res.success).toBe(true);
  });
});
