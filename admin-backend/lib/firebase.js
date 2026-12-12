const { initializeApp, getApps, cert } = require('firebase-admin/app');
const PROJECT_ID = 'pakkom-ecotrack';
function getFirebaseApp() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error('Firebase configuration missing');
  let account;
  try { account = JSON.parse(raw); } catch { throw new Error('Firebase configuration invalid'); }
  if (account.project_id !== PROJECT_ID || !account.client_email || !account.private_key) throw new Error('Firebase configuration mismatch');
  const existing = getApps().find(app => app.name === 'ecotrack-admin');
  return existing || initializeApp({credential:cert(account),projectId:PROJECT_ID},'ecotrack-admin');
}
module.exports = { getFirebaseApp };
