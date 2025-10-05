import { useEffect, useState } from 'react';
import { db, auth } from '../firebaseConfig';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';

export default function Admin() {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [user, setUser] = useState(null);
  const [config, setConfig] = useState({ reward_per_ad:0.25, monetag_zone:'9973247', mining_rate:0.5 });

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'config', 'global'), (snap) => {
      if (snap.exists()) setConfig(snap.data());
    });
    return () => unsub();
  }, []);

  async function login() {
    try {
      const res = await signInWithEmailAndPassword(auth, email, pass);
      setUser(res.user);
      alert('Logged in as ' + res.user.email);
    } catch (e) { alert('Login failed: ' + e.message); }
  }

  async function logout() {
    await signOut(auth);
    setUser(null);
  }

  async function saveConfig() {
    await setDoc(doc(db, 'config', 'global'), config, { merge: true });
    alert('Saved');
  }

  return (
    <div style={{fontFamily:'Arial',padding:20}}>
      <h1>Admin Dashboard</h1>
      {!user ? (
        <div>
          <p>Admin login (Firebase Auth)</p>
          <input placeholder='email' value={email} onChange={e=>setEmail(e.target.value)} /><br/>
          <input placeholder='password' type='password' value={pass} onChange={e=>setPass(e.target.value)} /><br/>
          <button onClick={login}>Login</button>
        </div>
      ) : (
        <div>
          <p>Logged in: {user.email} <button onClick={logout}>Logout</button></p>
          <h3>Global Config</h3>
          <label>Reward per ad: <input value={config.reward_per_ad} onChange={e=>setConfig({...config, reward_per_ad: parseFloat(e.target.value)})} /></label><br/>
          <label>Monetag Zone ID: <input value={config.monetag_zone} onChange={e=>setConfig({...config, monetag_zone: e.target.value})} /></label><br/>
          <label>Mining rate (per hour): <input value={config.mining_rate} onChange={e=>setConfig({...config, mining_rate: parseFloat(e.target.value)})} /></label><br/>
          <button onClick={saveConfig}>Save Config</button>
        </div>
      )}
      <p style={{marginTop:20,fontSize:12}}>Note: Create admin users in Firebase Auth (Email/Password) from Firebase Console.</p>
    </div>
  );
}
