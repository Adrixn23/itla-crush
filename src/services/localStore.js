const USERS_KEY = 'itla_crush_users';
const CONFESSIONS_KEY = 'itla_crush_confessions';
const SESSION_KEY = 'itla_crush_session';

const authListeners = new Set();
const confessionListeners = new Set();

const SEED_USERS = [
  {
    uid: 'seed-1',
    usuario: 'mariap',
    usuarioLower: 'mariap',
    nombre: 'María',
    apellido: 'Pérez',
    clave: 'demo123',
  },
  {
    uid: 'seed-2',
    usuario: 'carlosr',
    usuarioLower: 'carlosr',
    nombre: 'Carlos',
    apellido: 'Rodríguez',
    clave: 'demo123',
  },
  {
    uid: 'seed-3',
    usuario: 'sofiam',
    usuarioLower: 'sofiam',
    nombre: 'Sofía',
    apellido: 'Martínez',
    clave: 'demo123',
  },
];

const SEED_CONFESSIONS = [
  {
    id: 'conf-1',
    destinatario: 'María Pérez (@mariap)',
    cuerpo:
      'Siempre te veo estudiando en la biblioteca los martes y nunca me atrevo a saludarte.',
    esAnonima: true,
    esPublica: true,
    autorUsuario: null,
    autorUid: 'seed-2',
    createdAtMs: Date.now() - 1000 * 60 * 90,
  },
  {
    id: 'conf-2',
    destinatario: 'Carlos Rodríguez (@carlosr)',
    cuerpo:
      'Gracias por ayudarme con el proyecto de Programación Web, eres el mejor.',
    esAnonima: false,
    esPublica: true,
    autorUsuario: 'sofiam',
    autorUid: 'seed-3',
    createdAtMs: Date.now() - 1000 * 60 * 45,
  },
  {
    id: 'conf-3',
    destinatario: 'Alguien de Redes',
    cuerpo:
      'Esta declaración es privada: me encanta tu sonrisa cuando sales del laboratorio 3.',
    esAnonima: true,
    esPublica: false,
    autorUsuario: null,
    autorUid: 'seed-1',
    createdAtMs: Date.now() - 1000 * 60 * 15,
  },
];

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function ensureSeeded() {
  if (!localStorage.getItem(USERS_KEY)) {
    writeJson(USERS_KEY, SEED_USERS);
  }
  if (!localStorage.getItem(CONFESSIONS_KEY)) {
    writeJson(CONFESSIONS_KEY, SEED_CONFESSIONS);
  }
}

function wrapTimestamp(ms) {
  return {
    toDate: () => new Date(ms),
    toMillis: () => ms,
  };
}

function notifyAuth() {
  const session = readJson(SESSION_KEY, null);
  authListeners.forEach((cb) => cb(session));
}

function notifyConfessions() {
  confessionListeners.forEach((cb) => cb());
}

export function subscribeLocalAuth(callback) {
  ensureSeeded();
  authListeners.add(callback);
  callback(readJson(SESSION_KEY, null));
  return () => authListeners.delete(callback);
}

export function localRegister({ usuario, clave, nombre, apellido }) {
  ensureSeeded();
  const cleanUser = usuario.trim();
  const userLower = cleanUser.toLowerCase();

  if (!/^[a-zA-Z0-9._-]{3,24}$/.test(cleanUser)) {
    throw new Error(
      'El usuario debe tener entre 3 y 24 caracteres (letras, números, punto o guión).'
    );
  }
  if (clave.length < 6) {
    throw new Error('La clave debe tener al menos 6 caracteres.');
  }

  const users = readJson(USERS_KEY, []);
  if (users.some((u) => u.usuarioLower === userLower)) {
    throw new Error('Ese nombre de usuario ya está registrado.');
  }

  const newUser = {
    uid: `local-${Date.now()}`,
    usuario: cleanUser,
    usuarioLower: userLower,
    nombre: nombre.trim(),
    apellido: apellido.trim(),
    clave,
  };

  writeJson(USERS_KEY, [...users, newUser]);
  const session = {
    uid: newUser.uid,
    email: `${userLower}@itlacrush.local`,
  };
  writeJson(SESSION_KEY, session);
  notifyAuth();
  return newUser;
}

export function localLogin({ usuario, clave }) {
  ensureSeeded();
  const userLower = usuario.trim().toLowerCase();
  const users = readJson(USERS_KEY, []);
  const found = users.find(
    (u) => u.usuarioLower === userLower && u.clave === clave
  );

  if (!found) {
    throw new Error('Usuario o clave incorrectos.');
  }

  const session = {
    uid: found.uid,
    email: `${found.usuarioLower}@itlacrush.local`,
  };
  writeJson(SESSION_KEY, session);
  notifyAuth();
  return session;
}

export function localLogout() {
  localStorage.removeItem(SESSION_KEY);
  notifyAuth();
}

export function localGetProfile(uid) {
  ensureSeeded();
  const users = readJson(USERS_KEY, []);
  const found = users.find((u) => u.uid === uid);
  if (!found) return null;
  const { clave: _ignored, ...profile } = found;
  return profile;
}

export function localGetUsers() {
  ensureSeeded();
  const users = readJson(USERS_KEY, []);
  return users
    .map(({ clave: _ignored, ...profile }) => profile)
    .sort((a, b) =>
      `${a.nombre} ${a.apellido}`.localeCompare(`${b.nombre} ${b.apellido}`, 'es')
    );
}

export function subscribeLocalConfessions(onlyPublic, onData) {
  ensureSeeded();

  const emit = () => {
    const items = readJson(CONFESSIONS_KEY, [])
      .filter((item) => (onlyPublic ? item.esPublica : true))
      .sort((a, b) => b.createdAtMs - a.createdAtMs)
      .map((item) => ({
        ...item,
        createdAt: wrapTimestamp(item.createdAtMs),
      }));
    onData(items);
  };

  confessionListeners.add(emit);
  emit();
  return () => confessionListeners.delete(emit);
}

export function localCreateConfession({
  destinatario,
  cuerpo,
  esAnonima,
  esPublica,
  autorUsuario,
  autorUid,
}) {
  ensureSeeded();
  const cleanRecipient = destinatario.trim();
  const cleanBody = cuerpo.trim();

  if (!cleanRecipient) {
    throw new Error('Debes indicar el destinatario de tu declaración.');
  }
  if (!cleanBody) {
    throw new Error('El cuerpo de la declaración es obligatorio.');
  }

  const items = readJson(CONFESSIONS_KEY, []);
  const newItem = {
    id: `conf-${Date.now()}`,
    destinatario: cleanRecipient,
    cuerpo: cleanBody,
    esAnonima: Boolean(esAnonima),
    esPublica: Boolean(esPublica),
    autorUsuario: esAnonima ? null : autorUsuario,
    autorUid,
    createdAtMs: Date.now(),
  };

  writeJson(CONFESSIONS_KEY, [newItem, ...items]);
  notifyConfessions();
}
