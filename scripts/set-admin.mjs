/**
 * Assign the `admin: true` custom claim to a Firebase Auth user by email.
 *
 * Usage:
 *   node scripts/set-admin.mjs staff@minniemisssalon.co.ke
 */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const admin = require('../functions/node_modules/firebase-admin');

const email = process.argv[2];
if (!email) {
  console.error('Usage: node scripts/set-admin.mjs <user-email>');
  process.exit(1);
}

const projectId =
  process.env.FIREBASE_PROJECT_ID || process.env.GCLOUD_PROJECT || 'demo-minnie-miss';

if (!admin.apps.length) {
  admin.initializeApp({ projectId });
}

async function run() {
  const user = await admin.auth().getUserByEmail(email);
  await admin.auth().setCustomUserClaims(user.uid, {
    ...(user.customClaims || {}),
    admin: true,
  });
  console.log(`✓ Granted admin claim to ${user.email} (uid: ${user.uid}).`);
  console.log('Have the user sign out and back in so their ID token refreshes.');
}

run().catch((err) => {
  console.error('Failed to assign admin claim:', err.message);
  process.exit(1);
});
