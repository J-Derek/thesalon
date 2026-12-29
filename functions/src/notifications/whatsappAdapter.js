/**
 * Build a pre-filled WhatsApp wa.me fallback link for instant parent/staff confirmation.
 */
export function buildWhatsAppConfirmationLink(booking, salonPhone = '254726875953') {
  const digits = String(salonPhone).replace(/[^\d]/g, '');
  const message = [
    `Hi Minnie Miss! Appointment request received (${booking.bookingRef || 'New Booking'}).`,
    `Child: ${booking.childName} (age ${booking.childAge})`,
    `Service: ${booking.serviceName}`,
    `Date & Time: ${booking.preferredDate} at ${booking.preferredTime}`,
    `Parent: ${booking.parentName} (${booking.phone})`,
  ].join('\n');

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * WhatsApp Cloud API adapter (Meta Graph API v21.0) with graceful skip when unconfigured.
 */
export function createWhatsAppAdapter({
  token = '',
  phoneNumberId = '',
  fetchImpl = fetch,
} = {}) {
  const isConfigured = Boolean(token && phoneNumberId);

  async function sendTextMessage({ to, text }) {
    if (!isConfigured) {
      return {
        skipped: true,
        provider: 'whatsapp_cloud',
        reason: 'WHATSAPP_CLOUD_TOKEN or WHATSAPP_PHONE_NUMBER_ID is not configured.',
      };
    }

    const recipientDigits = String(to || '').replace(/[^\d]/g, '');
    if (!recipientDigits) {
      return {
        skipped: true,
        provider: 'whatsapp_cloud',
        reason: 'No recipient WhatsApp number supplied.',
      };
    }

    const response = await fetchImpl(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: recipientDigits,
          type: 'text',
          text: { body: text },
        }),
      },
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const msg = data?.error?.message || `WhatsApp Cloud send failed (${response.status})`;
      throw new Error(msg);
    }

    return {
      skipped: false,
      provider: 'whatsapp_cloud',
      id: data?.messages?.[0]?.id || null,
    };
  }

  return {
    provider: 'whatsapp_cloud',
    isConfigured,
    sendTextMessage,
  };
}
