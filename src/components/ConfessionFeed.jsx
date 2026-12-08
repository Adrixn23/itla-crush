import { useEffect, useMemo, useState } from 'react';
import { Lock, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isFirebaseConfigured } from '../firebase/config';
import {
  subscribeAllConfessions,
  subscribePublicConfessions,
} from '../services/confessionService';
import ConfessionCard from './ConfessionCard';

export default function ConfessionFeed({ onOpenAuth }) {
  const { user, loading: authLoading } = useAuth();
  const [confessions, setConfessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }
    if (authLoading) return;

    setLoading(true);
    setError('');

    const subscribe = user
      ? subscribeAllConfessions
      : subscribePublicConfessions;

    const unsubscribe = subscribe(
      (items) => {
        setConfessions(items);
        setLoading(false);
      },
      () => {
        setError(
          'No se pudieron cargar las confesiones. Revisa las reglas de Firestore.'
        );
        setLoading(false);
      }
    );

    if (!user) {
      setFilter('all');
    }

    return () => unsubscribe();
  }, [user, authLoading]);

  const visibleConfessions = useMemo(() => {
    return confessions.filter((item) => {
      if (user && filter === 'public' && !item.esPublica) return false;
      if (user && filter === 'private' && item.esPublica) return false;

      if (!search.trim()) return true;
      const q = search.trim().toLowerCase();
      return (
        item.destinatario?.toLowerCase().includes(q) ||
        item.cuerpo?.toLowerCase().includes(q) ||
        item.autorUsuario?.toLowerCase().includes(q)
      );
    });
  }, [confessions, filter, search, user]);

  return (
    <section className="feed-section" aria-labelledby="feed-title">
      <div className="feed-toolbar">
        <div>
          <h2 id="feed-title">Declaraciones</h2>
          <p className="feed-subtitle">
            {user
              ? 'Estás viendo declaraciones públicas y privadas.'
              : 'Mostrando declaraciones públicas.'}
          </p>
        </div>

        <div className="feed-controls">
          <div className="search-box">
            <Search size={15} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar crush o mensaje..."
              aria-label="Buscar declaraciones"
            />
          </div>

          {user && (
            <div className="filter-tabs" role="tablist">
              <button
                type="button"
                className={filter === 'all' ? 'active' : ''}
                onClick={() => setFilter('all')}
              >
                Todas
              </button>
              <button
                type="button"
                className={filter === 'public' ? 'active' : ''}
                onClick={() => setFilter('public')}
              >
                Públicas
              </button>
              <button
                type="button"
                className={filter === 'private' ? 'active' : ''}
                onClick={() => setFilter('private')}
              >
                Privadas
              </button>
            </div>
          )}
        </div>
      </div>

      {!user && isFirebaseConfigured && (
        <div className="private-banner">
          <div className="private-banner-copy">
            <Lock size={17} />
            <span>
              Hay declaraciones privadas disponibles solo para estudiantes con
              sesión iniciada.
            </span>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onOpenAuth('login')}
          >
            Iniciar sesión
          </button>
        </div>
      )}

      {error && <p className="form-error">{error}</p>}

      {loading ? (
        <div className="empty-state">Cargando declaraciones...</div>
      ) : visibleConfessions.length === 0 ? (
        <div className="empty-state">
          {search.trim()
            ? 'No hay declaraciones que coincidan con tu búsqueda.'
            : 'Todavía no hay declaraciones publicadas.'}
        </div>
      ) : (
        <div className="confession-grid">
          {visibleConfessions.map((item) => (
            <ConfessionCard key={item.id} confession={item} />
          ))}
        </div>
      )}
    </section>
  );
}
