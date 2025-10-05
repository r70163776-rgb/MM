import { useEffect, useState } from 'react';
import { db } from '../firebaseConfig';
import { doc, onSnapshot } from 'firebase/firestore';

export default function Home() {
  const [userId, setUserId] = useState('');
  const [balance, setBalance] = useState(0);
  const [total, setTotal] = useState(0);
  const [config, setConfig] = useState({ reward_per_ad:0.25, monetag_zone:'9973247', mining_rate:0.5 });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const uid = params.get('user_id') || '';
    setUserId(uid);

    // load monetag sdk
    const script = document.createElement('script');
    script.src = '//libtl.com/sdk.js';
    script.dataset.zone = config.monetag_zone;
    script.dataset.sdk = 'show_9973247';
    script.async = true;
    document.body.appendChild(script);

    if (!uid) return;
    const unsubUser = onSnapshot(doc(db, 'users', uid), (docSnap) => {
      if (docSnap.exists()) {
        const d = docSnap.data();
        setBalance(d.balance || 0);
        setTotal(d.total_mined || 0);
      }
    });

    const unsubConfig = onSnapshot(doc(db, 'config', 'global'), (snap) => {
      if (snap.exists()) setConfig(snap.data());
    });

    const initAuto = setTimeout(() => {
      if (typeof window.show_9973247 === 'function') {
        try {
          window.show_9973247({
            type: 'inApp',
            inAppSettings: {
              frequency: 2,
              capping: 0.1,
              interval: 30,
              timeout: 5,
              everyPage: false
            }
          });
        } catch(e) {
          console.warn('Auto inApp init failed', e);
        }
      }
    }, 3000);

    return () => { unsubUser && unsubUser(); unsubConfig && unsubConfig(); clearTimeout(initAuto); };
  }, []);

  async function watchPopupAd() {
    if (!userId) { alert('Open with ?user_id=YOUR_ID'); return; }
    if (typeof window.show_9973247 !== 'function') {
      alert('Ad SDK not yet loaded.');
      return;
    }
    try {
      await window.show_9973247('pop'); // rewarded popup
      alert('🎉 You watched a rewarded ad!');
      const res = await fetch('/api/reward', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, reward_type: 'ad_popup', secret: process.env.NEXT_PUBLIC_REWARD_SECRET })
      });
      const j = await res.json();
      if (j.success) alert('Reward added: ' + j.reward + ' $CATO');
    } catch (err) {
      console.error(err);
      alert('Ad failed or cancelled.');
    }
  }

  return (
    <div style={{fontFamily:'Arial',padding:20}}>
      <h1>⚡ CATO Miner</h1>
      <p>User ID: <strong>{userId || 'not set'}</strong></p>
      <p>Balance: <strong>{balance.toFixed(4)}</strong> $CATO</p>
      <p>Total Mined: <strong>{total.toFixed(4)}</strong> $CATO</p>
      <p>Current reward per popup ad: <strong>{config.reward_per_ad}</strong></p>
      <button onClick={watchPopupAd} style={{padding:10, marginTop:10}}>🎥 Watch Rewarded Ad</button>
      <p style={{marginTop:20,fontSize:12}}>Auto in-app ads are running (small passive rewards may be given server-side).</p>
    </div>
  );
}
