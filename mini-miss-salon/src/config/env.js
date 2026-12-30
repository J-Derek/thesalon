import * as z from 'zod/mini';

const required = z.string().check(z.trim(), z.minLength(1));

const FirebaseEnvSchema = z.object({
  VITE_FIREBASE_API_KEY: required,
  VITE_FIREBASE_AUTH_DOMAIN: required,
  VITE_FIREBASE_PROJECT_ID: required,
  VITE_FIREBASE_STORAGE_BUCKET: required,
  VITE_FIREBASE_MESSAGING_SENDER_ID: required,
  VITE_FIREBASE_APP_ID: required,
});

const EMULATOR_DEFAULTS = {
  VITE_FIREBASE_API_KEY: 'demo-api-key',
  VITE_FIREBASE_AUTH_DOMAIN: 'demo-minnie-miss.firebaseapp.com',
  VITE_FIREBASE_PROJECT_ID: 'demo-minnie-miss',
  VITE_FIREBASE_STORAGE_BUCKET: 'demo-minnie-miss.appspot.com',
  VITE_FIREBASE_MESSAGING_SENDER_ID: '000000000000',
  VITE_FIREBASE_APP_ID: '1:000000000000:web:minniemissdemo',
};

const toFirebaseConfig = (env) => ({
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
});

/**
 * Runtime modes:
 * - firebase:       all keys present; bookings are saved online.
 * - emulator:       development only, against the local Firebase emulators.
 * - local-fallback: development only; demo data in this browser's localStorage.
 * - whatsapp-only:  a public build without keys. Nothing is stored and no demo login exists;
 *                   booking and partner forms hand over to WhatsApp.
 */
export function resolveRuntimeEnv(rawEnv = import.meta.env) {
  const base = {
    siteUrl: String(rawEnv.VITE_SITE_URL || 'https://thesalon-ten.vercel.app')
      .trim()
      .replace(/\/$/, ''),
    emulatorHost: String(rawEnv.VITE_FIREBASE_EMULATOR_HOST || '127.0.0.1').trim(),
    appCheckSiteKey: String(rawEnv.VITE_APP_CHECK_SITE_KEY || '').trim(),
    missingKeys: [],
    firebaseConfig: null,
  };

  if (!rawEnv.PROD && String(rawEnv.VITE_USE_EMULATORS).trim().toLowerCase() === 'true') {
    return { ...base, mode: 'emulator', firebaseConfig: toFirebaseConfig(EMULATOR_DEFAULTS) };
  }

  const parsed = FirebaseEnvSchema.safeParse(rawEnv);
  if (parsed.success) {
    return { ...base, mode: 'firebase', firebaseConfig: toFirebaseConfig(parsed.data) };
  }
  return {
    ...base,
    mode: rawEnv.PROD ? 'whatsapp-only' : 'local-fallback',
    missingKeys: parsed.error.issues.map((issue) => String(issue.path[0])),
  };
}

export const runtimeEnv = resolveRuntimeEnv();
