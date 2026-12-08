# ITLA Crush

Aplicación web de declaraciones y confesiones estudiantiles desarrollada con **JavaScript (ES6)**, **React** y **Firebase** (Authentication + Cloud Firestore) para el proyecto final de Programación Web.

## Funcionalidades

- **Muro público:** cualquier visitante puede leer las declaraciones marcadas como públicas sin iniciar sesión.
- **Declaraciones privadas:** al iniciar sesión se desbloquean también las declaraciones privadas.
- **Registro e inicio de sesión:** registro con `usuario`, `clave`, `nombre` y `apellido` (las credenciales se gestionan con Firebase Auth y el perfil se guarda en Firestore).
- **Publicar confesión:**
  - Elección de autoría (anónima o mostrando el usuario del autor).
  - Combobox de destinatario con todos los usuarios registrados y la opción `OTRO` al final para escribir el nombre manualmente.
  - Checkbox `Declaración pública` marcado por defecto.
  - Campo obligatorio para el cuerpo de la declaración.

## Configuración local

1. Instala las dependencias:
   ```bash
   npm install
   ```

2. Crea un proyecto en [Firebase Console](https://console.firebase.google.com/):
   - Habilita **Authentication** (proveedor *Email/Password*).
   - Crea una base de datos **Cloud Firestore**.
   - Copia las reglas de `firestore.rules` en la pestaña *Rules* de Firestore.

3. Copia `.env.example` a `.env` y coloca las credenciales de tu app web de Firebase:
   ```bash
   cp .env.example .env
   ```

4. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — levanta Vite en modo desarrollo.
- `npm run build` — genera el bundle de producción en `dist/`.
- `npm run preview` — previsualiza el build de producción.
