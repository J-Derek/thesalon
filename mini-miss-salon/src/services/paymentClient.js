import { getFirebase } from './firebase';

/**
 * Start an optional deposit checkout. The server decides the amount and holds the secret key.
 */
export async function requestDepositCheckout(bookingId) {
  const unavailable = (reason) => ({ configured: false, reason });
  try {
    const fb = await getFirebase();
    if (!fb) return unavailable('Online deposits are not available yet. You can pay at the salon.');
    return await fb.call('createDepositCheckout', { bookingId });
  } catch (error) {
    return unavailable(error?.message || 'Online deposits are unavailable. You can pay at the salon.');
  }
}
