import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { isFirebaseConfigured } from './firebase/config';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import ConfessionForm from './components/ConfessionForm';
import ConfessionFeed from './components/ConfessionFeed';

function MainLayout() {
  const { user } = useAuth();
  const [authMode, setAuthMode] = useState(null);

  return (
    <div id="top" className="app-shell">
      <Navbar onOpenAuth={setAuthMode} />

      <main className="container main-content">
        <section className="hero">
          <p className="eyebrow">Campus ITLA</p>
          <h1>Dile a tu crush lo que nunca te atreviste en clase.</h1>
          <p className="hero-lead">
            Lee declaraciones públicas sin cuenta, o inicia sesión para descubrir
            las confesiones privadas y enviar la tuya.
          </p>
        </section>

        {!isFirebaseConfigured && (
          <div className="setup-alert" role="alert">
            <AlertTriangle size={18} />
            <div>
              <strong>Falta configurar Firebase.</strong> Copia{' '}
              <code>.env.example</code> a <code>.env</code> y agrega las
              credenciales de tu proyecto en Firebase Console.
            </div>
          </div>
        )}

        {user && <ConfessionForm />}

        <ConfessionFeed onOpenAuth={setAuthMode} />
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <span>ITLA Crush — Programación Web</span>
          <span>React + Firebase</span>
        </div>
      </footer>

      {authMode && (
        <AuthModal
          mode={authMode}
          onSwitchMode={setAuthMode}
          onClose={() => setAuthMode(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainLayout />
    </AuthProvider>
  );
}
