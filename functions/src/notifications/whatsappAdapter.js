/**
 * Pre-filled wa.me link staff can use to message a parent about their booking.
 */
export function buildWhatsAppConfirmationLink(booking, parentPhone) {
  const digits = String(parentPhone || '').replace(/[^\d]/g, '');
  const message = `Hi ${booking.parentName}, this is Minnie Miss about booking ${booking.bookingRef}: ${booking.serviceName} for ${booking.childName} on ${booking.preferredDate} at ${booking.preferredTime}.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * WhatsApp Cloud API adapter. Uses pre-approved templates because Meta rejects free text
 * unless the recipient messaged the business in the last 24 hours.
 */
export function createWhatsAppAdapter({ token = '', phoneNumberId = '', fetchImpl = fetch } = {}) {
  const isConfigured = Boolean(token && phoneNumberId);

  async function sendTemplate({ to, template, language = 'en', params = [] }) {
    const recipient = String(to || '').replace(/[^\d]/g, '');
    if (!isConfigured || !template || !recipient) {
      return {
        skipped: true,
        provider: 'whatsapp_cloud',
        reason: 'WhatsApp keys, template name or recipient are not configured.',
      };
    }

    const response = await fetchImpl(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: recipient,
          type: 'template',
          template: {
            name: template,
            language: { code: language },
            components: [
              {
                type: 'body',
                // Meta rejects newlines, tabs and long runs of spaces inside parameters.
                parameters: params.map((value) => ({
                  type: 'text',
                  text: String(value ?? '').replace(/\s+/g, ' ').trim() || '-',
                })),
              },
            ],
          },
        }),
      },
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data?.error?.message || `WhatsApp Cloud send failed (${response.status})`);
    }
    return { skipped: false, provider: 'whatsapp_cloud', id: data?.messages?.[0]?.id || null };
  }

  return { provider: 'whatsapp_cloud', isConfigured, sendTemplate };
}
