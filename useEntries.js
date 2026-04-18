import { useState, useEffect } from 'react';
import {
  collection, addDoc, deleteDoc, doc,
  onSnapshot, query, where, orderBy, Timestamp
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';

export function useEntries() {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'entries'),
      where('uid', '==', user.uid),
      orderBy('date', 'desc')
    );
    const unsub = onSnapshot(q, snap => {
      setEntries(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return unsub;
  }, [user]);

  async function addEntry(entry) {
    await addDoc(collection(db, 'entries'), {
      ...entry,
      uid: user.uid,
      date: Timestamp.fromDate(new Date(entry.date)),
      createdAt: Timestamp.now()
    });
  }

  async function deleteEntry(id) {
    await deleteDoc(doc(db, 'entries', id));
  }

  return { entries, loading, addEntry, deleteEntry };
}