import { createResendAdapter } from './resendAdapter.js';
import { createWhatsAppAdapter, buildWhatsAppConfirmationLink } from './whatsappAdapter.js';

const SALON_NUMBER = '254726875953';
const SALON_EMAIL = 'hello@minniemisssalon.co.ke';

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function createChannels(env, fetchImpl) {
  return {
    email: createResendAdapter({
      apiKey: env.RESEND_API_KEY || '',
      fromAddress: env.EMAIL_FROM || `Minnie Miss Spa & Salon <bookings@minniemisssalon.co.ke>`,
      fetchImpl,
    }),
    whatsapp: createWhatsAppAdapter({
      token: env.WHATSAPP_CLOUD_TOKEN || '',
      phoneNumberId: env.WHATSAPP_PHONE_NUMBER_ID || '',
      fetchImpl,
    }),
  };
}

function layout(intro, rows, footer = '') {
  const cells = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px;color:#525266;">${escapeHtml(label)}</td><td style="padding:8px;font-weight:600;">${escapeHtml(value)}</td></tr>`,
    )
    .join('');
  return `<div style="font-family:Arial,sans-serif;color:#1E1828;max-width:560px;margin:0 auto;padding:24px;background:#FFF8FA;">
<h2 style="color:#C82E6B;margin-top:0;">Minnie Miss Spa &amp; Salon</h2>
<p>${escapeHtml(intro)}</p>
<table style="width:100%;border-collapse:collapse;background:#FFFFFF;">${cells}</table>
${footer}</div>`;
}

const priceText = (kes) =>
  kes > 0 ? `From KSh ${Number(kes).toLocaleString('en-KE')}` : 'Price on request';
const when = (b) => `${b.preferredDate} at ${b.preferredTime}`;

/** Send every message independently so one failing channel never blocks the others. */
async function settle(jobs) {
  const names = Object.keys(jobs);
  const results = await Promise.allSettled(names.map((name) => jobs[name]()));
  return Object.fromEntries(
    results.map((r, i) => [
      names[i],
      r.status === 'fulfilled' ? r.value : { failed: true, reason: r.reason?.message || 'unknown' },
    ]),
  );
}

export function notifyNewBooking(booking, env = process.env, { fetchImpl = fetch } = {}) {
  const { email, whatsapp } = createChannels(env, fetchImpl);
  const parentLink = buildWhatsAppConfirmationLink(booking, booking.phone);

  return settle({
    staffEmail: () =>
      email.sendEmail({
        to: env.SALON_NOTIFICATION_EMAIL || SALON_EMAIL,
        subject: `New booking ${booking.bookingRef}: ${booking.serviceName}`,
        replyTo: booking.parentEmail || undefined,
        html: layout(
          `New appointment request ${booking.bookingRef}.`,
          [
            ['Child', `${booking.childName} (age ${booking.childAge})`],
            ['Parent', `${booking.parentName}, ${booking.phone}`],
            ['Service', booking.serviceName],
            ['When', when(booking)],
            ['Price', priceText(booking.priceKes)],
            ['Notes', booking.notes || '-'],
          ],
          `<p><a href="${escapeHtml(parentLink)}">Message this parent on WhatsApp</a></p>`,
        ),
      }),
    parentEmail: () =>
      email.sendEmail({
        to: booking.parentEmail,
        subject: `We received your booking request (${booking.bookingRef})`,
        html: layout(
          'Thank you. We have your request and will confirm it shortly.',
          [
            ['Reference', booking.bookingRef],
            ['Service', booking.serviceName],
            ['When', when(booking)],
            ['Price', priceText(booking.priceKes)],
          ],
        ),
      }),
    staffWhatsApp: () =>
      whatsapp.sendTemplate({
        to: env.WHATSAPP_STAFF_NUMBER || SALON_NUMBER,
        template: env.WHATSAPP_TEMPLATE_STAFF_NEW,
        language: env.WHATSAPP_TEMPLATE_LANGUAGE,
        params: [booking.bookingRef, booking.serviceName, when(booking), booking.phone],
      }),
  });
}

/** Tell the parent when staff confirm or cancel. */
export function notifyBookingStatus(booking, env = process.env, { fetchImpl = fetch } = {}) {
  const messages = {
    confirmed: {
      subject: `Confirmed: ${booking.serviceName} on ${booking.preferredDate}`,
      intro: 'Your appointment is confirmed. We look forward to seeing you.',
      template: env.WHATSAPP_TEMPLATE_CONFIRMED,
    },
    cancelled: {
      subject: `Cancelled: booking ${booking.bookingRef}`,
      intro: 'Your appointment has been cancelled. Message us on WhatsApp to choose another time.',
      template: env.WHATSAPP_TEMPLATE_CANCELLED,
    },
  };
  const message = messages[booking.status];
  if (!message) return Promise.resolve({});
  const { email, whatsapp } = createChannels(env, fetchImpl);

  return settle({
    parentEmail: () =>
      email.sendEmail({
        to: booking.parentEmail,
        subject: message.subject,
        html: layout(message.intro, [
          ['Reference', booking.bookingRef],
          ['Service', booking.serviceName],
          ['When', when(booking)],
        ]),
      }),
    parentWhatsApp: () =>
      whatsapp.sendTemplate({
        to: booking.phone,
        template: message.template,
        language: env.WHATSAPP_TEMPLATE_LANGUAGE,
        params: [booking.bookingRef, booking.serviceName, when(booking)],
      }),
  });
}

export function notifyNewPartnerInquiry(inquiry, env = process.env, { fetchImpl = fetch } = {}) {
  const { email } = createChannels(env, fetchImpl);
  return settle({
    staffEmail: () =>
      email.sendEmail({
        to: env.SALON_NOTIFICATION_EMAIL || SALON_EMAIL,
        subject: `Partner inquiry: ${inquiry.organization}`,
        replyTo: inquiry.email,
        html: layout('New partnership inquiry.', [
          ['Organization', inquiry.organization],
          ['Contact', `${inquiry.contactName}, ${inquiry.email}, ${inquiry.phone || 'no phone'}`],
          ['Track', inquiry.partnershipType],
          ['Message', inquiry.message],
        ]),
      }),
  });
}

export { buildWhatsAppConfirmationLink };
