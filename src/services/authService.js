import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../firebase/config';
import {
  localGetProfile,
  localGetUsers,
  localLogin,
  localLogout,
  localRegister,
} from './localStore';

const EMAIL_DOMAIN = 'itlacrush.local';

function normalizeUsername(usuario) {
  return usuario.trim().toLowerCase();
}

function toAuthEmail(usuario) {
  return `${normalizeUsername(usuario)}@${EMAIL_DOMAIN}`;
}

export async function registerUser({ usuario, clave, nombre, apellido }) {
  if (!isFirebaseConfigured || !auth || !db) {
    return localRegister({ usuario, clave, nombre, apellido });
  }

  const cleanUser = usuario.trim();
  const userLower = normalizeUsername(cleanUser);

  if (!/^[a-zA-Z0-9._-]{3,24}$/.test(cleanUser)) {
    throw new Error(
      'El usuario debe tener entre 3 y 24 caracteres (letras, números, punto o guión).'
    );
  }

  if (clave.length < 6) {
    throw new Error('La clave debe tener al menos 6 caracteres.');
  }

  const existing = await getDocs(
    query(collection(db, 'usuarios'), where('usuarioLower', '==', userLower))
  );

  if (!existing.empty) {
    throw new Error('Ese nombre de usuario ya está registrado.');
  }

  const credential = await createUserWithEmailAndPassword(
    auth,
    toAuthEmail(cleanUser),
    clave
  );

  const profile = {
    usuario: cleanUser,
    usuarioLower: userLower,
    nombre: nombre.trim(),
    apellido: apellido.trim(),
    createdAt: serverTimestamp(),
  };

  await setDoc(doc(db, 'usuarios', credential.user.uid), profile);

  return {
    uid: credential.user.uid,
    ...profile,
  };
}

export async function loginUser({ usuario, clave }) {
  if (!isFirebaseConfigured || !auth) {
    return localLogin({ usuario, clave });
  }

  const credential = await signInWithEmailAndPassword(
    auth,
    toAuthEmail(usuario),
    clave
  );

  return credential.user;
}

export async function logoutUser() {
  if (!isFirebaseConfigured || !auth) {
    localLogout();
    return;
  }
  await signOut(auth);
}

export async function getUserProfile(uid) {
  if (!uid) return null;
  if (!isFirebaseConfigured || !db) {
    return localGetProfile(uid);
  }
  const snapshot = await getDoc(doc(db, 'usuarios', uid));
  if (!snapshot.exists()) return null;
  return { uid: snapshot.id, ...snapshot.data() };
}

export async function getRegisteredUsers() {
  if (!isFirebaseConfigured || !db) {
    return localGetUsers();
  }
  const snapshot = await getDocs(collection(db, 'usuarios'));
  const users = snapshot.docs.map((item) => ({
    uid: item.id,
    ...item.data(),
  }));

  return users.sort((a, b) =>
    `${a.nombre} ${a.apellido}`.localeCompare(`${b.nombre} ${b.apellido}`, 'es')
  );
}
