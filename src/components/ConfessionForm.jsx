import { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRegisteredUsers } from '../services/authService';
import { createConfession } from '../services/confessionService';

const OTHER_OPTION = '__OTRO__';

export default function ConfessionForm() {
  const { user, profile } = useAuth();
  const [users, setUsers] = useState([]);
  const [selectedRecipient, setSelectedRecipient] = useState('');
  const [customRecipient, setCustomRecipient] = useState('');
  const [cuerpo, setCuerpo] = useState('');
  const [esAnonima, setEsAnonima] = useState(true);
  const [esPublica, setEsPublica] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    getRegisteredUsers()
      .then((list) => {
        if (active) setUsers(list);
      })
      .catch(() => {
        if (active) setUsers([]);
      });
    return () => {
      active = false;
    };
  }, [user?.uid]);

  const isOther = selectedRecipient === OTHER_OPTION;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    const destinatario = isOther ? customRecipient.trim() : selectedRecipient.trim();

    if (!destinatario) {
      setError('Selecciona o escribe el destinatario de tu confesión.');
      return;
    }

    if (!cuerpo.trim()) {
      setError('Escribe el mensaje de tu declaración.');
      return;
    }

    setSubmitting(true);
    try {
      await createConfession({
        destinatario,
        cuerpo,
        esAnonima,
        esPublica,
        autorUsuario: profile?.usuario || user.email?.split('@')[0] || 'usuario',
        autorUid: user.uid,
      });

      setSelectedRecipient('');
      setCustomRecipient('');
      setCuerpo('');
      setEsAnonima(true);
      setEsPublica(true);
      setSuccess('Tu declaración se publicó en el muro.');
    } catch (err) {
      setError(err?.message || 'No se pudo publicar la declaración.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card form-card" aria-labelledby="new-confession-title">
      <div className="section-head">
        <h2 id="new-confession-title">Hacer confesión de amor</h2>
        <p>Dedica unas palabras a alguien del campus, con tu nombre o en secreto.</p>
      </div>

      <form onSubmit={handleSubmit} className="stack">
        <div className="field">
          <label htmlFor="confession-recipient">Destinatario (tu crush)</label>
          <select
            id="confession-recipient"
            value={selectedRecipient}
            onChange={(e) => setSelectedRecipient(e.target.value)}
            required
          >
            <option value="">Selecciona un usuario registrado...</option>
            {users.map((item) => {
              const fullName = `${item.nombre} ${item.apellido}`.trim();
              return (
                <option key={item.uid} value={`${fullName} (@${item.usuario})`}>
                  {fullName} (@{item.usuario})
                </option>
              );
            })}
            <option value={OTHER_OPTION}>OTRO</option>
          </select>
        </div>

        {isOther && (
          <div className="field">
            <label htmlFor="confession-custom-recipient">
              Nombre de tu crush
            </label>
            <input
              id="confession-custom-recipient"
              type="text"
              value={customRecipient}
              onChange={(e) => setCustomRecipient(e.target.value)}
              placeholder="Ej. Ana de Software, edificio 2..."
              maxLength={80}
              required
            />
          </div>
        )}

        <div className="field">
          <div className="label-row">
            <label htmlFor="confession-body">Declaración</label>
            <span className="char-count">{cuerpo.length}/600</span>
          </div>
          <textarea
            id="confession-body"
            rows={4}
            value={cuerpo}
            onChange={(e) => setCuerpo(e.target.value)}
            placeholder="Escribe lo que sientes..."
            maxLength={600}
            required
          />
        </div>

        <div className="options-grid">
          <div className="field">
            <span className="field-label">Autoría</span>
            <div className="segmented">
              <button
                type="button"
                className={esAnonima ? 'active' : ''}
                onClick={() => setEsAnonima(true)}
              >
                Anónima
              </button>
              <button
                type="button"
                className={!esAnonima ? 'active' : ''}
                onClick={() => setEsAnonima(false)}
              >
                Pública (@{profile?.usuario || 'yo'})
              </button>
            </div>
          </div>

          <label className="checkbox-card" htmlFor="confession-public">
            <input
              id="confession-public"
              type="checkbox"
              checked={esPublica}
              onChange={(e) => setEsPublica(e.target.checked)}
            />
            <div>
              <strong>Declaración pública</strong>
              <span>
                Visible para todos los visitantes. Si la desmarcas, solo la verán
                usuarios registrados.
              </span>
            </div>
          </label>
        </div>

        {error && <p className="form-error">{error}</p>}
        {success && <p className="form-success">{success}</p>}

        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting}
        >
          <Send size={16} />
          <span>{submitting ? 'Publicando...' : 'Publicar confesión'}</span>
        </button>
      </form>
    </section>
  );
}
