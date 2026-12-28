import React from 'react';

export interface ToastItem {
  id: number;
  levelLabel: string;
  message: string;
}

interface WatchlistToastStackProps {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}

export const WatchlistToastStack: React.FC<WatchlistToastStackProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" aria-live="polite" aria-label="Archivist notifications">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="watchlist-toast"
          role="status"
          onClick={() => onDismiss(toast.id)}
          style={{ cursor: 'pointer' }}
        >
          <strong>{toast.levelLabel}</strong>
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
};
