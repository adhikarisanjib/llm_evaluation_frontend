import { LoaderCircle, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import { titleCase } from '../utils/format';

export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="page-header">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
}

export function Card({ children, className = '', padding = true }) {
  return <section className={`card ${padding ? 'card-pad' : ''} ${className}`}>{children}</section>;
}

export function Badge({ children, tone = 'neutral' }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function StatusBadge({ status }) {
  const s = String(status || 'unknown').toLowerCase();
  const tone = s === 'completed' ? 'success' : s === 'failed' ? 'danger' : s === 'running' ? 'warning' : 'neutral';
  return <Badge tone={tone}>{titleCase(s)}</Badge>;
}

export function Loading({ label = 'Loading' }) {
  return <div className="state-box"><LoaderCircle className="spin" size={20} /> {label}…</div>;
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="state-box state-error">
      <AlertCircle size={20} />
      <div><strong>Something went wrong.</strong><div>{error?.message || String(error)}</div></div>
      {onRetry && <button className="btn btn-secondary" onClick={onRetry}>Retry</button>}
    </div>
  );
}

export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}

export function TestIcon({ passed }) {
  return passed ? <CheckCircle2 className="text-success" size={17} /> : <XCircle className="text-danger" size={17} />;
}

export function Modal({ open, onClose, title, children, footer, size = 'md' }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal modal-${size}`} role="dialog" aria-modal="true">
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}
