import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  getIdTokenResult,
} from 'firebase/auth';
import { getFirebaseServices, getRuntimeMode } from './firebase';
import { readDemoUser, writeDemoUser } from './localStore';

const demoListeners = new Set();

function notifyDemoListeners(user) {
  demoListeners.forEach((cb) => cb(user));
}

export function subscribeToAuth(callback) {
  const fb = getFirebaseServices();
  if (!fb) {
    const current = readDemoUser();
    callback(
      current
        ? { user: current, isAdmin: Boolean(current.isAdmin), isDemo: true }
        : { user: null, isAdmin: false, isDemo: true },
    );
    demoListeners.add(callback);
    return () => demoListeners.delete(callback);
  }

  return onAuthStateChanged(fb.auth, async (firebaseUser) => {
    if (!firebaseUser) {
      callback({ user: null, isAdmin: false, isDemo: false });
      return;
    }

    try {
      const tokenResult = await getIdTokenResult(firebaseUser);
      callback({
        user: {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName || firebaseUser.email,
        },
        isAdmin: tokenResult.claims?.admin === true,
        isDemo: false,
      });
    } catch {
      callback({
        user: {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName || firebaseUser.email,
        },
        isAdmin: false,
        isDemo: false,
      });
    }
  });
}

export async function signInWithEmail(email, password) {
  const fb = getFirebaseServices();
  if (!fb) {
    throw new Error('Firebase Auth is not configured yet. Use Demo Mode below to preview locally.');
  }
  const cred = await signInWithEmailAndPassword(fb.auth, email, password);
  return cred.user;
}

export async function signUpWithEmail(email, password) {
  const fb = getFirebaseServices();
  if (!fb) {
    throw new Error('Firebase Auth is not configured yet. Use Demo Parent mode below to preview.');
  }
  const cred = await createUserWithEmailAndPassword(fb.auth, email, password);
  return cred.user;
}

export async function signInWithGoogle() {
  const fb = getFirebaseServices();
  if (!fb) {
    throw new Error('Google Sign-In requires Firebase credentials (see CONNECT_KEYS.md).');
  }
  const provider = new GoogleAuthProvider();
  const cred = await signInWithPopup(fb.auth, provider);
  return cred.user;
}

export function signInDemoAdmin() {
  if (getRuntimeMode() === 'firebase') {
    throw new Error('Demo sign-in is disabled in live Firebase mode.');
  }
  const demoAdmin = {
    uid: 'demo-admin-uid',
    email: 'staff.demo@minniemisssalon.co.ke',
    displayName: 'Minnie Miss Staff (Local Demo)',
    isAdmin: true,
  };
  writeDemoUser(demoAdmin);
  notifyDemoListeners({ user: demoAdmin, isAdmin: true, isDemo: true });
  return demoAdmin;
}

export function signInDemoParent(email = 'parent.demo@example.com') {
  if (getRuntimeMode() === 'firebase') {
    throw new Error('Demo sign-in is disabled in live Firebase mode.');
  }
  const demoParent = {
    uid: `demo-parent-${email.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
    email,
    displayName: email.split('@')[0],
    isAdmin: false,
  };
  writeDemoUser(demoParent);
  notifyDemoListeners({ user: demoParent, isAdmin: false, isDemo: true });
  return demoParent;
}

export async function logoutUser() {
  const fb = getFirebaseServices();
  if (!fb) {
    writeDemoUser(null);
    notifyDemoListeners({ user: null, isAdmin: false, isDemo: true });
    return;
  }
  await firebaseSignOut(fb.auth);
}
