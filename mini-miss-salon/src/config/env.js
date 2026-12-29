import { z } from 'zod';

const FirebaseEnvSchema = z.object({
  apiKey: z.string().min(1),
  authDomain: z.string().min(1),
  projectId: z.string().min(1),
  storageBucket: z.string().min(1),
  messagingSenderId: z.string().min(1),
  appId: z.string().min(1),
});

const REQUIRED_KEYS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
];

export function resolveRuntimeEnv(rawEnv = import.meta.env) {
  const siteUrl = String(rawEnv.VITE_SITE_URL || 'https://thesalon-ten.vercel.app')
    .trim()
    .replace(/\/$/, '');

  const paymentProvider =
    String(rawEnv.VITE_PAYMENT_PROVIDER || 'paystack').trim().toLowerCase() === 'stripe'
      ? 'stripe'
      : 'paystack';

  const useEmulators = String(rawEnv.VITE_USE_EMULATORS || '').trim().toLowerCase() === 'true';
  const emulatorHost = String(rawEnv.VITE_FIREBASE_EMULATOR_HOST || '127.0.0.1').trim();

  if (useEmulators) {
    return {
      mode: 'emulator',
      siteUrl,
      paymentProvider,
      useEmulators: true,
      emulatorHost,
      missingKeys: [],
      firebaseConfig: {
        apiKey: rawEnv.VITE_FIREBASE_API_KEY || 'demo-api-key',
        authDomain: rawEnv.VITE_FIREBASE_AUTH_DOMAIN || 'demo-minnie-miss.firebaseapp.com',
        projectId: rawEnv.VITE_FIREBASE_PROJECT_ID || 'demo-minnie-miss',
        storageBucket: rawEnv.VITE_FIREBASE_STORAGE_BUCKET || 'demo-minnie-miss.appspot.com',
        messagingSenderId: rawEnv.VITE_FIREBASE_MESSAGING_SENDER_ID || '000000000000',
        appId: rawEnv.VITE_FIREBASE_APP_ID || '1:000000000000:web:minniemissdemo',
      },
    };
  }

  const candidate = {
    apiKey: String(rawEnv.VITE_FIREBASE_API_KEY || '').trim(),
    authDomain: String(rawEnv.VITE_FIREBASE_AUTH_DOMAIN || '').trim(),
    projectId: String(rawEnv.VITE_FIREBASE_PROJECT_ID || '').trim(),
    storageBucket: String(rawEnv.VITE_FIREBASE_STORAGE_BUCKET || '').trim(),
    messagingSenderId: String(rawEnv.VITE_FIREBASE_MESSAGING_SENDER_ID || '').trim(),
    appId: String(rawEnv.VITE_FIREBASE_APP_ID || '').trim(),
  };

  const missingKeys = REQUIRED_KEYS.filter((key) => !String(rawEnv[key] || '').trim());
  const parsed = FirebaseEnvSchema.safeParse(candidate);

  if (parsed.success) {
    return {
      mode: 'firebase',
      siteUrl,
      paymentProvider,
      useEmulators: false,
      emulatorHost,
      missingKeys: [],
      firebaseConfig: parsed.data,
    };
  }

  return {
    mode: 'local-fallback',
    siteUrl,
    paymentProvider,
    useEmulators: false,
    emulatorHost,
    missingKeys,
    firebaseConfig: null,
  };
}

export const runtimeEnv = resolveRuntimeEnv();
