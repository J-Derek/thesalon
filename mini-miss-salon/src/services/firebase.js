import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getStorage, connectStorageEmulator } from 'firebase/storage';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';
import { runtimeEnv } from '../config/env';

let cachedServices = null;
let emulatorsConnected = false;

/**
 * Returns initialized modular Firebase SDK instances when running in
 * "firebase" or "emulator" mode, or null in "local-fallback" mode.
 */
export function getFirebaseServices() {
  if (runtimeEnv.mode === 'local-fallback' || !runtimeEnv.firebaseConfig) {
    return null;
  }

  if (cachedServices) return cachedServices;

  const app = getApps().length > 0 ? getApps()[0] : initializeApp(runtimeEnv.firebaseConfig);
  const db = getFirestore(app);
  const auth = getAuth(app);
  const storage = getStorage(app);
  const functions = getFunctions(app, 'europe-west1');

  if (runtimeEnv.mode === 'emulator' && !emulatorsConnected) {
    const host = runtimeEnv.emulatorHost || '127.0.0.1';
    connectFirestoreEmulator(db, host, 8080);
    connectAuthEmulator(auth, `http://${host}:9099`, { disableWarnings: true });
    connectStorageEmulator(storage, host, 9199);
    connectFunctionsEmulator(functions, host, 5001);
    emulatorsConnected = true;
  }

  cachedServices = { app, db, auth, storage, functions };
  return cachedServices;
}

export function getRuntimeMode() {
  return runtimeEnv.mode;
}
