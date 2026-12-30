import { getFirebase, getRuntimeMode } from './firebase';
import { readDemoUser, writeDemoUser } from './localStore';

const demoListeners = new Set();
const SIGNED_OUT = { user: null, isAdmin: false };

function notifyDemoListeners(state) {
  demoListeners.forEach((cb) => cb(state));
}

function assertLocalDemo() {
  if (getRuntimeMode() !== 'local-fallback') {
    throw new Error('Demo sign-in only exists in local development.');
  }
}

async function toAuthState(authSdk, firebaseUser) {
  if (!firebaseUser) return SIGNED_OUT;
  const user = {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    displayName: firebaseUser.displayName || firebaseUser.email,
  };
  try {
    const { claims } = await authSdk.getIdTokenResult(firebaseUser);
    return { user, isAdmin: claims?.admin === true };
  } catch {
    return { user, isAdmin: false };
  }
}

export function subscribeToAuth(callback) {
  if (getRuntimeMode() === 'local-fallback' || getRuntimeMode() === 'whatsapp-only') {
    const current = readDemoUser();
    callback(current ? { user: current, isAdmin: Boolean(current.isAdmin) } : SIGNED_OUT);
    demoListeners.add(callback);
    return () => demoListeners.delete(callback);
  }

  let active = true;
  let unsubscribe = () => {};
  getFirebase()
    .then(({ auth, authSdk }) => {
      if (!active) return;
      unsubscribe = authSdk.onAuthStateChanged(auth, async (firebaseUser) => {
        const next = await toAuthState(authSdk, firebaseUser);
        if (active) callback(next);
      });
    })
    .catch(() => active && callback(SIGNED_OUT));
  return () => {
    active = false;
    unsubscribe();
  };
}

async function requireFirebase() {
  const fb = await getFirebase();
  if (!fb) throw new Error('Sign-in is not connected yet.');
  return fb;
}

export async function signInWithEmail(email, password) {
  const { auth, authSdk } = await requireFirebase();
  return (await authSdk.signInWithEmailAndPassword(auth, email, password)).user;
}

export async function signUpWithEmail(email, password) {
  const { auth, authSdk } = await requireFirebase();
  return (await authSdk.createUserWithEmailAndPassword(auth, email, password)).user;
}

export async function signInWithGoogle() {
  const { auth, authSdk } = await requireFirebase();
  return (await authSdk.signInWithPopup(auth, new authSdk.GoogleAuthProvider())).user;
}

export function signInDemoAdmin() {
  assertLocalDemo();
  const demoAdmin = {
    uid: 'demo-admin-uid',
    email: 'staff.demo@minniemisssalon.co.ke',
    displayName: 'Minnie Miss Staff (Local Demo)',
    isAdmin: true,
  };
  writeDemoUser(demoAdmin);
  notifyDemoListeners({ user: demoAdmin, isAdmin: true });
  return demoAdmin;
}

export function signInDemoParent(email = 'parent.demo@example.com') {
  assertLocalDemo();
  const demoParent = {
    uid: `demo-parent-${email.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
    email,
    displayName: email.split('@')[0],
    isAdmin: false,
  };
  writeDemoUser(demoParent);
  notifyDemoListeners({ user: demoParent, isAdmin: false });
  return demoParent;
}

export async function logoutUser() {
  const fb = await getFirebase();
  if (!fb) {
    writeDemoUser(null);
    notifyDemoListeners(SIGNED_OUT);
    return;
  }
  await fb.authSdk.signOut(fb.auth);
}
