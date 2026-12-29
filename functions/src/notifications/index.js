import { createResendAdapter } from './resendAdapter.js';
import { createWhatsAppAdapter, buildWhatsAppConfirmationLink } from './whatsappAdapter.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export async function notifyNewBooking(booking, env = process.env, { fetchImpl = fetch } = {}) {
  const resend = createResendAdapter({
    apiKey: env.RESEND_API_KEY || '',
    fromAddress: env.EMAIL_FROM || 'Minnie Miss Spa & Salon <bookings@minniemisssalon.co.ke>',
    fetchImpl,
  });
  const whatsapp = createWhatsAppAdapter({
    token: env.WHATSAPP_CLOUD_TOKEN || '',
    phoneNumberId: env.WHATSAPP_PHONE_NUMBER_ID || '',
    fetchImpl,
  });

  const salonEmail = env.SALON_NOTIFICATION_EMAIL || 'hello@minniemisssalon.co.ke';
  const staffWhatsApp = env.WHATSAPP_STAFF_NUMBER || '254726875953';
  const waLink = buildWhatsAppConfirmationLink(booking, staffWhatsApp);

  const summaryHtml = `
    <div style="font-family: 'DM Sans', Arial, sans-serif; color: #1E1828; max-width: 560px; margin: 0 auto; padding: 24px; background: #FFF8FA; border-radius: 16px;">
      <h2 style="color: #C82E6B; margin-top: 0;">Minnie Miss Spa &amp; Salon</h2>
      <p>Appointment request <strong>${escapeHtml(booking.bookingRef)}</strong> has been received.</p>
      <table style="width: 100%; border-collapse: collapse; background: #FFFFFF; border-radius: 12px; padding: 12px;">
        <tr><td style="padding: 8px; color: #525266;">Child</td><td style="padding: 8px; font-weight: 600;">${escapeHtml(booking.childName)} (age ${escapeHtml(booking.childAge)})</td></tr>
        <tr><td style="padding: 8px; color: #525266;">Parent</td><td style="padding: 8px; font-weight: 600;">${escapeHtml(booking.parentName)} &middot; ${escapeHtml(booking.phone)}</td></tr>
        <tr><td style="padding: 8px; color: #525266;">Service</td><td style="padding: 8px; font-weight: 600;">${escapeHtml(booking.serviceName)}</td></tr>
        <tr><td style="padding: 8px; color: #525266;">Date &amp; Time</td><td style="padding: 8px; font-weight: 600;">${escapeHtml(booking.preferredDate)} at ${escapeHtml(booking.preferredTime)}</td></tr>
        <tr><td style="padding: 8px; color: #525266;">Estimated Total</td><td style="padding: 8px; font-weight: 600;">KSh ${Number(booking.priceKes || 0).toLocaleString('en-KE')}</td></tr>
      </table>
      ${booking.notes ? `<p style="margin-top: 16px; color: #525266;"><strong>Notes:</strong> ${escapeHtml(booking.notes)}</p>` : ''}
      <p style="margin-top: 20px;">
        <a href="${escapeHtml(waLink)}" style="background: #C82E6B; color: #FFFFFF; padding: 10px 18px; border-radius: 999px; text-decoration: none; display: inline-block;">Open WhatsApp Confirmation</a>
      </p>
    </div>
  `;

  const results = {
    whatsappFallbackUrl: waLink,
    staffEmail: await resend.sendEmail({
      to: salonEmail,
      subject: `New booking ${booking.bookingRef} — ${booking.serviceName}`,
      html: summaryHtml,
      replyTo: booking.parentEmail || undefined,
    }),
    parentEmail: booking.parentEmail
      ? await resend.sendEmail({
          to: booking.parentEmail,
          subject: `We received your Minnie Miss booking (${booking.bookingRef})`,
          html: summaryHtml,
        })
      : { skipped: true, reason: 'No parentEmail supplied.' },
    staffWhatsApp: await whatsapp.sendTextMessage({
      to: staffWhatsApp,
      text: `New Minnie Miss booking ${booking.bookingRef}: ${booking.serviceName} for ${booking.childName} on ${booking.preferredDate} at ${booking.preferredTime}. Parent: ${booking.parentName} (${booking.phone}).`,
    }),
  };

  return results;
}

export async function notifyNewPartnerInquiry(
  inquiry,
  env = process.env,
  { fetchImpl = fetch } = {},
) {
  const resend = createResendAdapter({
    apiKey: env.RESEND_API_KEY || '',
    fromAddress: env.EMAIL_FROM || 'Minnie Miss Spa & Salon <bookings@minniemisssalon.co.ke>',
    fetchImpl,
  });

  const salonEmail = env.SALON_NOTIFICATION_EMAIL || 'hello@minniemisssalon.co.ke';
  return resend.sendEmail({
    to: salonEmail,
    subject: `Partner Inquiry (${inquiry.partnershipType}): ${inquiry.organization}`,
    replyTo: inquiry.email,
    html: `
      <div style="font-family: Arial, sans-serif; color: #1E1828;">
        <h2 style="color: #C82E6B;">New Partnership Inquiry</h2>
        <p><strong>Organization:</strong> ${escapeHtml(inquiry.organization)}</p>
        <p><strong>Contact:</strong> ${escapeHtml(inquiry.contactName)} (${escapeHtml(inquiry.email)}${inquiry.phone ? ` · ${escapeHtml(inquiry.phone)}` : ''})</p>
        <p><strong>Track:</strong> ${escapeHtml(inquiry.partnershipType)}</p>
        <p><strong>Message:</strong><br/>${escapeHtml(inquiry.message)}</p>
      </div>
    `,
  });
}

export { buildWhatsAppConfirmationLink };
