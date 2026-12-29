import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { DEFAULT_SERVICES } from '../config/salonConfig';
import { getFirebaseServices } from './firebase';
import { readLocalDb, writeLocalDb } from './localStore';

function sortServices(items) {
  return [...items].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
}

export async function listServices({ includeInactive = false } = {}) {
  const fb = getFirebaseServices();
  if (!fb) {
    const db = readLocalDb();
    const rows = Array.isArray(db.services) && db.services.length > 0 ? db.services : DEFAULT_SERVICES;
    return sortServices(includeInactive ? rows : rows.filter((s) => s.active !== false));
  }

  try {
    const q = query(collection(fb.db, 'services'), orderBy('sortOrder', 'asc'));
    const snap = await getDocs(q);
    if (snap.empty) {
      return sortServices(
        includeInactive ? DEFAULT_SERVICES : DEFAULT_SERVICES.filter((s) => s.active !== false),
      );
    }
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return sortServices(includeInactive ? items : items.filter((s) => s.active !== false));
  } catch {
    return sortServices(
      includeInactive ? DEFAULT_SERVICES : DEFAULT_SERVICES.filter((s) => s.active !== false),
    );
  }
}

export async function saveService(serviceInput) {
  const cleanSlug = String(serviceInput.slug || serviceInput.name || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const id = serviceInput.id || cleanSlug || `service-${Date.now()}`;
  const payload = {
    slug: cleanSlug || id,
    name: String(serviceInput.name || '').trim(),
    category: ['hair', 'nails', 'spa'].includes(serviceInput.category)
      ? serviceInput.category
      : 'hair',
    description: String(serviceInput.description || '').trim(),
    priceKes: Math.max(0, Math.round(Number(serviceInput.priceKes) || 0)),
    durationMins: Math.min(300, Math.max(10, Math.round(Number(serviceInput.durationMins) || 30))),
    ageRange: String(serviceInput.ageRange || 'Age 2+').trim(),
    badge: String(serviceInput.badge || '').trim(),
    imageKey: String(serviceInput.imageKey || 'braids').trim(),
    imageUrl: String(serviceInput.imageUrl || '').trim(),
    featured: Boolean(serviceInput.featured),
    active: serviceInput.active !== false,
    sortOrder: Math.max(0, Math.round(Number(serviceInput.sortOrder) || 1)),
  };

  const fb = getFirebaseServices();
  if (!fb) {
    const db = readLocalDb();
    const nowIso = new Date().toISOString();
    const existingIdx = db.services.findIndex((s) => s.id === id);
    const record = {
      id,
      ...payload,
      createdAt: existingIdx >= 0 ? db.services[existingIdx].createdAt : nowIso,
      updatedAt: nowIso,
    };
    const nextServices = [...db.services];
    if (existingIdx >= 0) nextServices[existingIdx] = record;
    else nextServices.push(record);
    writeLocalDb({ ...db, services: nextServices });
    return record;
  }

  const ref = doc(fb.db, 'services', id);
  await setDoc(
    ref,
    {
      ...payload,
      updatedAt: serverTimestamp(),
      ...(serviceInput.id ? {} : { createdAt: serverTimestamp() }),
    },
    { merge: true },
  );
  return { id, ...payload };
}

export async function deleteService(id) {
  const fb = getFirebaseServices();
  if (!fb) {
    const db = readLocalDb();
    writeLocalDb({
      ...db,
      services: db.services.filter((s) => s.id !== id),
    });
    return;
  }
  await deleteDoc(doc(fb.db, 'services', id));
}
