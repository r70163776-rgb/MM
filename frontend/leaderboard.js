import { useEffect, useState } from 'react';
import { db } from '../firebaseConfig';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';

export default function Leaderboard() {
  const [list, setList] = useState([]);

  useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('total_mined', 'desc'), limit(50));
    const unsub = onSnapshot(q, (snapshot) => {
      const arr = [];
      snapshot.forEach(doc => arr.push({ id: doc.id, ...doc.data() }));
      setList(arr);
    });
    return () => unsub();
  }, []);

  return (
    <div style={{fontFamily:'Arial',padding:20}}>
      <h1>🏆 Leaderboard</h1>
      <ol>
        {list.map(u => <li key={u.id}>{u.id}: {u.total_mined?.toFixed(4) || 0} $CATO</li>)}
      </ol>
    </div>
  );
}
