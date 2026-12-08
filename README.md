# ITLA Crush

**Estudiante:** Adrian Francisco Brito Nelkitts  
**Matrícula:** 20251150  
**Materia:** Programación Web  

Aplicación web para el proyecto final (Opción 2: ITLA Crush), desarrollada con **JavaScript (ES6)**, **React** y **Firebase** (Authentication + Cloud Firestore).

## Qué hace

- **Muro público:** cualquier visitante puede leer las declaraciones públicas sin iniciar sesión.
- **Muro privado:** al iniciar sesión se muestran también las declaraciones privadas, con filtros y búsqueda.
- **Cuentas de usuario:** registro e inicio de sesión con `usuario`, `clave`, `nombre` y `apellido`.
- **Confesiones:** permite publicar de forma anónima o con tu usuario, elegir el destinatario desde la lista de usuarios registrados (u `OTRO` para escribirlo manualmente) y marcar si la declaración es pública o privada.

## Capturas

### Muro público (sin sesión)
![Muro público](docs/screenshots/muro-publico.png)

### Crear cuenta e iniciar sesión
![Crear cuenta](docs/screenshots/registro.jpg)
![Iniciar sesión](docs/screenshots/login.jpg)

### Formulario de confesión
![Formulario de confesión](docs/screenshots/formulario-confesion.png)

### Muro autenticado y publicación
![Muro autenticado](docs/screenshots/muro-autenticado.png)

## Cómo correrlo

1. Instala las dependencias:
   ```bash
   npm install
   ```
2. Crea tu archivo `.env` a partir de `.env.example` con las credenciales de Firebase (si se deja vacío, funciona en modo local con `localStorage`).
3. Inicia el proyecto:
   ```bash
   npm run dev
   ```
