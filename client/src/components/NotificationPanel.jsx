import { useState, useEffect } from 'react';
import { api } from '../lib/api';

const typeStyles = {
  info: 'border-l-vault-primary bg-vault-primary/5',
  success: 'border-l-vault-success bg-vault-success/5',
  warning: 'border-l-vault-warning bg-vault-warning/5',
  danger: 'border-l-vault-danger bg-vault-danger/5',
};

const typeIcons = {
  info: '📋',
  success: '✓',
  warning: '⚠',
  danger: '🚨',
};

export default function NotificationPanel({ vaultId, onClose }) {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.getNotifications(vaultId);
        setNotifications(data.notifications);
      } catch (err) {
        console.error('Failed to load notifications:', err);
      }
    };
    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, [vaultId]);

  return (
    <aside className="w-80 border-l border-vault-border bg-vault-card/50 p-4 overflow-y-auto max-h-[calc(100vh-65px)]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-vault-text-bright text-sm">Notifications</h3>
        <button onClick={onClose} className="text-vault-text hover:text-vault-text-bright transition text-lg leading-none">&times;</button>
      </div>

      {notifications.length === 0 && (
        <p className="text-xs text-vault-text/50 text-center py-8">No notifications yet</p>
      )}

      <div className="space-y-2">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`border-l-2 rounded-r-lg p-3 ${typeStyles[n.type] || typeStyles.info}`}
          >
            <div className="flex items-start gap-2">
              <span className="text-xs mt-0.5">{typeIcons[n.type] || '📋'}</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-vault-text-bright leading-relaxed">{n.message}</p>
                <p className="text-[10px] text-vault-text/40 mt-1">
                  {new Date(n.created_at + 'Z').toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
