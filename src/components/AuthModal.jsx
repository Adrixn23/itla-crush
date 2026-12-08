import { useState } from 'react';
import { X } from 'lucide-react';
import { loginUser, registerUser } from '../services/authService';

function getErrorMessage(error) {
  const code = error?.code || '';
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/user-not-found' ||
    code === 'auth/wrong-password'
  ) {
    return 'Usuario o clave incorrectos.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'Ese nombre de usuario ya está registrado.';
  }
  if (code === 'auth/weak-password') {
    return 'La clave debe tener al menos 6 caracteres.';
  }
  return error?.message || 'Ocurrió un error al procesar tu solicitud.';
}

export default function AuthModal({ mode, onSwitchMode, onClose }) {
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === 'register';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (isRegister) {
        if (!nombre.trim() || !apellido.trim()) {
          throw new Error('Nombre y apellido son obligatorios.');
        }
        await registerUser({ usuario, clave, nombre, apellido });
      } else {
        await loginUser({ usuario, clave });
      }
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2 id="auth-modal-title">
              {isRegister ? 'Crear cuenta' : 'Iniciar sesión'}
            </h2>
            <p className="modal-subtitle">
              {isRegister
                ? 'Regístrate para leer confesiones privadas y publicar las tuyas.'
                : 'Entra con tu usuario para ver todo el muro.'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Cerrar"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="stack">
          {isRegister && (
            <div className="field-row">
              <div className="field">
                <label htmlFor="auth-nombre">Nombre</label>
                <input
                  id="auth-nombre"
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. María"
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="auth-apellido">Apellido</label>
                <input
                  id="auth-apellido"
                  type="text"
                  value={apellido}
                  onChange={(e) => setApellido(e.target.value)}
                  placeholder="Ej. Pérez"
                  required
                />
              </div>
            </div>
          )}

          <div className="field">
            <label htmlFor="auth-usuario">Usuario</label>
            <input
              id="auth-usuario"
              type="text"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              placeholder="Ej. mariap"
              autoComplete="username"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="auth-clave">Clave</label>
            <input
              id="auth-clave"
              type="password"
              value={clave}
              onChange={(e) => setClave(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              required
            />
          </div>

          {error && <p className="form-error">{error}</p>}

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting}
          >
            {submitting
              ? 'Procesando...'
              : isRegister
              ? 'Registrarme'
              : 'Entrar'}
          </button>
        </form>

        <div className="modal-footer">
          {isRegister ? (
            <p>
              ¿Ya tienes cuenta?{' '}
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setError('');
                  onSwitchMode('login');
                }}
              >
                Inicia sesión
              </button>
            </p>
          ) : (
            <p>
              ¿Primera vez aquí?{' '}
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setError('');
                  onSwitchMode('register');
                }}
              >
                Crea tu cuenta
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
