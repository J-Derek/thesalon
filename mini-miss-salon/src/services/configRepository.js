import { DEFAULT_SALON_CONFIG } from '../config/salonConfig';
import { getFirebase } from './firebase';
import { readLocalDb, writeLocalDb } from './localStore';

export async function getSalonConfig() {
  const fb = await getFirebase();
  if (!fb) {
    const db = readLocalDb();
    return { ...DEFAULT_SALON_CONFIG, ...db.salonConfig };
  }
  const { doc, getDoc } = fb.firestore;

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
  const fb = await getFirebase();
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
  const { doc, setDoc, serverTimestamp } = fb.firestore;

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
