import { runtimeEnv } from '../config/env';

let connection = null;

/**
 * Loads and connects Firebase on first use. Resolves to null when no keys are configured.
 */
export function getFirebase() {
  if (!runtimeEnv.firebaseConfig) return Promise.resolve(null);
  connection ??= import('./firebaseSdk')
    .then((sdk) => ({
      ...sdk.connect(runtimeEnv),
      firestore: sdk.firestore,
      authSdk: sdk.authSdk,
      storageSdk: sdk.storageSdk,
    }))
    .catch((error) => {
      connection = null; // Allow a retry after a dropped connection.
      throw error;
    });
  return connection;
}

export function getRuntimeMode() {
  return runtimeEnv.mode;
}
