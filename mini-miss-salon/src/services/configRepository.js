import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { DEFAULT_SALON_CONFIG } from '../config/salonConfig';
import { getFirebaseServices } from './firebase';
import { readLocalDb, writeLocalDb } from './localStore';

export async function getSalonConfig() {
  const fb = getFirebaseServices();
  if (!fb) {
    const db = readLocalDb();
    return { ...DEFAULT_SALON_CONFIG, ...db.salonConfig };
  }

  try {
    const snap = await getDoc(doc(fb.db, 'salonConfig', 'main'));
    if (!snap.exists()) return DEFAULT_SALON_CONFIG;
    return {
      ...DEFAULT_SALON_CONFIG,
      ...snap.data(),
      booking: {
        ...DEFAULT_SALON_CONFIG.booking,
        ...(snap.data().booking || {}),
      },
    };
  } catch {
    return DEFAULT_SALON_CONFIG;
  }
}

export async function updateSalonConfig(patch) {
  const fb = getFirebaseServices();
  if (!fb) {
    const db = readLocalDb();
    const updated = {
      ...DEFAULT_SALON_CONFIG,
      ...db.salonConfig,
      ...patch,
      booking: {
        ...DEFAULT_SALON_CONFIG.booking,
        ...(db.salonConfig?.booking || {}),
        ...(patch.booking || {}),
      },
    };
    writeLocalDb({ ...db, salonConfig: updated });
    return updated;
  }

  const ref = doc(fb.db, 'salonConfig', 'main');
  await setDoc(
    ref,
    {
      ...patch,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
  return getSalonConfig();
}
