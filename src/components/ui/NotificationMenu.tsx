import React, { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import {
  getNotifications,
  getToken,
  markNotificationRead,
} from '../../services/api';
import type { AppNotification } from '../../services/api';

interface NotificationMenuProps {
  onNavigate: (notification: AppNotification) => void;
  description: string;
}

export const NotificationMenu: React.FC<NotificationMenuProps> = ({
  onNavigate,
  description,
}) => {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState('');
  const [pendingId, setPendingId] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) return;
    let active = true;
    const refresh = async () => {
      try {
        const latest = await getNotifications();
        if (active) {
          setNotifications(latest);
          setError('');
        }
      } catch (loadError) {
        console.error('Notifications could not be loaded:', loadError);
        if (active) setError('Notifications are temporarily unavailable.');
      }
    };

    void refresh();
    const intervalId = window.setInterval(() => void refresh(), 60_000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  const handleNotificationClick = async (notification: AppNotification) => {
    setPendingId(notification.id);
    try {
      await markNotificationRead(notification.id);
      setNotifications(previous => previous.filter(item => item.id !== notification.id));
      setIsOpen(false);
      onNavigate(notification);
    } catch (readError) {
      console.error('Notification could not be marked as read:', readError);
      setError('Could not open this notification. Please try again.');
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(open => !open)}
        aria-label="View notifications"
        aria-expanded={isOpen}
        className="relative rounded-lg border border-ink-200 p-2 text-ink-600 hover:bg-ink-50"
      >
        <Bell className="h-4 w-4" />
        {notifications.length > 0 && (
          <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
            {notifications.length}
          </span>
        )}
      </button>
      {isOpen && (
        <div className="absolute right-0 top-12 z-50 w-[min(90vw,24rem)] overflow-hidden rounded-xl border border-ink-200 bg-white shadow-xl">
          <div className="border-b border-ink-100 px-4 py-3">
            <h2 className="text-sm font-bold text-ink-900">Notifications</h2>
            <p className="text-[11px] text-ink-500">{description}</p>
          </div>
          {error && (
            <p role="alert" className="px-4 py-3 text-xs text-brand-700">
              {error}
            </p>
          )}
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 && !error ? (
              <p className="px-4 py-5 text-xs text-ink-500">You have no notifications to check.</p>
            ) : notifications.map(notification => (
              <button
                type="button"
                key={notification.id}
                onClick={() => void handleNotificationClick(notification)}
                disabled={pendingId === notification.id}
                className="block w-full border-b border-ink-100 bg-ink-50 px-4 py-3 text-left last:border-0 hover:bg-ink-100 disabled:cursor-wait disabled:opacity-60"
              >
                <p className="text-xs font-semibold text-ink-900">{notification.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-600">{notification.message}</p>
                <p className="mt-1 text-[10px] text-ink-400">
                  {notification.createdAt
                    ? new Date(notification.createdAt).toLocaleString()
                    : ''}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
