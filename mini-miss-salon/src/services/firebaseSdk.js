/**
 * Everything that touches the Firebase SDK, kept in one lazily loaded chunk so visitors
 * can read the site before (or without) downloading it.
 */
import { initializeApp } from 'firebase/app';
// The "lite" build has no realtime listeners, which this site does not use, and is far smaller.
import {
  addDoc, collection, connectFirestoreEmulator, deleteDoc, doc, getDoc, getDocs, getFirestore,
  orderBy, query, serverTimestamp, setDoc, updateDoc, where,
} from 'firebase/firestore/lite';
import {
  GoogleAuthProvider, connectAuthEmulator, createUserWithEmailAndPassword, getAuth,
  getIdTokenResult, onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, signOut,
} from 'firebase/auth';
import {
  connectStorageEmulator, deleteObject, getDownloadURL, getStorage, ref, uploadBytes,
} from 'firebase/storage';
import { getFunctions, connectFunctionsEmulator, httpsCallable } from 'firebase/functions';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';

export const firestore = {
  addDoc, collection, deleteDoc, doc, getDoc, getDocs, orderBy, query, serverTimestamp, setDoc,
  updateDoc, where,
};
export const authSdk = {
  GoogleAuthProvider, createUserWithEmailAndPassword, getIdTokenResult, onAuthStateChanged,
  signInWithEmailAndPassword, signInWithPopup, signOut,
};
export const storageSdk = { deleteObject, getDownloadURL, ref, uploadBytes };

export function connect(env) {
  const app = initializeApp(env.firebaseConfig);
  if (env.appCheckSiteKey && env.mode === 'firebase') {
    initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(env.appCheckSiteKey),
      isTokenAutoRefreshEnabled: true,
    });
  }
  const db = getFirestore(app);
  const auth = getAuth(app);
  const storage = getStorage(app);
  const functions = getFunctions(app, 'europe-west1');

  if (env.mode === 'emulator') {
    const host = env.emulatorHost;
    connectFirestoreEmulator(db, host, 8080);
    connectAuthEmulator(auth, `http://${host}:9099`, { disableWarnings: true });
    connectStorageEmulator(storage, host, 9199);
    connectFunctionsEmulator(functions, host, 5001);
  }

  const call = async (name, data) => (await httpsCallable(functions, name)(data)).data;
  return { db, auth, storage, call };
}
