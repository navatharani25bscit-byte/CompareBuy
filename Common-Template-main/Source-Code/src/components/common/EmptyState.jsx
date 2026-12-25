import { InfoIcon } from './Icons';

export default function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <InfoIcon size={22} />
      </div>
      <h3>{title}</h3>
      <p style={{ maxWidth: '46ch', margin: '0 auto 1rem' }}>{description}</p>
      {actionLabel && onAction ? (
        <button type="button" className="btn btn-primary" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
