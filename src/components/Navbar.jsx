import { Heart, LogIn, LogOut, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { logoutUser } from '../services/authService';

export default function Navbar({ onOpenAuth }) {
  const { user, profile } = useAuth();

  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <a href="#top" className="brand">
          <span className="brand-mark" aria-hidden="true">
            <Heart size={18} strokeWidth={2.2} />
          </span>
          <div>
            <span className="brand-name">ITLA Crush</span>
            <span className="brand-tag">Muro estudiantil</span>
          </div>
        </a>

        <div className="topbar-actions">
          {user ? (
            <>
              <span className="user-pill">
                @{profile?.usuario || user.email?.split('@')[0]}
              </span>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={logoutUser}
              >
                <LogOut size={16} />
                <span>Salir</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => onOpenAuth('login')}
              >
                <LogIn size={16} />
                <span>Iniciar sesión</span>
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onOpenAuth('register')}
              >
                <UserPlus size={16} />
                <span>Crear cuenta</span>
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
