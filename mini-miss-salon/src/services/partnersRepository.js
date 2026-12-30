import { getFirebase, getRuntimeMode } from './firebase';
import { readLocalDb, writeLocalDb } from './localStore';

export async function createPartnerInquiry(payload) {
  const record = {
    organization: payload.organization.trim(),
    contactName: payload.contactName.trim(),
    email: payload.email.trim(),
    phone: String(payload.phone || '').trim(),
    partnershipType: payload.partnershipType,
    message: payload.message.trim(),
    status: 'new',
    source: 'web',
  };

  const fb = await getFirebase();
  if (!fb) {
    if (getRuntimeMode() !== 'local-fallback') {
      throw new Error('Online inquiries are not connected. Please email or call us.');
    }
    const db = readLocalDb();
    const created = {
      id: `inquiry-${Date.now()}`,
      ...record,
      createdAt: new Date().toISOString(),
    };
    writeLocalDb({
      ...db,
      partnerInquiries: [created, ...db.partnerInquiries],
    });
    return created;
  }
  const { collection, addDoc, serverTimestamp } = fb.firestore;

  const ref = await addDoc(collection(fb.db, 'partnerInquiries'), {
    ...record,
    createdAt: serverTimestamp(),
  });
  return { id: ref.id, ...record, createdAt: new Date().toISOString() };
}

export async function listPartnerInquiries() {
  const fb = await getFirebase();
  if (!fb) {
    const db = readLocalDb();
    return [...db.partnerInquiries].sort((a, b) =>
      String(b.createdAt).localeCompare(String(a.createdAt)),
    );
  }
  const { collection, getDocs, query, orderBy } = fb.firestore;

  const q = query(collection(fb.db, 'partnerInquiries'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: d.data().createdAt?.toDate?.()?.toISOString?.() || d.data().createdAt || '',
  }));
}

export async function updatePartnerInquiryStatus(id, status) {
  const allowed = ['new', 'contacted', 'active', 'archived'];
  if (!allowed.includes(status)) throw new Error('Invalid inquiry status.');

  const fb = await getFirebase();
  if (!fb) {
    const db = readLocalDb();
    const next = db.partnerInquiries.map((item) =>
      item.id === id ? { ...item, status, updatedAt: new Date().toISOString() } : item,
    );
    writeLocalDb({ ...db, partnerInquiries: next });
    return next.find((item) => item.id === id);
  }
  const { doc, updateDoc, serverTimestamp } = fb.firestore;

  await updateDoc(doc(fb.db, 'partnerInquiries', id), {
    status,
    updatedAt: serverTimestamp(),
  });
  return { id, status };
}
