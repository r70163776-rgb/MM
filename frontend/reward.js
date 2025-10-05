import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';

if (!getApps().length) {
  const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
  admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
}
const db = admin.firestore();

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { user_id, reward_type, amount, secret } = req.body || {};
  if (secret !== process.env.REWARD_SECRET && secret !== process.env.NEXT_PUBLIC_REWARD_SECRET) return res.status(403).json({ error: 'Unauthorized' });
  if (!user_id) return res.status(400).json({ error: 'Invalid payload' });

  try {
    const cfgSnap = await db.collection('config').doc('global').get();
    const cfg = cfgSnap.exists ? cfgSnap.data() : { reward_per_ad: 0.25, mining_rate: 0.5 };

    let reward = 0;
    if (amount) reward = parseFloat(amount);
    else if (reward_type === 'ad_popup') reward = cfg.reward_per_ad || 0.5;
    else if (reward_type === 'auto_ad') reward = (cfg.reward_per_ad || 0.25) * 0.2;
    else reward = cfg.reward_per_ad || 0.25;

    const userRef = db.collection('users').doc(String(user_id));
    await db.runTransaction(async (tx) => {
      const doc = await tx.get(userRef);
      if (!doc.exists) {
        tx.set(userRef, { balance: reward, total_mined: reward, rate: cfg.mining_rate || 0.5, is_mining: False, last_time: admin.firestore.FieldValue.serverTimestamp() });
      } else {
        tx.update(userRef, {
          balance: admin.firestore.FieldValue.increment(reward),
          total_mined: admin.firestore.FieldValue.increment(reward),
          last_time: admin.firestore.FieldValue.serverTimestamp()
        });
      }
    });

    await db.collection('rewards').add({ user_id: String(user_id), amount: reward, type: reward_type || 'ad', created_at: admin.firestore.FieldValue.serverTimestamp() });

    return res.status(200).json({ success: true, reward });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Server error' });
  }
}
