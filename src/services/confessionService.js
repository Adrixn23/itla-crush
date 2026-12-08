import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config';
import {
  localCreateConfession,
  subscribeLocalConfessions,
} from './localStore';

function mapSnapshot(snapshot) {
  return snapshot.docs
    .map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
    .sort((a, b) => {
      const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : Date.now();
      const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : Date.now();
      return timeB - timeA;
    });
}

export function subscribePublicConfessions(onData, onError) {
  if (!isFirebaseConfigured || !db) {
    return subscribeLocalConfessions(true, onData);
  }

  const q = query(
    collection(db, 'confesiones'),
    where('esPublica', '==', true)
  );

  return onSnapshot(
    q,
    (snapshot) => onData(mapSnapshot(snapshot)),
    (error) => onError?.(error)
  );
}

export function subscribeAllConfessions(onData, onError) {
  if (!isFirebaseConfigured || !db) {
    return subscribeLocalConfessions(false, onData);
  }

  const q = query(collection(db, 'confesiones'), orderBy('createdAt', 'desc'));

  return onSnapshot(
    q,
    (snapshot) => onData(mapSnapshot(snapshot)),
    (error) => onError?.(error)
  );
}

export async function createConfession({
  destinatario,
  cuerpo,
  esAnonima,
  esPublica,
  autorUsuario,
  autorUid,
}) {
  if (!isFirebaseConfigured || !db) {
    localCreateConfession({
      destinatario,
      cuerpo,
      esAnonima,
      esPublica,
      autorUsuario,
      autorUid,
    });
    return;
  }

  const cleanRecipient = destinatario.trim();
  const cleanBody = cuerpo.trim();

  if (!cleanRecipient) {
    throw new Error('Debes indicar el destinatario de tu declaración.');
  }

  if (!cleanBody) {
    throw new Error('El cuerpo de la declaración es obligatorio.');
  }

  await addDoc(collection(db, 'confesiones'), {
    destinatario: cleanRecipient,
    cuerpo: cleanBody,
    esAnonima: Boolean(esAnonima),
    esPublica: Boolean(esPublica),
    autorUsuario: esAnonima ? null : autorUsuario,
    autorUid,
    createdAt: serverTimestamp(),
  });
}
