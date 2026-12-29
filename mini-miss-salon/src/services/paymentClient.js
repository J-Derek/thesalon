import { httpsCallable } from 'firebase/functions';
import { getFirebaseServices } from './firebase';
import { runtimeEnv } from '../config/env';

/**
 * Initiates an optional online booking deposit checkout via Cloud Functions v2.
 * Never touches payment secret keys client-side and falls back cleanly when unconfigured.
 */
export async function requestDepositCheckout(bookingId) {
  const fb = getFirebaseServices();
  if (!fb) {
    return {
      configured: false,
      provider: runtimeEnv.paymentProvider,
      reason: 'Online deposits activate once Firebase & payment keys are connected — Pay at Salon is enabled.',
    };
  }

  try {
    const fn = httpsCallable(fb.functions, 'createDepositCheckout');
    const res = await fn({ bookingId });
    return res.data;
  } catch (error) {
    return {
      configured: false,
      provider: runtimeEnv.paymentProvider,
      reason: error?.message || 'Online deposit checkout is temporarily unavailable — Pay at Salon is enabled.',
    };
  }
}
