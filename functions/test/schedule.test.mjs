import test from 'node:test';
import assert from 'node:assert/strict';
import { fitsCapacity, nairobiNow, openSlots, weekdayOf } from '../src/bookings/schedule.js';
import { CreateBookingSchema } from '../src/bookings/schema.js';

const booking = {
  weekdaySlots: ['09:00', '16:00', '17:00'],
  weekdayCloses: '18:00',
  saturdaySlots: ['09:00', '16:00'],
  saturdayCloses: '17:00',
  maxDaysAhead: 90,
};
const now = new Date('2027-01-04T07:30:00Z'); // Monday 10:30 in Nairobi
const slots = (date, durationMins = 60, at = now) => openSlots({ date, durationMins, booking, now: at });

test('uses Nairobi time, including across midnight', () => {
  assert.deepEqual(nairobiNow(new Date('2027-01-04T22:15:00Z')), { date: '2027-01-05', minutes: 75 });
});

test('rejects Sundays, past dates, impossible dates and dates too far ahead', () => {
  assert.equal(weekdayOf('2027-02-30'), null);
  for (const date of ['2027-01-10', '2027-01-03', '2027-02-30', '2028-01-04']) {
    assert.deepEqual(slots(date), []);
  }
});

test('hides times already passed today and services that would run past closing', () => {
  assert.deepEqual(slots('2027-01-04'), ['16:00', '17:00']);
  assert.deepEqual(slots('2027-01-05', 75), ['09:00', '16:00']);
  assert.deepEqual(slots('2027-01-09', 75), ['09:00']);
});

test('capacity counts true simultaneous overlap', () => {
  const entries = [{ start: 600, end: 660 }, { start: 660, end: 720 }];
  assert.equal(fitsCapacity(entries, 720, 780, 1), true);
  assert.equal(fitsCapacity(entries, 630, 690, 1), false);
  assert.equal(fitsCapacity(entries, 630, 690, 2), true);
});

test('booking input ignores a client-supplied price and normalises the phone', () => {
  const parsed = CreateBookingSchema.parse({
    parentName: 'Test Parent', phone: '0712 345 678', childName: 'Nia', childAge: 6,
    serviceId: 'braids-and-plaits', preferredDate: '2027-01-05', preferredTime: '09:00',
    priceKes: 0, status: 'confirmed',
  });
  assert.equal(parsed.phone, '+254712345678');
  assert.equal('priceKes' in parsed || 'status' in parsed, false);
});
