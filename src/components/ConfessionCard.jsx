import { Globe, Lock } from 'lucide-react';

function formatDate(timestamp) {
  if (!timestamp?.toDate) return 'Reciente';
  return new Intl.DateTimeFormat('es-DO', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(timestamp.toDate());
}

export default function ConfessionCard({ confession }) {
  const { destinatario, cuerpo, esAnonima, esPublica, autorUsuario, createdAt } =
    confession;

  return (
    <article className="card confession-card">
      <header className="confession-head">
        <div className="recipient-line">
          <span className="meta-label">Para:</span>
          <strong>{destinatario}</strong>
        </div>

        <span
          className={`visibility-badge ${esPublica ? 'is-public' : 'is-private'}`}
        >
          {esPublica ? <Globe size={13} /> : <Lock size={13} />}
          <span>{esPublica ? 'Pública' : 'Privada'}</span>
        </span>
      </header>

      <blockquote className="confession-body">{cuerpo}</blockquote>

      <footer className="confession-foot">
        <span className="author-label">
          De:{' '}
          <strong>
            {esAnonima || !autorUsuario ? 'Anónimo' : `@${autorUsuario}`}
          </strong>
        </span>
        <time className="date-label">{formatDate(createdAt)}</time>
      </footer>
    </article>
  );
}
