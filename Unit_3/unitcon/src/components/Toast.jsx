import Icon from './Icon.jsx'

export default function Toast({ toasts, onDismiss }) {
  return (
    <div className="toast-region" role="region" aria-label="Notifications">
      <div aria-live="polite" aria-atomic="false">
        {toasts.map((t) => (
          <button
            type="button"
            key={t.id}
            className={`toast toast-${t.tone}`}
            onClick={() => onDismiss(t.id)}
            aria-label={`${t.message}. Dismiss`}
          >
            <Icon name={t.tone === 'error' ? 'alert' : 'check'} size={18} />
            <span>{t.message}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
