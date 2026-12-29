/**
 * Resend transactional email adapter for booking and partner notifications.
 * Gracefully skips when RESEND_API_KEY is unset.
 */
export function createResendAdapter({
  apiKey = '',
  fromAddress = 'Minnie Miss Spa & Salon <bookings@minniemisssalon.co.ke>',
  fetchImpl = fetch,
} = {}) {
  const isConfigured = Boolean(apiKey && apiKey.trim().length > 0);

  async function sendEmail({ to, subject, html, replyTo }) {
    if (!isConfigured) {
      return {
        skipped: true,
        provider: 'resend',
        reason: 'RESEND_API_KEY is not configured.',
      };
    }

    if (!to) {
      return {
        skipped: true,
        provider: 'resend',
        reason: 'No recipient email supplied.',
      };
    }

    const response = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: Array.isArray(to) ? to : [to],
        subject,
        html,
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data?.message || `Resend email failed (${response.status})`);
    }

    return {
      skipped: false,
      provider: 'resend',
      id: data?.id || null,
    };
  }

  return {
    provider: 'resend',
    isConfigured,
    sendEmail,
  };
}
