import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { DEFAULT_GALLERY_ITEMS } from '../data/gallerySeed';
import { getFirebaseServices } from './firebase';
import { readLocalDb, writeLocalDb } from './localStore';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export function validateImageFile(file) {
  if (!file) throw new Error('Please choose an image file.');
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Only JPEG, PNG, or WebP images are allowed.');
  }
  if (file.size > MAX_SIZE_BYTES) {
    throw new Error('Image must be 5 MB or smaller.');
  }
}

const DEFAULT_URL_BY_ID = new Map(DEFAULT_GALLERY_ITEMS.map((item) => [item.id, item.url]));

export async function listGallery() {
  const fb = getFirebaseServices();
  if (!fb) {
    const db = readLocalDb();
    const items = Array.isArray(db.gallery) && db.gallery.length > 0 ? db.gallery : DEFAULT_GALLERY_ITEMS;
    return items
      .map((item) =>
        DEFAULT_URL_BY_ID.has(item.id) ? { ...item, url: DEFAULT_URL_BY_ID.get(item.id) } : item,
      )
      .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  }

  try {
    const q = query(collection(fb.db, 'gallery'), orderBy('order', 'asc'));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_GALLERY_ITEMS;
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    return DEFAULT_GALLERY_ITEMS;
  }
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read selected image.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadGalleryImage(file, { caption, alt, category = 'interior', order = 100 }) {
  validateImageFile(file);

  const safeSlug = String(file.name || 'photo')
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const cleanMeta = {
    caption: String(caption || 'Inside Minnie Miss Spa & Salon').trim().slice(0, 200),
    alt: String(alt || caption || 'Minnie Miss Spa & Salon interior in Nairobi').trim().slice(0, 240),
    category: ['interior', 'styling', 'nails', 'details'].includes(category) ? category : 'interior',
    order: Number(order) || 100,
  };

  const fb = getFirebaseServices();
  if (!fb) {
    const dataUrl = await fileToDataUrl(file);
    const db = readLocalDb();
    const item = {
      id: `local-gallery-${Date.now()}`,
      ...cleanMeta,
      url: dataUrl,
      storagePath: '',
      createdAt: new Date().toISOString(),
    };
    writeLocalDb({ ...db, gallery: [item, ...db.gallery] });
    return item;
  }

  const storagePath = `gallery/${Date.now()}-${safeSlug}`;
  const storageRef = ref(fb.storage, storagePath);
  await uploadBytes(storageRef, file, { contentType: file.type });
  const url = await getDownloadURL(storageRef);

  const docRef = await addDoc(collection(fb.db, 'gallery'), {
    ...cleanMeta,
    url,
    storagePath,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return { id: docRef.id, ...cleanMeta, url, storagePath };
}

export async function deleteGalleryItem(item) {
  const fb = getFirebaseServices();
  if (!fb) {
    const db = readLocalDb();
    writeLocalDb({
      ...db,
      gallery: db.gallery.filter((g) => g.id !== item.id),
    });
    return;
  }

  await deleteDoc(doc(fb.db, 'gallery', item.id));
  if (item.storagePath) {
    await deleteObject(ref(fb.storage, item.storagePath)).catch(() => {});
  }
}
